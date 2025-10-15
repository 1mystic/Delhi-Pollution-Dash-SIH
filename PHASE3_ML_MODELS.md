# 🤖 Phase 3: ML Models & Forecasting

## Overview
Implement AI/ML-driven forecasting models for AQI prediction, source attribution, and health risk assessment.

---

## 🎯 Objectives

1. **AQI Forecasting** - Predict AQI for next 24-72 hours
2. **Source Attribution** - Identify pollution sources using ML
3. **Health Risk Assessment** - Personalized health recommendations
4. **Anomaly Detection** - Detect unusual pollution spikes
5. **Model Serving** - Deploy models as microservices

---

## 📊 Model 1: LSTM AQI Forecasting

### Purpose
Predict AQI values for the next 24-72 hours using historical patterns, meteorological data, and seasonal trends.

### Architecture
```
Input Layer (Features: 15)
    ↓
LSTM Layer 1 (128 units)
    ↓
Dropout (0.2)
    ↓
LSTM Layer 2 (64 units)
    ↓
Dropout (0.2)
    ↓
Dense Layer (32 units)
    ↓
Output Layer (24 predictions for 24 hours)
```

### Features (15 total)
**Historical AQI Data:**
- Past 24 hours AQI values
- Past 7 days average AQI
- Same day last week AQI
- Same day last month AQI

**Meteorological Data:**
- Wind speed (m/s)
- Wind direction (degrees)
- Temperature (°C)
- Humidity (%)
- Pressure (hPa)
- Precipitation (mm)

**Temporal Features:**
- Hour of day (0-23)
- Day of week (0-6)
- Month (1-12)
- Season (1-4)
- Is weekend (0/1)

### Training Data
- **Duration**: 2 years of historical CPCB data
- **Samples**: ~730,000 hourly readings
- **Train/Val/Test Split**: 70% / 15% / 15%

### Implementation

```python
# aura-ml-models/train/train_forecasting.py
import torch
import torch.nn as nn
import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from torch.utils.data import Dataset, DataLoader

class AQIDataset(Dataset):
    def __init__(self, data, lookback=24, forecast_horizon=24):
        self.data = data
        self.lookback = lookback
        self.forecast_horizon = forecast_horizon
        
    def __len__(self):
        return len(self.data) - self.lookback - self.forecast_horizon
    
    def __getitem__(self, idx):
        # Input: past 24 hours
        x = self.data[idx:idx+self.lookback]
        # Target: next 24 hours
        y = self.data[idx+self.lookback:idx+self.lookback+self.forecast_horizon, 0]  # AQI column
        return torch.FloatTensor(x), torch.FloatTensor(y)

class LSTMForecaster(nn.Module):
    def __init__(self, input_size=15, hidden_size=128, num_layers=2, output_size=24):
        super().__init__()
        self.lstm1 = nn.LSTM(input_size, hidden_size, batch_first=True)
        self.dropout1 = nn.Dropout(0.2)
        self.lstm2 = nn.LSTM(hidden_size, hidden_size//2, batch_first=True)
        self.dropout2 = nn.Dropout(0.2)
        self.fc = nn.Linear(hidden_size//2, output_size)
        
    def forward(self, x):
        # x shape: (batch, sequence, features)
        lstm_out1, _ = self.lstm1(x)
        lstm_out1 = self.dropout1(lstm_out1)
        lstm_out2, (h_n, c_n) = self.lstm2(lstm_out1)
        lstm_out2 = self.dropout2(lstm_out2)
        # Use last hidden state
        out = self.fc(h_n[-1])
        return out

# Training configuration
EPOCHS = 100
BATCH_SIZE = 64
LEARNING_RATE = 0.001
```

### Expected Performance
- **MAE (Mean Absolute Error)**: < 15 AQI points
- **RMSE**: < 25 AQI points
- **R² Score**: > 0.85
- **Accuracy (±20 AQI)**: > 80%

---

## 🔍 Model 2: Random Forest Source Attribution

### Purpose
Identify pollution sources (stubble burning, vehicular, industrial, construction, dust) using pollutant ratios and meteorological patterns.

### Features (12 total)
**Pollutant Ratios:**
- PM2.5/PM10 ratio (stubble burning indicator)
- NO2/PM2.5 ratio (vehicular indicator)
- SO2/PM2.5 ratio (industrial indicator)
- CO concentration

**Fire Data:**
- Fire count within 100km
- Fire count within 200km
- Total Fire Radiative Power (MW)
- Closest fire distance (km)

