"""
NASA FIRMS Fire Detection Ingestion

Fetches active fire data from NASA MODIS/VIIRS satellites to track
stubble burning in Punjab, Haryana, and Western UP.

Data Source: https://firms.modaps.eosdis.nasa.gov/
Update Frequency: Every 6 hours
"""

import asyncio
import os
import sys
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import httpx
import psycopg
from psycopg.rows import dict_row
import logging
from math import radians, sin, cos, sqrt, atan2
from dotenv import load_dotenv

# Load environment variables from parent directory (aura-api/.env)
from pathlib import Path
env_path = Path(__file__).parent.parent.parent / 'aura-api' / '.env'
load_dotenv(dotenv_path=env_path)

# Fix for Windows ProactorEventLoop compatibility with psycopg
if sys.platform == 'win32':
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class NASAFiresIngestion:
    """Handles fire detection data from NASA FIRMS API"""
    
    # Delhi coordinates (for distance calculation)
    DELHI_LAT = 28.6139
    DELHI_LON = 77.2090
    
    # Region bounding box for Punjab, Haryana, Western UP
    REGION_BOUNDS = {
        'min_lat': 28.0,
        'max_lat': 32.0,
        'min_lon': 74.0,
        'max_lon': 78.0
    }
    
    def __init__(self):
        self.api_key = os.getenv('NASA_FIRMS_API_KEY', '')
        if not self.api_key or self.api_key == 'your_api_key_here' or self.api_key == 'your_nasa_firms_api_key_here':
            logger.warning("NASA FIRMS API key not configured! Please add NASA_FIRMS_API_KEY to .env file")
            logger.warning("Get your free key at: https://firms.modaps.eosdis.nasa.gov/api/")
        self.base_url = os.getenv(
            'NASA_FIRMS_API_URL',
            'https://firms.modaps.eosdis.nasa.gov/api/area'
        )
        self.db_url = os.getenv('DATABASE_URL')
    
    def calculate_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculate distance between two points using Haversine formula
        
        Returns:
            Distance in kilometers
        """
        R = 6371  # Earth's radius in km
        
        lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
        c = 2 * atan2(sqrt(a), sqrt(1-a))
        
        return R * c
    
    async def fetch_fire_data(self, days: int = 1) -> Optional[List[Dict]]:
        """
        Fetch fire detection data from NASA FIRMS
        
        Args:
            days: Number of days of data to fetch (1-10)
            
        Returns:
            List of fire detection records
        """
        try:
            # Construct area query for North India
            # Format: /csv/{MAP_KEY}/{source}/{area}/{day_range}/{date}
            url = f"{self.base_url}/csv/{self.api_key}/VIIRS_NOAA20_NRT/{self.REGION_BOUNDS['min_lon']},{self.REGION_BOUNDS['min_lat']},{self.REGION_BOUNDS['max_lon']},{self.REGION_BOUNDS['max_lat']}/{days}"
            
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(url)
                response.raise_for_status()
                
                # Parse CSV response
                lines = response.text.strip().split('\n')
                if len(lines) < 2:
                    logger.warning("No fire data returned from NASA FIRMS")
                    return []
                
                # Parse header
                headers = lines[0].split(',')
                
                # Parse data rows
                fires = []
                for line in lines[1:]:
                    values = line.split(',')
                    fire_dict = dict(zip(headers, values))
                    fires.append(fire_dict)
                
                logger.info(f"Fetched {len(fires)} fire detections from NASA FIRMS")
                return fires
                
        except httpx.HTTPError as e:
            logger.error(f"HTTP error fetching NASA FIRMS data: {e}")
            return None
        except Exception as e:
            logger.error(f"Error fetching NASA FIRMS data: {e}")
            return None
    
    def parse_fire_record(self, record: Dict) -> Optional[Dict]:
        """
        Parse NASA FIRMS record
        
        Sample record:
        {
            'latitude': '30.123',
            'longitude': '76.456',
            'brightness': '320.5',
            'scan': '0.6',
            'track': '0.5',
            'acq_date': '2025-10-05',
            'acq_time': '1030',
            'satellite': 'N',
            'confidence': 'h',  # h=high, n=nominal, l=low
            'version': '2.0NRT',
            'bright_t31': '290.3',
            'frp': '15.6',  # Fire Radiative Power (MW)
            'daynight': 'D'
        }
        """
        try:
            latitude = float(record.get('latitude', 0))
            longitude = float(record.get('longitude', 0))
            
            # Parse datetime
            acq_date = record.get('acq_date', '')
            acq_time = record.get('acq_time', '0000').zfill(4)
            
            try:
                timestamp = datetime.strptime(
                    f"{acq_date} {acq_time[:2]}:{acq_time[2:]}",
                    '%Y-%m-%d %H:%M'
                )
            except:
                timestamp = datetime.now()
            
            # Calculate distance from Delhi
            distance_km = self.calculate_distance(
                self.DELHI_LAT, self.DELHI_LON,
                latitude, longitude
            )
            
            # Parse confidence level
            confidence_map = {'h': 'high', 'n': 'nominal', 'l': 'low'}
            confidence = confidence_map.get(
                record.get('confidence', 'n').lower(), 
                'nominal'
            )
            
            # Parse Fire Radiative Power (MW)
            try:
                frp = float(record.get('frp', 0))
            except:
                frp = 0
            
            # Determine if this is likely stubble burning
            # Criteria: 
            # - Within 400km of Delhi
            # - Detected during stubble burning season (Oct-Nov)
            # - FRP > 5 MW (indicates agricultural burning)
            month = timestamp.month
            is_stubble_season = month in [10, 11]  # October-November
            is_likely_stubble = (
                distance_km <= 400 and 
                is_stubble_season and 
                frp >= 5
            )
            
            return {
                'latitude': latitude,
                'longitude': longitude,
                'timestamp': timestamp,
                'brightness': float(record.get('brightness', 0)),
                'confidence': confidence,
                'frp': frp,  # Fire Radiative Power
                'distance_from_delhi_km': round(distance_km, 2),
                'satellite': record.get('satellite', 'Unknown'),
                'day_night': record.get('daynight', 'D'),
                'is_likely_stubble': is_likely_stubble
            }
            
        except Exception as e:
            logger.error(f"Error parsing fire record: {e}")
            return None
    
    async def store_fire_data(self, conn, fires: List[Dict]):
        """Store fire detection data in database"""
        
        # First, ensure we have a fires table
        async with conn.cursor() as cur:
            await cur.execute(
                """
                CREATE TABLE IF NOT EXISTS fire_detections (
                    id SERIAL PRIMARY KEY,
                    latitude DECIMAL(10, 6) NOT NULL,
                    longitude DECIMAL(10, 6) NOT NULL,
                    timestamp TIMESTAMP NOT NULL,
                    brightness DECIMAL(10, 2),
                    confidence VARCHAR(20),
                    frp DECIMAL(10, 2),  -- Fire Radiative Power in MW
                    distance_from_delhi_km DECIMAL(10, 2),
                    satellite VARCHAR(50),
                    day_night CHAR(1),
                    is_likely_stubble BOOLEAN DEFAULT FALSE,
                    created_at TIMESTAMP DEFAULT NOW(),
                    UNIQUE(latitude, longitude, timestamp)
                )
                """
            )
            
            # Create index for faster queries
            await cur.execute(
                """
                CREATE INDEX IF NOT EXISTS idx_fire_timestamp 
                ON fire_detections(timestamp DESC)
                """
            )
            await cur.execute(
                """
                CREATE INDEX IF NOT EXISTS idx_fire_stubble 
                ON fire_detections(is_likely_stubble, timestamp DESC)
                """
            )
            await conn.commit()
        
        # Insert fire records
        inserted_count = 0
        for fire in fires:
            try:
                async with conn.cursor() as cur:
                    await cur.execute(
                        """
                        INSERT INTO fire_detections 
                        (latitude, longitude, timestamp, brightness, confidence, 
                         frp, distance_from_delhi_km, satellite, day_night, is_likely_stubble)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                        ON CONFLICT (latitude, longitude, timestamp) DO NOTHING
                        """,
                        (
                            fire['latitude'],
                            fire['longitude'],
                            fire['timestamp'],
                            fire['brightness'],
                            fire['confidence'],
                            fire['frp'],
                            fire['distance_from_delhi_km'],
                            fire['satellite'],
                            fire['day_night'],
                            fire['is_likely_stubble']
                        )
                    )
                    if cur.rowcount > 0:
                        inserted_count += 1
                
                await conn.commit()
                
            except Exception as e:
                logger.error(f"Error storing fire record: {e}")
                continue
        
        logger.info(f"Inserted {inserted_count} new fire detections")
    
    async def calculate_fire_impact(self, conn) -> Dict:
        """
        Calculate fire impact metrics for the last 24 hours
        
        Returns:
            Dict with fire statistics
        """
        async with conn.cursor(row_factory=dict_row) as cur:
            # Count fires in last 24 hours
            await cur.execute(
                """
                SELECT 
                    COUNT(*) as total_fires,
                    COUNT(*) FILTER (WHERE is_likely_stubble = TRUE) as stubble_fires,
                    SUM(frp) as total_frp,
                    AVG(distance_from_delhi_km) as avg_distance,
                    MIN(distance_from_delhi_km) as closest_fire
                FROM fire_detections
                WHERE timestamp > NOW() - INTERVAL '24 hours'
                """
            )
            stats = await cur.fetchone()
            
            return {
                'total_fires_24h': stats['total_fires'] or 0,
                'stubble_fires_24h': stats['stubble_fires'] or 0,
                'total_fire_power_mw': float(stats['total_frp'] or 0),
                'avg_distance_km': float(stats['avg_distance'] or 0),
                'closest_fire_km': float(stats['closest_fire'] or 999)
            }
    
    async def update_source_contribution(self, conn, fire_stats: Dict):
        """
        Update source contribution table with fire/stubble burning data
        """
        # Calculate stubble burning contribution to pollution
        # Simple model: More fires + closer fires = higher contribution
        
        stubble_fires = fire_stats['stubble_fires_24h']
        total_frp = fire_stats['total_fire_power_mw']
        closest_fire = fire_stats['closest_fire_km']
        
        # Heuristic: contribution percentage
        # - Base: 10% if any stubble fires detected
        # - +1% for every 100 fires
        # - +5% if fires within 100km
        # - +3% if fires within 200km
        
        contribution_pct = 0
        if stubble_fires > 0:
            contribution_pct = 10
            contribution_pct += min(stubble_fires / 100, 40)  # Max 40% from count
            
            if closest_fire < 100:
                contribution_pct += 25  # Major impact
            elif closest_fire < 200:
                contribution_pct += 15  # Moderate impact
            elif closest_fire < 300:
                contribution_pct += 8   # Minor impact
        
        contribution_pct = min(contribution_pct, 70)  # Cap at 70%
        
        # Get all locations
        async with conn.cursor(row_factory=dict_row) as cur:
            await cur.execute("SELECT id FROM locations")
            locations = await cur.fetchall()
            
            for location in locations:
                await cur.execute(
                    """
                    INSERT INTO source_contributions 
                    (location_id, timestamp, stubble_burning, vehicular, industrial, construction, other)
                    VALUES (%s, NOW(), %s, %s, %s, %s, %s)
                    """,
                    (
                        location['id'],
                        contribution_pct,
                        max(50 - contribution_pct, 15),  # Vehicular (inverse of stubble)
                        15,  # Industrial
                        10,  # Construction
                        10 - (contribution_pct * 0.1)  # Other (decreases with stubble)
                    )
                )
            
            await conn.commit()
            
        logger.info(
            f"Updated source contributions: "
            f"Stubble={contribution_pct:.1f}%, "
            f"Fires={stubble_fires}, "
            f"Closest={closest_fire:.1f}km"
        )
    
    async def process_and_store(self):
        """Main processing function"""
        logger.info("Starting NASA FIRMS fire data ingestion...")
        
        # Fetch fire data
        raw_fires = await self.fetch_fire_data(days=1)
        if not raw_fires:
            logger.warning("No fire data fetched from NASA FIRMS")
            return
        
        # Parse fire records
        parsed_fires = []
        for fire in raw_fires:
            parsed = self.parse_fire_record(fire)
            if parsed:
                parsed_fires.append(parsed)
        
        logger.info(f"Parsed {len(parsed_fires)} fire detections")
        
        # Store in database
        async with await psycopg.AsyncConnection.connect(self.db_url) as conn:
            # Store fire data
            await self.store_fire_data(conn, parsed_fires)
            
            # Calculate impact
            fire_stats = await self.calculate_fire_impact(conn)
            logger.info(f"Fire statistics: {fire_stats}")
            
            # Update source contributions
            await self.update_source_contribution(conn, fire_stats)
        
        logger.info("NASA FIRMS data ingestion completed!")


async def run_ingestion():
    """Run the ingestion process"""
    ingestion = NASAFiresIngestion()
    await ingestion.process_and_store()


async def run_continuous(interval_hours: int = 6):
    """
    Run ingestion continuously at specified interval
    
    Args:
        interval_hours: Hours between runs (default: 6)
    """
    logger.info(f"Starting continuous fire data ingestion (every {interval_hours} hours)")
    
    while True:
        try:
            await run_ingestion()
        except Exception as e:
            logger.error(f"Error in ingestion cycle: {e}")
        
        # Wait for next cycle
        await asyncio.sleep(interval_hours * 3600)


if __name__ == "__main__":
    # For testing: run once
    asyncio.run(run_ingestion())
    
    # For production: run continuously
    # asyncio.run(run_continuous(interval_hours=6))
