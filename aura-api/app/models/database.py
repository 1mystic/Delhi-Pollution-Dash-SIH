# Database Models
from sqlalchemy import Column, Integer, Float, String, DateTime, JSON, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()


class Location(Base):
    __tablename__ = "locations"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    type = Column(String)  # station, area, city
    district = Column(String)  # Added for compatibility
    state = Column(String)  # Added for compatibility
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    readings = relationship("AQIReading", back_populates="location")


class AQIReading(Base):
    __tablename__ = "aqi_readings"
    
    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    timestamp = Column(DateTime, nullable=False, index=True)
    
    # Pollutants
    pm25 = Column(Float)
    pm10 = Column(Float)
    no2 = Column(Float)
    so2 = Column(Float)
    co = Column(Float)
    o3 = Column(Float)
    
    # Calculated AQI
    aqi = Column(Float, nullable=False)
    category = Column(String)  # Good, Moderate, Poor, Very Poor, Severe
    primary_pollutant = Column(String)
    
    # Meteorological data
    temperature = Column(Float)
    humidity = Column(Float)
    wind_speed = Column(Float)
    wind_direction = Column(String)
    
    # Relationships
    location = relationship("Location", back_populates="readings")


class SourceContribution(Base):
    __tablename__ = "source_contributions"
    
    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    timestamp = Column(DateTime, nullable=False, index=True)
    
    # Source percentages
    stubble_burning = Column(Float)
    vehicular = Column(Float)
    industrial = Column(Float)
    dust = Column(Float)
    other = Column(Float)
    
    # Model metadata
    model_version = Column(String)
    confidence = Column(Float)


class Forecast(Base):
    __tablename__ = "forecasts"
    
    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    timestamp = Column(DateTime, nullable=False)  # Changed from forecast_timestamp
    created_at = Column(DateTime, default=datetime.utcnow)
    
    forecast_aqi = Column(Float, nullable=False)  # Changed from predicted_aqi
    confidence = Column(Float)  # Added for compatibility
    confidence_lower = Column(Float)
    confidence_upper = Column(Float)
    
    # Model metadata
    model_version = Column(String)


class Intervention(Base):
    __tablename__ = "interventions"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime)
    
    # Area affected
    location_ids = Column(JSON)  # List of location IDs
    
    # Effectiveness metrics
    baseline_aqi = Column(Float)
    during_aqi = Column(Float)
    after_aqi = Column(Float)
    
    status = Column(String)  # active, completed, planned


class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    
    severity = Column(String, nullable=False)  # critical, warning, info
    message = Column(String, nullable=False)
    is_active = Column(Integer, default=1)  # 1=active, 0=inactive (SQLite-compatible boolean)
    
    created_at = Column(DateTime, default=datetime.utcnow)