**Meteorological:**
- Wind direction from Punjab (NW)
- Wind speed
- Temperature
- Season (Oct-Nov = stubble season)

### Output
```json
{
  "stubble_burning": 45.2,  // %
  "vehicular": 30.5,        // %
  "industrial": 12.3,       // %
  "construction": 8.0,      // %
  "dust": 4.0              // %
}
```

### Implementation

```python
# aura-ml-models/train/train_source_attribution.py
from sklearn.ensemble import RandomForestRegressor
from sklearn.multioutput import MultiOutputRegressor
import joblib

class SourceAttributionModel:
    def __init__(self):
        self.model = MultiOutputRegressor(
            RandomForestRegressor(
                n_estimators=200,
                max_depth=15,
                min_samples_split=10,
                random_state=42
            )
        )
        self.scaler = MinMaxScaler()
    
    def train(self, X, y):
        # X: features (fire data, pollutant ratios, weather)
        # y: source percentages (5 columns: stubble, vehicular, industrial, construction, dust)
        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled, y)
    
    def predict(self, X):
        X_scaled = self.scaler.transform(X)
        predictions = self.model.predict(X_scaled)
        # Ensure predictions sum to 100%
        predictions = predictions / predictions.sum(axis=1, keepdims=True) * 100
        return predictions
    
    def save(self, path):
        joblib.dump({'model': self.model, 'scaler': self.scaler}, path)
```

### Expected Performance
- **MAE per source**: < 5%
- **Overall accuracy**: > 85%

---

## 🏥 Model 3: Health Risk Assessment

### Purpose
Provide personalized health alerts based on AQI, user profile, and activity type.

### User Profile Features
- Age group (child, adult, senior)
- Health conditions (asthma, heart disease, respiratory)
- Fitness level (sedentary, active, athlete)

### Activity Types
- Outdoor exercise (running, cycling)
- Walking/commute
- Indoor activities
- Sensitive groups (children, elderly)

### Risk Matrix

| AQI Range | Healthy Adult | Sensitive Groups | Children/Elderly |
|-----------|---------------|------------------|------------------|
| 0-50      | Safe          | Safe             | Safe             |
| 51-100    | Safe          | Moderate concern | Reduce prolonged outdoor |
| 101-200   | Reduce outdoor | Avoid outdoor    | Stay indoors     |
| 201-300   | Avoid outdoor  | Stay indoors     | Stay indoors + purifier |
| 301-400   | Stay indoors   | Health risk      | Severe risk      |
| 400+      | Health emergency | Critical risk   | Critical risk    |

### Implementation

```python
# aura-ml-models/models/health_risk.py
class HealthRiskAssessor:
    def assess_risk(self, aqi, age_group, health_conditions, activity_type):
        base_risk = self._get_base_risk(aqi)
        
        # Adjust for age
        if age_group in ['child', 'elderly']:
            base_risk += 1
        
        # Adjust for health conditions
        if 'asthma' in health_conditions:
            base_risk += 2
        if 'heart_disease' in health_conditions:
            base_risk += 1
        
        # Adjust for activity
        activity_multiplier = {
            'running': 2.0,
            'cycling': 1.8,
            'walking': 1.2,
            'indoor': 0.5
        }
        base_risk *= activity_multiplier.get(activity_type, 1.0)
        
        return {
            'risk_level': self._get_risk_level(base_risk),
            'recommendations': self._get_recommendations(base_risk, aqi),
            'safe_duration': self._calculate_safe_duration(base_risk, aqi)
        }
    
    def _get_recommendations(self, risk_level, aqi):
        if aqi < 100:
            return ["Safe for all activities", "Good time for outdoor exercise"]
        elif aqi < 200:
            return [
                "Reduce prolonged outdoor activities",
                "Wear N95 mask if exercising",
                "Stay hydrated"
            ]
        elif aqi < 300:
            return [
                "Avoid outdoor activities",
                "Use air purifier indoors",
                "Keep windows closed",
                "Monitor symptoms"
            ]
        else:
            return [
                "STAY INDOORS",
                "Use air purifier",
                "Seek medical help if symptoms worsen",
                "Avoid all physical exertion"
            ]
```

---

## 🚀 Model Serving Infrastructure

### FastAPI ML Service

