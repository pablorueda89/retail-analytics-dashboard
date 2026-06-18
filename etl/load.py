import sqlite3
import json
import logging
import pandas as pd
from pathlib import Path
from config import DB_PATH, JSON_PATH

logger = logging.getLogger(__name__)


def load_to_sqlite(aggs: dict):
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)

    pd.DataFrame(aggs["monthly"]).to_sql("monthly_revenue", conn, if_exists="replace", index=False)
    pd.DataFrame(aggs["top_products"]).to_sql("top_products", conn, if_exists="replace", index=False)
    pd.DataFrame(aggs["top_countries"]).to_sql("top_countries", conn, if_exists="replace", index=False)
    pd.DataFrame(aggs["by_hour"]).to_sql("sales_by_hour", conn, if_exists="replace", index=False)
    pd.DataFrame(aggs["rfm"]).to_sql("rfm_segments", conn, if_exists="replace", index=False)

    conn.commit()
    conn.close()
    logger.info(f"Loaded all tables into SQLite at {DB_PATH}")


def export_to_json(aggs: dict):
    Path(JSON_PATH).parent.mkdir(parents=True, exist_ok=True)

    def clean_val(v):
        if isinstance(v, float) and (v != v):
            return None
        return v

    def clean_record(r):
        return {k: clean_val(v) for k, v in r.items()}

    output = {
        "summary": aggs["summary"],
        "monthly": [clean_record(r) for r in aggs["monthly"]],
        "top_products": [clean_record(r) for r in aggs["top_products"]],
        "top_countries": [clean_record(r) for r in aggs["top_countries"]],
        "by_hour": [clean_record(r) for r in aggs["by_hour"]],
        "rfm": [clean_record(r) for r in aggs["rfm"]],
    }

    with open(JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    logger.info(f"Exported JSON to {JSON_PATH}")
