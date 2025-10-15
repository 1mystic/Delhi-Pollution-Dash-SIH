from fastapi import APIRouter, Query, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import random

from app.database import get_db
from app.models.database import Location, Forecast, AQIReading
from app.schemas.schemas import ForecastResponse, ForecastPoint

router = APIRouter()


@router.get("/72h", response_model=ForecastResponse)
async def get_72h_forecast(
    location_id: int = Query(..., description="Location ID"),
    db: Session = Depends(get_db)
):
    """
    Get 72-hour AQI forecast.
    Simulates ML model predictions.
    """
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    # Get latest AQI for baseline
    latest_reading = db.query(AQIReading).filter(
        AQIReading.location_id == location_id
    ).order_by(AQIReading.timestamp.desc()).first()
    
    if not latest_reading:
        raise HTTPException(status_code=404, detail="No historical data available")
    
    # Generate forecast (simulate ML model)
    forecast_points = []
    base_aqi = latest_reading.aqi
    now = datetime.utcnow()
    
    for hour in range(0, 73, 6):  # Every 6 hours for 72 hours
        timestamp = now + timedelta(hours=hour)
        
        # Simulate trending (slight decrease over time with random variation)
        trend = -0.5 * hour  # Slight improvement
        noise = random.uniform(-20, 20)
        predicted_aqi = max(100, base_aqi + trend + noise)
        
        # Confidence decreases over time
        confidence = 0.95 - (hour / 72) * 0.25
        confidence_range = (1 - confidence) * predicted_aqi
        
        forecast_points.append(ForecastPoint(
            timestamp=timestamp,
            aqi=round(predicted_aqi, 2),
            confidence_lower=round(predicted_aqi - confidence_range, 2),
            confidence_upper=round(predicted_aqi + confidence_range, 2)
        ))
    
    return ForecastResponse(
        location_id=location_id,
        location_name=location.name,
        forecast=forecast_points,
        model_version="AQI-Cast-v1.0"
    )


@router.get("/weekly")
async def get_weekly_forecast(
    location_id: int = Query(..., description="Location ID"),
    db: Session = Depends(get_db)
):
    """
    Get 7-day daily average AQI forecast.
    """
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    # Get latest AQI
    latest_reading = db.query(AQIReading).filter(
        AQIReading.location_id == location_id
    ).order_by(AQIReading.timestamp.desc()).first()
    
    if not latest_reading:
        raise HTTPException(status_code=404, detail="No historical data available")
    
    forecast_points = []
    base_aqi = latest_reading.aqi
    now = datetime.utcnow()
    
    for day in range(7):
        timestamp = now + timedelta(days=day)
        
        # Daily forecast
        trend = -2 * day  # Gradual improvement
        noise = random.uniform(-15, 15)
        predicted_aqi = max(100, base_aqi + trend + noise)
        
        forecast_points.append({
            "date": timestamp.date(),
            "aqi": round(predicted_aqi, 2),
            "category": "Severe" if predicted_aqi > 400 else 
                       "Very Poor" if predicted_aqi > 300 else 
                       "Poor" if predicted_aqi > 200 else "Moderate"
        })
    
    return {
        "location_id": location_id,
        "location_name": location.name,
        "forecast": forecast_points,
        "model_version": "AQI-Cast-v1.0"
    }
