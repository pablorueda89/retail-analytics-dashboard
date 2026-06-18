# Retail Analytics Dashboard — Plan

## Resumen del Proyecto

Dashboard de analytics para e-commerce retail usando el dataset UCI Online Retail II.
Datos reales de transacciones de una tienda online UK de gift-ware (2009–2011), ~1M filas.
Orientado a analistas de e-commerce, gerentes de retail y consultores de negocio.

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Dataset | UCI Online Retail II (CSV/XLSX, ~1M transacciones) |
| ETL | Python 3.x (pandas, openpyxl, sqlite3) |
| Base de datos | SQLite |
| Frontend | React + Recharts + TailwindCSS (Vite) |
| Deploy | GitHub Pages + GitHub Actions |

## Dataset — Columnas

| Campo | Descripción |
|-------|-------------|
| Invoice | Número de factura (C = cancelación/devolución) |
| StockCode | Código de producto |
| Description | Descripción del producto |
| Quantity | Cantidad (negativo = devolución) |
| InvoiceDate | Fecha y hora de la transacción |
| Price | Precio unitario en GBP |
| Customer ID | ID único de cliente |
| Country | País del cliente |

## Métricas del Dashboard

### KPIs Globales
- Revenue total, órdenes totales, clientes únicos, ticket promedio

### Gráficos
1. Revenue mensual (línea temporal 2009–2011)
2. Top 10 productos por revenue
3. Top 10 países por ventas (barras)
4. Tasa de devoluciones por mes
5. Análisis RFM — segmentación de clientes (scatter)
6. Revenue por hora del día (heatmap de comportamiento)

## Fases

### Fase 1 — Setup ✅
### Fase 2 — ETL Python
- download.py: descarga del dataset UCI
- extract.py: lectura del XLSX
- transform.py: limpieza, agregaciones, RFM
- load.py: SQLite + JSON export
- pipeline.py: orquestador

### Fase 3 — Frontend React
### Fase 4 — GitHub Actions + GitHub Pages
