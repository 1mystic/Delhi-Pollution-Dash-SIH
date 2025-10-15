"""
Database initialization script with sample data
Run this to populate the database with initial data for development/testing
"""
import sys
from datetime import datetime, timedelta
from pathlib import Path
import random

# Add parent directory to path
sys.path.append(str(Path(__file__).parent.parent))

from app.database import engine, SessionLocal, Base
from app.models.database import Location, AQIReading, SourceContribution, Forecast, Alert


def init_db():
    """Initialize database tables"""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✓ Tables created successfully")


def seed_locations():
    """Add monitoring station locations"""
    print("\nSeeding locations...")
    db = SessionLocal()
    
    locations = [
        {
            "name": "Connaught Place",
            "type": "station",
            "latitude": 28.6289,
            "longitude": 77.2065,
            "district": "Central Delhi",
            "state": "Delhi"
        },
        {
            "name": "Anand Vihar",
            "type": "station",
            "latitude": 28.6467,
            "longitude": 77.3160,
            "district": "East Delhi",
            "state": "Delhi"
        },
        {
            "name": "RK Puram",
            "type": "station",
            "latitude": 28.5629,
            "longitude": 77.1824,
            "district": "South West Delhi",
            "state": "Delhi"
        },
        {
            "name": "Dwarka",
            "type": "station",
            "latitude": 28.5921,
            "longitude": 77.0460,
            "district": "South West Delhi",
            "state": "Delhi"
        },
        {
            "name": "Rohini",
            "type": "station",
            "latitude": 28.7497,
            "longitude": 77.0678,
            "district": "North West Delhi",
            "state": "Delhi"
        }
    ]
    
    for loc_data in locations:
        loc = Location(**loc_data)
        db.add(loc)
    
    db.commit()
    print(f"✓ Added {len(locations)} locations")
    db.close()


def seed_aqi_readings():
    """Add historical AQI readings"""
    print("\nSeeding AQI readings...")
    db = SessionLocal()
    
    locations = db.query(Location).all()
    readings_count = 0
    
    # Generate 60 days of hourly data
    for location in locations:
        base_aqi = random.randint(200, 400)  # Base AQI for this location
        
        for days_ago in range(60):
            for hour in range(24):
                timestamp = datetime.utcnow() - timedelta(days=days_ago, hours=hour)
                
                # Add some variation
                aqi = base_aqi + random.randint(-50, 50) + (hour - 12) * 2  # Diurnal pattern
                aqi = max(50, min(500, aqi))  # Clamp between 50-500
                
                pm25 = aqi * 0.5 + random.uniform(-10, 10)
                pm10 = aqi * 0.7 + random.uniform(-15, 15)
                
                # Category
                if aqi <= 50:
                    category = "Good"
                elif aqi <= 100:
                    category = "Moderate"
                elif aqi <= 200:
                    category = "Poor"
                elif aqi <= 300:
                    category = "Very Poor"
                elif aqi <= 400:
                    category = "Severe"
                else:
                    category = "Hazardous"
                
                reading = AQIReading(
                    location_id=location.id,
                    timestamp=timestamp,
                    aqi=round(aqi, 2),
                    category=category,
                    pm25=round(pm25, 2),
                    pm10=round(pm10, 2),
                    no2=round(random.uniform(30, 80), 2),
                    so2=round(random.uniform(5, 25), 2),
                    co=round(random.uniform(0.5, 2.5), 2),
                    o3=round(random.uniform(20, 60), 2),
                    primary_pollutant="PM2.5",
                    temperature=round(random.uniform(15, 35), 1),
                    humidity=round(random.uniform(40, 90), 1),
                    wind_speed=round(random.uniform(2, 15), 1),
                    wind_direction=random.choice(["N", "NE", "E", "SE", "S", "SW", "W", "NW"])
                )
                
                db.add(reading)
                readings_count += 1
        
        # Commit after each location
        db.commit()
        print(f"  ✓ Added readings for {location.name}")
    
    print(f"✓ Added {readings_count} AQI readings")
    db.close()


