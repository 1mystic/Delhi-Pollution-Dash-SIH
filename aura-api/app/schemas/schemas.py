# Pydantic Schemas for Request/Response
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class LocationSchema(BaseModel):
    id: int
    name: str
    latitude: float
    longitude: float
    type: str
    
    class Config:
        from_attributes = True


class AQIReadingSchema(BaseModel):
    id: int
    location_id: int
    timestamp: datetime
    pm25: Optional[float]
    pm10: Optional[float]
    aqi: float
    category: str
    primary_pollutant: str
    temperature: Optional[float]
    wind_speed: Optional[float]
    wind_direction: Optional[str]
    
    class Config:
        from_attributes = True


class CurrentAQIResponse(BaseModel):
    location: LocationSchema
    aqi: float
    category: str
    primary_pollutant: str
    timestamp: datetime
    pollutants: dict
    weather: dict


class TimeSeriesPoint(BaseModel):
    timestamp: datetime
    aqi: float
    pm25: Optional[float]


class TimeSeriesResponse(BaseModel):
    location_id: int
    location_name: str
    data: List[TimeSeriesPoint]


class SourceContributionSchema(BaseModel):
    stubble_burning: float
    vehicular: float
    industrial: float
    dust: float
    other: float
    confidence: float
    
    class Config:
        from_attributes = True


class SourceContributionResponse(BaseModel):
    location_id: int
    location_name: str
    timestamp: datetime
    sources: SourceContributionSchema


class ForecastPoint(BaseModel):
    timestamp: datetime
    aqi: float
    confidence_lower: Optional[float]
    confidence_upper: Optional[float]


class ForecastResponse(BaseModel):
    location_id: int
    location_name: str
    forecast: List[ForecastPoint]
    model_version: str


class InterventionSchema(BaseModel):
    id: int
    name: str
    description: Optional[str]
    start_date: datetime
    end_date: Optional[datetime]
    status: str
    baseline_aqi: Optional[float]
    during_aqi: Optional[float]
    after_aqi: Optional[float]
    
    class Config:
        from_attributes = True


class MapStationResponse(BaseModel):
    id: int
    name: str
    latitude: float
    longitude: float
    current_aqi: float
    category: str
    color: str
