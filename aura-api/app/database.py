# Database Connection and Session Management
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from app.config import settings
from app.models.database import Base

# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Initialize database tables
def init_db():
    """Create all tables in the database"""
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully!")


# Seed initial data
def seed_data():
    """Add initial locations and sample data"""
    db = SessionLocal()
    
    from app.models.database import Location
    from datetime import datetime, timedelta
    import random
    
    try:
        # Check if data already exists
        if db.query(Location).count() > 0:
            print("Data already exists, skipping seed")
            return
        
        # Add Delhi monitoring locations
        locations = [
            Location(name="Connaught Place", latitude=28.6289, longitude=77.2065, type="station"),
            Location(name="Anand Vihar", latitude=28.6467, longitude=77.3160, type="station"),
            Location(name="RK Puram", latitude=28.5629, longitude=77.1824, type="station"),
            Location(name="Dwarka", latitude=28.5921, longitude=77.0460, type="station"),
            Location(name="Rohini", latitude=28.7497, longitude=77.0678, type="station"),
            Location(name="Punjabi Bagh", latitude=28.6692, longitude=77.1313, type="station"),
            Location(name="Mayur Vihar", latitude=28.6208, longitude=77.3030, type="station"),
            Location(name="Delhi NCR", latitude=28.6139, longitude=77.2090, type="area"),
        ]
        
        db.add_all(locations)
        db.commit()
        
        print(f"✅ Added {len(locations)} locations")
        
        # Add sample historical data for the past 30 days
        from app.models.database import AQIReading, SourceContribution
        
        now = datetime.utcnow()
        
        for location in locations[:5]:  # Only for stations
            for day in range(30):
                timestamp = now - timedelta(days=day)
                
                # Generate realistic AQI data (worse in winter months)
                base_aqi = random.randint(200, 400)
                
                reading = AQIReading(
                    location_id=location.id,
                    timestamp=timestamp,
                    pm25=random.uniform(100, 300),
                    pm10=random.uniform(150, 400),
                    no2=random.uniform(40, 100),
                    so2=random.uniform(10, 50),
                    co=random.uniform(1, 5),
                    o3=random.uniform(20, 80),
                    aqi=base_aqi,
                    category="Severe" if base_aqi > 400 else "Very Poor" if base_aqi > 300 else "Poor",
                    primary_pollutant="PM2.5",
                    temperature=random.uniform(15, 30),
                    humidity=random.uniform(40, 80),
                    wind_speed=random.uniform(2, 15),
                    wind_direction=random.choice(["N", "NE", "E", "SE", "S", "SW", "W", "NW"])
                )
                db.add(reading)
                
                # Add source contribution
                stubble = random.uniform(30, 50) if day < 15 else random.uniform(10, 25)
                vehicular = random.uniform(20, 30)
                industrial = random.uniform(10, 20)
                dust = random.uniform(5, 15)
                other = 100 - (stubble + vehicular + industrial + dust)
                
                contribution = SourceContribution(
                    location_id=location.id,
                    timestamp=timestamp,
                    stubble_burning=stubble,
                    vehicular=vehicular,
                    industrial=industrial,
                    dust=dust,
                    other=other,
                    model_version="SAM-v1.0",
                    confidence=random.uniform(0.75, 0.95)
                )
                db.add(contribution)
        
        db.commit()
        print("✅ Added sample historical data")
        
    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()