```python
# aura-ml-models/serve/main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import torch
import joblib
from typing import List

app = FastAPI(title="Aura ML Service")

# Load models at startup
@app.on_event("startup")
async def load_models():
    global lstm_model, source_model, health_assessor
    
    # Load LSTM forecaster
    lstm_model = LSTMForecaster()
    lstm_model.load_state_dict(torch.load('models/lstm_forecaster.pth'))
    lstm_model.eval()
    
    # Load source attribution
    source_model_data = joblib.load('models/source_attribution.pkl')
    source_model = source_model_data['model']
    
    # Load health risk assessor
    health_assessor = HealthRiskAssessor()

class ForecastRequest(BaseModel):
    location_id: int
    hours: int = 24

class SourceRequest(BaseModel):
    pm25: float
    pm10: float
    no2: float
    so2: float
    fire_count: int
    wind_direction: float

class HealthRequest(BaseModel):
    aqi: int
    age_group: str
    health_conditions: List[str]
    activity_type: str

@app.post("/forecast")
async def forecast_aqi(request: ForecastRequest):
    """Predict AQI for next N hours"""
    # Fetch last 24 hours data
    # Run LSTM model
    # Return predictions
    pass

@app.post("/source-attribution")
async def attribute_sources(request: SourceRequest):
    """Identify pollution sources"""
    # Prepare features
    # Run Random Forest model
    # Return source percentages
    pass

@app.post("/health-risk")
async def assess_health_risk(request: HealthRequest):
    """Assess health risk and provide recommendations"""
    return health_assessor.assess_risk(
        request.aqi,
        request.age_group,
        request.health_conditions,
        request.activity_type
    )
```

---

## 📁 File Structure

```
aura-ml-models/
├── requirements.txt
├── README.md
├── train/
│   ├── train_forecasting.py       # Train LSTM model
│   ├── train_source_attribution.py # Train RF model
│   ├── collect_training_data.py   # Fetch historical data
│   └── evaluate_models.py          # Model evaluation
├── models/
│   ├── lstm_forecaster.pth         # Trained LSTM weights
│   ├── source_attribution.pkl      # Trained RF model
│   └── health_risk.py              # Rule-based health assessor
├── serve/
│   ├── main.py                     # FastAPI ML service
│   ├── inference.py                # Inference utilities
│   └── Dockerfile                  # Container for deployment
└── notebooks/
    ├── exploratory_analysis.ipynb  # Data exploration
    └── model_comparison.ipynb      # Compare models
```

---

## 🔧 Implementation Steps

### Step 1: Collect Training Data (Day 1)
```python
# Fetch 2 years of CPCB data
python train/collect_training_data.py --start-date 2023-01-01 --end-date 2025-01-01
```

### Step 2: Train LSTM Forecaster (Day 2-3)
```python
python train/train_forecasting.py --epochs 100 --batch-size 64
```

### Step 3: Train Source Attribution (Day 3)
```python
python train/train_source_attribution.py --n-estimators 200
```

### Step 4: Deploy ML Service (Day 4)
```bash
cd serve
uvicorn main:app --host 0.0.0.0 --port 8001
```

### Step 5: Integrate with Main API (Day 5)
```python
# In aura-api/app/routers/forecast.py
import httpx

async def get_ml_forecast(location_id: int, hours: int = 24):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:8001/forecast",
            json={"location_id": location_id, "hours": hours}
        )
        return response.json()
```

---

## 📊 Expected Outcomes

### AQI Forecasting
- ✅ 24-hour forecast with 85%+ accuracy
- ✅ 72-hour forecast with 75%+ accuracy
- ✅ Confidence intervals for predictions
- ✅ Updates every 6 hours

### Source Attribution
- ✅ Real-time source identification
- ✅ Stubble burning detection accuracy > 90%
- ✅ Integration with NASA FIRMS fire data
- ✅ Historical source trends

### Health Recommendations
- ✅ Personalized alerts for 1M+ user profiles
- ✅ Activity-specific guidance
- ✅ Safe duration calculations
- ✅ Integration with mobile app notifications

---

## 🎯 Success Metrics

| Metric | Target | Current |
|--------|--------|---------|
| Forecast MAE | < 15 AQI | TBD |
| Source Attribution Accuracy | > 85% | TBD |
| API Response Time | < 500ms | TBD |
| Model Retraining Frequency | Weekly | TBD |
| User Satisfaction | > 4.5/5 | TBD |

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
cd aura-ml-models
pip install -r requirements.txt

# 2. Train models (use pre-trained for now)
python train/train_forecasting.py

# 3. Start ML service
cd serve
uvicorn main:app --reload --port 8001

# 4. Test endpoint
curl -X POST http://localhost:8001/forecast \
  -H "Content-Type: application/json" \
  -d '{"location_id": 1, "hours": 24}'
```

---

**Next: Phase 4 - Real-Time Features & WebSocket Updates** 🚀
