# Aura ETL - Data Ingestion Pipeline

Prefect-based ETL pipeline for ingesting air quality data from multiple sources.

## Data Sources
1. **CPCB** - Ground monitor data (real-time)
2. **NASA MODIS** - Aerosol Optical Depth (AOD)
3. **ISRO** - Fire count data
4. **IMD** - Meteorological data

## Tech Stack
- Prefect 3.0
- Python 3.13
- Pandas, GeoPandas
- Great Expectations (data validation)

## Getting Started

### Setup
```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Run a Flow
```bash
# Run CPCB data ingestion
python flows/cpcb_ingestion.py

# Run satellite data ingestion
python flows/satellite_ingestion.py
```

### Schedule Flows
```bash
# Deploy to Prefect Cloud
prefect deploy

# Or run locally with schedule
prefect server start
```

## Project Structure
```
aura-etl/
├── flows/
│   ├── cpcb_ingestion.py
│   ├── satellite_ingestion.py
│   └── weather_ingestion.py
├── tasks/
│   ├── extract.py
│   ├── transform.py
│   └── load.py
├── validators/
│   └── data_quality.py
└── requirements.txt
```
