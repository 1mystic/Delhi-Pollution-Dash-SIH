from fastapi import APIRouter, Query, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import Optional
from datetime import datetime, timedelta

from app.database import get_db
from app.models.database import Location, AQIReading
from app.schemas.schemas import (
    CurrentAQIResponse, TimeSeriesResponse, TimeSeriesPoint,
    MapStationResponse, LocationSchema
)

router = APIRouter()


def get_aqi_category(aqi: float) -> str:
    """Get AQI category from value"""
    if aqi <= 50:
        return "Good"
    elif aqi <= 100:
        return "Moderate"
    elif aqi <= 200:
        return "Poor"
    elif aqi <= 300:
        return "Very Poor"
    elif aqi <= 400:
        return "Severe"
    else:
        return "Hazardous"


def get_aqi_color(aqi: float) -> str:
    """Get color code for AQI value"""
    if aqi <= 50:
        return "#13CD3C"  # Green
    elif aqi <= 100:
        return "#51CDE9"  # Blue
    elif aqi <= 200:
        return "#FF6647"  # Orange
    elif aqi <= 300:
        return "#FF2E6D"  # Pink
    elif aqi <= 400:
        return "#9F2E6D"  # Purple
    else:
        return "#7E0023"  # Dark Red


@router.get("/now", response_model=CurrentAQIResponse)
async def get_current_aqi(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    db: Session = Depends(get_db)
):
    """
    Get real-time AQI for a specific location.
    """
    # Find nearest location
    # For now, using simple distance calculation
    location = db.query(Location).filter(Location.type == "station").first()
    
    if not location:
        raise HTTPException(status_code=404, detail="No monitoring station found")
    
    # Get most recent reading
    reading = db.query(AQIReading).filter(
        AQIReading.location_id == location.id
    ).order_by(AQIReading.timestamp.desc()).first()
    
    if not reading:
        raise HTTPException(status_code=404, detail="No data available")
    
    return CurrentAQIResponse(
        location=LocationSchema.from_orm(location),
        aqi=reading.aqi,
        category=reading.category,
        primary_pollutant=reading.primary_pollutant,
        timestamp=reading.timestamp,
        pollutants={
            "PM2.5": reading.pm25,
            "PM10": reading.pm10,
            "NO2": reading.no2,
            "SO2": reading.so2,
            "CO": reading.co,
            "O3": reading.o3
        },
        weather={
            "temperature": reading.temperature,
            "wind_speed": reading.wind_speed,
            "wind_direction": reading.wind_direction,
            "humidity": reading.humidity
        }
    )


@router.get("/timeseries", response_model=TimeSeriesResponse)
async def get_aqi_timeseries(
    location_id: int = Query(..., description="Location ID"),
    days: int = Query(30, description="Number of days"),
    db: Session = Depends(get_db)
):
    """
    Get historical AQI data for charts.
    """
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    readings = db.query(AQIReading).filter(
        and_(
            AQIReading.location_id == location_id,
            AQIReading.timestamp >= start_date
        )
    ).order_by(AQIReading.timestamp).all()
    
    data = [
        TimeSeriesPoint(
            timestamp=r.timestamp,
            aqi=r.aqi,
            pm25=r.pm25
        )
        for r in readings
    ]
    
    return TimeSeriesResponse(
        location_id=location_id,
        location_name=location.name,
        data=data
    )


@router.get("/map", response_model=list[MapStationResponse])
async def get_aqi_map_data(
    db: Session = Depends(get_db)
):
    """
    Get current AQI data for all monitoring stations (for map).
    """
    # Get all stations
    stations = db.query(Location).filter(Location.type == "station").all()
    
    result = []
    for station in stations:
        # Get latest reading
        reading = db.query(AQIReading).filter(
            AQIReading.location_id == station.id
        ).order_by(AQIReading.timestamp.desc()).first()
        
        if reading:
            result.append(MapStationResponse(
                id=station.id,
                name=station.name,
                latitude=station.latitude,
                longitude=station.longitude,
                current_aqi=reading.aqi,
                category=reading.category,
                color=get_aqi_color(reading.aqi)
            ))
    
    return result


@router.get("/stats")
async def get_aqi_stats(
    location_id: int = Query(..., description="Location ID"),
    db: Session = Depends(get_db)
):
    """
    Get statistical summary of AQI data.
    """
    # Get data for last 30 days
    start_date = datetime.utcnow() - timedelta(days=30)
    
    stats = db.query(
        func.avg(AQIReading.aqi).label('avg'),
        func.max(AQIReading.aqi).label('max'),
        func.min(AQIReading.aqi).label('min')
    ).filter(
        and_(
            AQIReading.location_id == location_id,
            AQIReading.timestamp >= start_date
        )
    ).first()
    
    return {
        "location_id": location_id,
        "period_days": 30,
        "average_aqi": round(stats.avg, 2) if stats.avg else 0,
        "max_aqi": round(stats.max, 2) if stats.max else 0,
        "min_aqi": round(stats.min, 2) if stats.min else 0
    }
