import pandas as pd
import logging
from config import TOP_N_COUNTRIES, TOP_N_PRODUCTS

logger = logging.getLogger(__name__)


def clean(df: pd.DataFrame) -> pd.DataFrame:
    # Normalize column names
    df.columns = [c.strip().lower().replace(" ", "_") for c in df.columns]
    col_map = {
        "invoice": "invoice", "stockcode": "stock_code", "description": "description",
        "quantity": "quantity", "invoicedate": "invoice_date", "price": "price",
        "customer_id": "customer_id", "country": "country",
    }
    df = df.rename(columns={k: v for k, v in col_map.items() if k in df.columns})

    # Parse dates
    df["invoice_date"] = pd.to_datetime(df["invoice_date"], errors="coerce")

    # Cast numerics
    df["quantity"] = pd.to_numeric(df["quantity"], errors="coerce")
    df["price"] = pd.to_numeric(df["price"], errors="coerce")

    # Drop rows with missing critical fields
    before = len(df)
    df = df.dropna(subset=["invoice_date", "quantity", "price"])
    logger.info(f"  Dropped {before - len(df):,} rows with nulls in critical fields")

    # Separate returns (invoice starts with C) from sales
    df["is_return"] = df["invoice"].astype(str).str.startswith("C")

    # Revenue = quantity * price (negative for returns)
    df["revenue"] = df["quantity"] * df["price"]

    # Add time columns
    df["year"] = df["invoice_date"].dt.year
    df["month"] = df["invoice_date"].dt.month
    df["year_month"] = df["invoice_date"].dt.to_period("M").astype(str)
    df["hour"] = df["invoice_date"].dt.hour
    df["day_of_week"] = df["invoice_date"].dt.dayofweek  # 0=Mon

    logger.info(f"Clean complete: {len(df):,} rows | Returns: {df['is_return'].sum():,}")
    return df


def build_aggregations(df: pd.DataFrame) -> dict:
    sales = df[~df["is_return"]].copy()
    returns = df[df["is_return"]].copy()

    # --- Monthly revenue ---
    monthly = (
        sales.groupby("year_month")
        .agg(revenue=("revenue", "sum"), orders=("invoice", "nunique"), items=("quantity", "sum"))
        .reset_index()
        .sort_values("year_month")
    )
    monthly["revenue"] = monthly["revenue"].round(2)

    # --- Monthly return rate ---
    monthly_returns = (
        returns.groupby("year_month")
        .agg(return_revenue=("revenue", lambda x: abs(x.sum())), return_orders=("invoice", "nunique"))
        .reset_index()
    )
    monthly = monthly.merge(monthly_returns, on="year_month", how="left").fillna(0)
    monthly["return_rate"] = (
        monthly["return_orders"] / (monthly["orders"] + monthly["return_orders"]) * 100
    ).round(2)

    # --- Top products ---
    top_products = (
        sales[sales["description"].notna()]
        .groupby(["stock_code", "description"])
        .agg(revenue=("revenue", "sum"), units_sold=("quantity", "sum"), orders=("invoice", "nunique"))
        .reset_index()
        .sort_values("revenue", ascending=False)
        .head(TOP_N_PRODUCTS)
    )
    top_products["revenue"] = top_products["revenue"].round(2)

    # --- Top countries ---
    top_countries = (
        sales[sales["country"] != "United Kingdom"]
        .groupby("country")
        .agg(revenue=("revenue", "sum"), orders=("invoice", "nunique"), customers=("customer_id", "nunique"))
        .reset_index()
        .sort_values("revenue", ascending=False)
        .head(TOP_N_COUNTRIES)
    )
    uk = sales[sales["country"] == "United Kingdom"].agg(
        revenue=("revenue", "sum"), orders=("invoice", "nunique"), customers=("customer_id", "nunique")
    )
    uk_row = pd.DataFrame([{"country": "United Kingdom", "revenue": uk["revenue"], "orders": uk["orders"], "customers": uk["customers"]}])
    top_countries = pd.concat([uk_row, top_countries], ignore_index=True)
    top_countries["revenue"] = top_countries["revenue"].round(2)

    # --- Sales by hour ---
    by_hour = (
        sales.groupby("hour")
        .agg(revenue=("revenue", "sum"), orders=("invoice", "nunique"))
        .reset_index()
    )
    by_hour["revenue"] = by_hour["revenue"].round(2)

    # --- RFM segmentation (latest date as reference) ---
    rfm = build_rfm(sales)

    # --- Summary KPIs ---
    summary = {
        "total_revenue": round(float(sales["revenue"].sum()), 2),
        "total_orders": int(sales["invoice"].nunique()),
        "total_customers": int(sales["customer_id"].dropna().nunique()),
        "avg_order_value": round(float(sales.groupby("invoice")["revenue"].sum().mean()), 2),
        "total_products": int(sales["stock_code"].nunique()),
        "return_rate_pct": round(float(monthly["return_rate"].mean()), 2),
        "date_range": f"{df['invoice_date'].min().strftime('%Y-%m')} to {df['invoice_date'].max().strftime('%Y-%m')}",
    }

    return {
        "summary": summary,
        "monthly": monthly.to_dict(orient="records"),
        "top_products": top_products.to_dict(orient="records"),
        "top_countries": top_countries.to_dict(orient="records"),
        "by_hour": by_hour.to_dict(orient="records"),
        "rfm": rfm.to_dict(orient="records"),
    }


def build_rfm(sales: pd.DataFrame) -> pd.DataFrame:
    ref_date = sales["invoice_date"].max()
    customer_df = sales[sales["customer_id"].notna()].copy()
    customer_df["customer_id"] = customer_df["customer_id"].astype(str)

    rfm = customer_df.groupby("customer_id").agg(
        recency=("invoice_date", lambda x: (ref_date - x.max()).days),
        frequency=("invoice", "nunique"),
        monetary=("revenue", "sum"),
    ).reset_index()

    rfm["monetary"] = rfm["monetary"].round(2)

    # Score 1-5 (5 = best)
    rfm["r_score"] = pd.qcut(rfm["recency"], 5, labels=[5,4,3,2,1], duplicates="drop")
    rfm["f_score"] = pd.qcut(rfm["frequency"].rank(method="first"), 5, labels=[1,2,3,4,5], duplicates="drop")
    rfm["m_score"] = pd.qcut(rfm["monetary"].rank(method="first"), 5, labels=[1,2,3,4,5], duplicates="drop")

    rfm["rfm_score"] = (
        rfm["r_score"].astype(int) + rfm["f_score"].astype(int) + rfm["m_score"].astype(int)
    )

    def segment(score):
        if score >= 13: return "Champions"
        if score >= 10: return "Loyal"
        if score >= 7:  return "At Risk"
        return "Lost"

    rfm["segment"] = rfm["rfm_score"].apply(segment)

    # Sample 500 for scatter plot (keep all segments represented)
    sampled = rfm.groupby("segment", group_keys=False).apply(
        lambda g: g.sample(min(len(g), 125))
    ).reset_index(drop=True)

    return sampled[["customer_id", "recency", "frequency", "monetary", "rfm_score", "segment"]]
