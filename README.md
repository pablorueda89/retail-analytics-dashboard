# Retail Analytics Dashboard

Dashboard interactivo de analytics para e-commerce usando el dataset [UCI Online Retail II](https://archive.ics.uci.edu/dataset/502/online+retail+ii).

## Dataset
~1 millón de transacciones reales de una tienda online UK de gift-ware (2009–2011).

## Stack
- **ETL**: Python + pandas + SQLite
- **Frontend**: React + Recharts + TailwindCSS
- **Deploy**: GitHub Pages via GitHub Actions

## Inicio rápido

```bash
# ETL
cd etl
pip install -r requirements.txt
python pipeline.py

# Frontend
cd frontend
npm install
npm run dev
```

## Live Demo
[pablorueda89.github.io/retail-analytics-dashboard](https://pablorueda89.github.io/retail-analytics-dashboard)
