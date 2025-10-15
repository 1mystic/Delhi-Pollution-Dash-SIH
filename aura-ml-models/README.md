# Aura ML Models - AI/ML Engine

Machine learning models for air quality forecasting and source apportionment.

## Models

### 1. AQI-Cast (Forecasting Model)
- **Architecture**: Transformer-based time-series model
- **Input**: Historical AQI, weather, satellite data
- **Output**: 72-hour AQI forecast
- **Framework**: PyTorch 2.5

### 2. SAM (Source Apportionment Model)
- **Architecture**: Graph Neural Network (GNN) / XGBoost
- **Input**: Pollutant measurements, wind data, fire counts
- **Output**: % contribution from each source
- **Framework**: PyTorch Geometric / XGBoost

## Tech Stack
- PyTorch 2.5
- Scikit-learn 1.5
- GeoPandas
- KServe (Model Serving)
- Jupyter Notebooks

## Getting Started

### Setup
```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Training
```bash
# Train AQI forecasting model
python train/train_forecasting.py

# Train source apportionment model
python train/train_source_apportionment.py
```

### Model Serving
```bash
# Serve model locally
python serve/model_server.py

# Deploy to Kubernetes with KServe
kubectl apply -f k8s/aqi-cast-serving.yaml
```

## Project Structure
```
aura-ml-models/
├── notebooks/              # Jupyter notebooks
│   ├── 01_eda.ipynb
│   ├── 02_forecasting.ipynb
│   └── 03_source_apportionment.ipynb
├── train/                  # Training scripts
├── serve/                  # Model serving
├── models/                 # Saved models
└── data/                   # Training data
```
