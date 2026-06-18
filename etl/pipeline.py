"""
Retail Analytics Dashboard — ETL Pipeline
UCI Online Retail II Dataset
"""
import logging
import sys
from extract import download_dataset, load_raw
from transform import clean, build_aggregations
from load import load_to_sqlite, export_to_json

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler("pipeline.log", encoding="utf-8"),
    ],
)
logger = logging.getLogger(__name__)


def run():
    logger.info("=" * 60)
    logger.info("STARTING ETL — Retail Analytics Dashboard")
    logger.info("=" * 60)

    logger.info("PHASE 1: Extract")
    download_dataset()
    raw = load_raw()

    logger.info("PHASE 2: Transform")
    df = clean(raw)
    aggs = build_aggregations(df)

    logger.info("PHASE 3: Load")
    load_to_sqlite(aggs)
    export_to_json(aggs)

    s = aggs["summary"]
    logger.info("=" * 60)
    logger.info("PIPELINE COMPLETE")
    logger.info(f"  Revenue       : £{s['total_revenue']:,.2f}")
    logger.info(f"  Orders        : {s['total_orders']:,}")
    logger.info(f"  Customers     : {s['total_customers']:,}")
    logger.info(f"  Avg order     : £{s['avg_order_value']:,.2f}")
    logger.info(f"  Return rate   : {s['return_rate_pct']}%")
    logger.info(f"  Period        : {s['date_range']}")
    logger.info("=" * 60)


if __name__ == "__main__":
    run()
