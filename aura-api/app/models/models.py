from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()


class Location(Base):
    __tablename__ = "locations"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    city = Column(String)
    state = Column(String)
    
    readings = relationship("AQIReading", back_populates="location")


class AQIReading(Base):
    __tablename__ = "aqi_readings"
    
    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    aqi = Column(Integer)
    pm25 = Column(Float)
    pm10 = Column(Float)
    no2 = Column(Float)
    so2 = Column(Float)
    co = Column(Float)
    o3 = Column(Float)
    
    temperature = Column(Float)
    humidity = Column(Float)
    wind_speed = Column(Float)
    wind_direction = Column(String)
    
    location = relationship("Location", back_populates="readings")


class SourceContribution(Base):
    __tablename__ = "source_contributions"
    
    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    
    stubble_burning = Column(Float)
    vehicular = Column(Float)
    industrial = Column(Float)
    dust = Column(Float)
    other = Column(Float)
    
    confidence = Column(Float)


class Forecast(Base):
    __tablename__ = "forecasts"
    
    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    created_at = Column(DateTime, default=datetime.utcnow)
    forecast_time = Column(DateTime, index=True)
    
    aqi = Column(Integer)
    confidence = Column(Float)
    model_version = Column(String)


class Alert(Base):
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    location_id = Column(Integer, ForeignKey("locations.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    alert_level = Column(String)  # info, warning, severe
    title = Column(String)
    message = Column(String)
    is_active = Column(Boolean, default=True)