def seed_source_contributions():
    """Add source contribution data"""
    print("\nSeeding source contributions...")
    db = SessionLocal()
    
    locations = db.query(Location).all()
    contrib_count = 0
    
    # Generate daily source contributions for last 60 days
    for location in locations:
        for days_ago in range(60):
            timestamp = datetime.utcnow() - timedelta(days=days_ago)
            
            # Different patterns for different areas
            if "Anand Vihar" in location.name:
                # High vehicular
                stubble = random.uniform(20, 30)
                vehicular = random.uniform(35, 45)
                industrial = random.uniform(10, 20)
                dust = random.uniform(5, 15)
            elif "Industrial" in location.name:
                # High industrial
                stubble = random.uniform(15, 25)
                vehicular = random.uniform(20, 30)
                industrial = random.uniform(30, 40)
                dust = random.uniform(10, 20)
            else:
                # Balanced
                stubble = random.uniform(25, 35)
                vehicular = random.uniform(20, 30)
                industrial = random.uniform(15, 25)
                dust = random.uniform(10, 20)
            
            # Normalize to 100%
            total = stubble + vehicular + industrial + dust
            other = 100 - total
            
            contrib = SourceContribution(
                location_id=location.id,
                timestamp=timestamp,
                stubble_burning=round(stubble, 2),
                vehicular=round(vehicular, 2),
                industrial=round(industrial, 2),
                dust=round(dust, 2),
                other=round(other, 2),
                confidence=round(random.uniform(0.75, 0.95), 2),
                model_version="SAM-v1.0"
            )
            
            db.add(contrib)
            contrib_count += 1
        
        db.commit()
        print(f"  ✓ Added source contributions for {location.name}")
    
    print(f"✓ Added {contrib_count} source contributions")
    db.close()


def seed_forecasts():
    """Add forecast data"""
    print("\nSeeding forecasts...")
    db = SessionLocal()
    
    locations = db.query(Location).all()
    forecast_count = 0
    
    for location in locations:
        # Get latest AQI
        latest = db.query(AQIReading).filter(
            AQIReading.location_id == location.id
        ).order_by(AQIReading.timestamp.desc()).first()
        
        if not latest:
            continue
        
        base_aqi = latest.aqi
        
        # Generate 72-hour forecast
        for hour in range(0, 73, 6):  # Every 6 hours
            timestamp = datetime.utcnow() + timedelta(hours=hour)
            
            # Slight improvement trend with noise
            predicted_aqi = max(100, base_aqi - (hour * 0.5) + random.uniform(-20, 20))
            confidence = 0.95 - (hour / 72) * 0.25
            
            forecast = Forecast(
                location_id=location.id,
                timestamp=timestamp,
                forecast_aqi=round(predicted_aqi, 2),
                confidence=round(confidence, 2),
                model_version="AQI-Cast-v1.0"
            )
            
            db.add(forecast)
            forecast_count += 1
        
        db.commit()
        print(f"  ✓ Added forecasts for {location.name}")
    
    print(f"✓ Added {forecast_count} forecasts")
    db.close()


def seed_alerts():
    """Add sample alerts"""
    print("\nSeeding alerts...")
    db = SessionLocal()
    
    locations = db.query(Location).all()
    
    alerts = [
        {
            "location_id": locations[0].id,
            "severity": "critical",
            "message": "AQI exceeds 400 - Severe air quality. Avoid outdoor activities.",
            "timestamp": datetime.utcnow() - timedelta(hours=2),
            "is_active": True
        },
        {
            "location_id": locations[1].id,
            "severity": "warning",
            "message": "PM2.5 levels rising. Expected to reach Severe category by evening.",
            "timestamp": datetime.utcnow() - timedelta(hours=5),
            "is_active": True
        },
        {
            "location_id": locations[2].id,
            "severity": "info",
            "message": "Air quality improving. GRAP-III measures showing effect.",
            "timestamp": datetime.utcnow() - timedelta(days=1),
            "is_active": False
        }
    ]
    
    for alert_data in alerts:
        alert = Alert(**alert_data)
        db.add(alert)
    
    db.commit()
    print(f"✓ Added {len(alerts)} alerts")
    db.close()


def main():
    """Main initialization function"""
    print("=" * 50)
    print("Aura Database Initialization")
    print("=" * 50)
    
    try:
        # Initialize database
        init_db()
        
        # Seed data
        seed_locations()
        seed_aqi_readings()
        seed_source_contributions()
        seed_forecasts()
        seed_alerts()
        
        print("\n" + "=" * 50)
        print("✓ Database initialization completed successfully!")
        print("=" * 50)
        
    except Exception as e:
        print(f"\n✗ Error during initialization: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
