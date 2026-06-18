import requests
import zipfile
import os
import pandas as pd
import logging
from config import DATASET_URL, ZIP_PATH, XLSX_PATH, XLSX_FILENAME

logger = logging.getLogger(__name__)


def download_dataset():
    if os.path.exists(XLSX_PATH):
        logger.info(f"Dataset already exists at {XLSX_PATH}, skipping download.")
        return

    logger.info(f"Downloading dataset from UCI repository...")
    response = requests.get(DATASET_URL, timeout=120, stream=True)
    response.raise_for_status()

    os.makedirs(os.path.dirname(ZIP_PATH), exist_ok=True)
    with open(ZIP_PATH, "wb") as f:
        for chunk in response.iter_content(chunk_size=8192):
            f.write(chunk)
    logger.info(f"Downloaded ZIP to {ZIP_PATH}")

    with zipfile.ZipFile(ZIP_PATH, "r") as z:
        xlsx_files = [n for n in z.namelist() if n.endswith(".xlsx")]
        target = next((n for n in xlsx_files if "retail" in n.lower()), xlsx_files[0])
        z.extract(target, os.path.dirname(XLSX_PATH))
        extracted = os.path.join(os.path.dirname(XLSX_PATH), target)
        if extracted != XLSX_PATH:
            os.rename(extracted, XLSX_PATH)
    logger.info(f"Extracted XLSX to {XLSX_PATH}")


def load_raw() -> pd.DataFrame:
    logger.info("Reading Excel file (this may take a minute)...")
    sheets = []
    xl = pd.ExcelFile(XLSX_PATH, engine="openpyxl")
    for sheet in xl.sheet_names:
        df = xl.parse(sheet)
        sheets.append(df)
        logger.info(f"  Sheet '{sheet}': {len(df):,} rows")
    combined = pd.concat(sheets, ignore_index=True)
    logger.info(f"Total raw rows: {len(combined):,}")
    return combined
