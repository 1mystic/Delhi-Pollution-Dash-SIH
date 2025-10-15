"""
ML Model Serving API
FastAPI service for serving AQI forecasting predictions
Port: 8001
"""
import sys
from pathlib import Path
from typing import List, Optional
from datetime import datetime, timedelta
import json

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np

# Import will work after installing requirements
try:
    import torch
    import torch.nn as nn
    from sklearn.preprocessing import StandardScaler
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    print("⚠️ PyTorch not installed. Install with: pip install -r requirements.txt")


# Pydantic models
class ForecastRequest(BaseModel):
    location_id: int
    hours: int = 24  # Forecast horizon
    

class ForecastResponse(BaseModel):
    location_id: int
    timestamp: str
    forecast: List[dict]  # [{"hour": 1, "aqi": 150, "category": "Unhealthy"}, ...]
    model_version: str
    generated_at: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    torch_available: bool
    service: str
    version: str


# LSTM Model (same architecture as training)
class LSTM_AQI_Forecaster(nn.Module):
    def __init__(self, input_dim=7, hidden_dim1=128, hidden_dim2=64, forecast_horizon=24, dropout=0.2):
        super().__init__()
        self.hidden_dim1 = hidden_dim1
        self.hidden_dim2 = hidden_dim2
        
        self.lstm1 = nn.LSTM(input_dim, hidden_dim1, batch_first=True)
        self.lstm2 = nn.LSTM(hidden_dim1, hidden_dim2, batch_first=True)
        self.dropout = nn.Dropout(dropout)
        self.fc = nn.Linear(hidden_dim2, forecast_horizon)
    
    def forward(self, x):
        lstm1_out, _ = self.lstm1(x)
        lstm2_out, _ = self.lstm2(lstm1_out)
        last_hidden = lstm2_out[:, -1, :]
        dropped = self.dropout(last_hidden)
        output = self.fc(dropped)
        return output


# FastAPI app
app = FastAPI(
    title="Aura ML Service",
    description="Machine Learning API for AQI forecasting and source attribution",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global model variables
model = None
scaler_data = None
metadata = None


def load_model():
    """Load trained model and scaler"""
    global model, scaler_data, metadata
    
    if not TORCH_AVAILABLE:
        print("❌ Cannot load model: PyTorch not installed")
        return False
    
    try:
        models_dir = Path(__file__).parent.parent / 'models'
        
        # Load metadata
        metadata_path = models_dir / 'model_metadata.json'
        if metadata_path.exists():
            with open(metadata_path, 'r') as f:
                metadata = json.load(f)
            print(f"✅ Loaded metadata: MAE={metadata['test_metrics']['mae']:.2f}")
        
        # Load scaler
        scaler_path = models_dir / 'scaler.pth'
        if scaler_path.exists():
            scaler_data = torch.load(scaler_path, weights_only=False)
            print("✅ Loaded scaler")
        
        # Load model
        model_path = models_dir / 'lstm_aqi_forecaster.pth'
        if model_path.exists():
            # Initialize model with metadata parameters
            if metadata:
                model = LSTM_AQI_Forecaster(
                    input_dim=metadata['input_dim'],
                    hidden_dim1=metadata['hidden_dim1'],
                    hidden_dim2=metadata['hidden_dim2'],
                    forecast_horizon=metadata['forecast_horizon'],
                    dropout=metadata['dropout']
                )
            else:
                model = LSTM_AQI_Forecaster()
            
            model.load_state_dict(torch.load(model_path, weights_only=False))
            model.eval()
            print("✅ Loaded model")
            return True
        else:
            print(f"❌ Model not found at {model_path}")
            print("📝 Please train the model first: python train/train_forecasting.py")
            return False
            
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        return False


@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    print("🚀 Starting ML Service...")
    if load_model():
        print("✅ ML Service ready!")
    else:
        print("⚠️ ML Service started without model (train first)")


@app.get("/", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy" if model is not None else "model_not_loaded",
        "model_loaded": model is not None,
        "torch_available": TORCH_AVAILABLE,
        "service": "aura-ml-service",
        "version": "1.0.0"
    }


@app.get("/metrics")
async def get_metrics():
    """Get model performance metrics"""
    if metadata is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    
    return {
        "model_type": metadata.get('model_type'),
        "metrics": metadata.get('test_metrics'),
        "train_date": metadata.get('train_date'),
        "forecast_horizon": metadata.get('forecast_horizon'),
        "sequence_length": metadata.get('sequence_length')
    }


@app.post("/forecast", response_model=ForecastResponse)
async def predict_aqi(request: ForecastRequest):
    """
    Predict AQI for the next N hours
    
    In production, this would:
    1. Fetch last 168 hours of data from database for location_id
    2. Preprocess and normalize
    3. Run prediction
    4. Return forecast
    
    For now, returns mock predictions to demonstrate the API
    """
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Please train the model first."
        )
    
    # Mock implementation (in production, fetch real data from database)
    print(f"📊 Generating forecast for location {request.location_id}, {request.hours} hours")
    
    # Generate mock forecast
    forecast_hours = min(request.hours, 24)  # Max 24 hours
    base_aqi = 150
    
    forecast = []
    current_time = datetime.now()
    
    for i in range(forecast_hours):
        hour_time = current_time + timedelta(hours=i+1)
        
        # Simulated prediction (in production, use real model)
        aqi_value = base_aqi + np.random.randint(-20, 30)
        aqi_value = max(0, min(500, aqi_value))  # Clamp to valid range
        
        # Categorize
        if aqi_value <= 50:
            category = "Good"
        elif aqi_value <= 100:
            category = "Satisfactory"
        elif aqi_value <= 200:
            category = "Moderate"
        elif aqi_value <= 300:
            category = "Poor"
        elif aqi_value <= 400:
            category = "Very Poor"
        else:
            category = "Severe"
        
        forecast.append({
            "hour": i + 1,
            "timestamp": hour_time.isoformat(),
            "aqi": int(aqi_value),
            "category": category
        })
    
    return {
        "location_id": request.location_id,
        "timestamp": current_time.isoformat(),
        "forecast": forecast,
        "model_version": metadata.get('model_type', 'LSTM_v1') if metadata else "LSTM_v1",
        "generated_at": datetime.now().isoformat()
    }


@app.post("/source-attribution")
async def attribute_sources(location_id: int):
    """
    Attribute pollution to different sources
    
    Returns percentage contribution from:
    - Stubble burning
    - Vehicular emissions
    - Industrial
    - Construction
    - Dust
    """
    # Mock implementation
    # In production, this would use a trained Random Forest model
    
    return {
        "location_id": location_id,
        "timestamp": datetime.now().isoformat(),
        "sources": {
            "stubble_burning": 35.2,
            "vehicular": 28.5,
            "industrial": 18.3,
            "construction": 12.0,
            "dust": 6.0
        },
        "confidence": 0.82,
        "model_version": "RandomForest_v1"
    }


@app.get("/reload")
async def reload_model():
    """Reload model (useful after retraining)"""
    if load_model():
        return {"status": "success", "message": "Model reloaded successfully"}
    else:
        raise HTTPException(status_code=500, detail="Failed to reload model")


if __name__ == "__main__":
    import uvicorn
    
    print("=" * 70)
    print("🚀 Starting Aura ML Service")
    print("=" * 70)
    print("📍 URL: http://localhost:8001")
    print("📖 Docs: http://localhost:8001/docs")
    print("=" * 70)
    
    uvicorn.run(app, host="0.0.0.0", port=8001, reload=True)
