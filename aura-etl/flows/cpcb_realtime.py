"""
CPCB Real-Time Data Ingestion Flow

Fetches real-time air quality data from CPCB (Central Pollution Control Board) 
monitoring stations across Delhi-NCR region.

Data Source: https://api.data.gov.in/
Update Frequency: Every 15 minutes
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
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables from aura-api/.env
env_path = Path(__file__).parent.parent.parent / 'aura-api' / '.env'
load_dotenv(dotenv_path=env_path)
print(f"Loaded .env from: {env_path}")
print(f"DATABASE_URL loaded: {os.getenv('DATABASE_URL')[:30]}..." if os.getenv('DATABASE_URL') else "DATABASE_URL not found!")

# Fix for Windows ProactorEventLoop compatibility with psycopg
if sys.platform == 'win32':
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class CPCBDataIngestion:
    """Handles real-time data ingestion from CPCB API"""
    
    def __init__(self):
        self.api_url = os.getenv(
            'CPCB_API_URL', 
            'https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69'
        )
        self.db_url = os.getenv('DATABASE_URL')
        
    async def fetch_cpcb_data(self, limit: int = 1000, offset: int = 0) -> Optional[List[Dict]]:
        """
        Fetch data from CPCB API
        
        Args:
            limit: Number of records to fetch
            offset: Offset for pagination
            
        Returns:
            List of air quality records
        """
        try:
            params = {
                'api-key': '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b',  # Public API key
                'format': 'json',
                'limit': limit,
                'offset': offset,
                'filters[state]': 'Delhi'  # Focus on Delhi-NCR
            }
            
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(self.api_url, params=params)
                response.raise_for_status()
                
                data = response.json()
                records = data.get('records', [])
                
                logger.info(f"Fetched {len(records)} records from CPCB API")
                return records
                
        except httpx.HTTPError as e:
            logger.error(f"HTTP error fetching CPCB data: {e}")
            return None
        except Exception as e:
            logger.error(f"Error fetching CPCB data: {e}")
            return None
    
    def parse_aqi_record(self, record: Dict) -> Optional[Dict]:
        """
        Parse CPCB record into our database format
        
        Sample CPCB record:
        {
            "id": "123",
            "station": "Anand Vihar",
            "last_update": "2025-10-05 10:00:00",
            "state": "Delhi",
            "city": "Delhi",
            "pollutant_avg": "PM2.5",
            "pollutant_min": "PM2.5",
            "pollutant_max": "PM2.5",
            "pollutant_id": "PM2.5",
            "latitude": "28.6469",
            "longitude": "77.3165"
        }
        """
        try:
            # Extract location info
            station_name = record.get('station', 'Unknown')
            latitude = float(record.get('latitude', 0))
            longitude = float(record.get('longitude', 0))
            
            # Extract pollutant data
            pollutant_id = record.get('pollutant_id', '')
            pollutant_avg = record.get('pollutant_avg', 0)
            
            # Parse timestamp
            last_update = record.get('last_update', '')
            try:
                timestamp = datetime.strptime(last_update, '%d-%m-%Y %H:%M')
            except:
                timestamp = datetime.now()
            
            # Convert to float, handle invalid values
            try:
                value = float(pollutant_avg) if pollutant_avg else 0
            except (ValueError, TypeError):
                value = 0
            
            return {
                'station_name': station_name,
                'latitude': latitude,
                'longitude': longitude,
                'pollutant': pollutant_id,
                'value': value,
                'timestamp': timestamp,
                'state': record.get('state', 'Delhi'),
                'city': record.get('city', 'Delhi')
            }
            
        except Exception as e:
            logger.error(f"Error parsing record: {e}")
            return None
    
    def calculate_aqi(self, pollutants: Dict[str, float]) -> int:
        """
        Calculate AQI from pollutant concentrations
        Uses Indian AQI calculation method
        
        Args:
            pollutants: Dict with PM2.5, PM10, NO2, SO2, CO, O3 values
            
        Returns:
            AQI value (0-500)
        """
        
        # AQI breakpoints for Indian standard
        breakpoints = {
            'PM2.5': [
                (0, 30, 0, 50),
                (31, 60, 51, 100),
                (61, 90, 101, 200),
                (91, 120, 201, 300),
                (121, 250, 301, 400),
                (251, 380, 401, 500)
            ],
            'PM10': [
                (0, 50, 0, 50),
                (51, 100, 51, 100),
                (101, 250, 101, 200),
                (251, 350, 201, 300),
                (351, 430, 301, 400),
                (431, 550, 401, 500)
            ],
            'NO2': [
                (0, 40, 0, 50),
                (41, 80, 51, 100),
                (81, 180, 101, 200),
                (181, 280, 201, 300),
                (281, 400, 301, 400),
                (401, 500, 401, 500)
            ],
            'SO2': [
                (0, 40, 0, 50),
                (41, 80, 51, 100),
                (81, 380, 101, 200),
                (381, 800, 201, 300),
                (801, 1600, 301, 400),
                (1601, 2100, 401, 500)
            ],
            'CO': [
                (0, 1.0, 0, 50),
                (1.1, 2.0, 51, 100),
                (2.1, 10, 101, 200),
                (11, 17, 201, 300),
                (18, 34, 301, 400),
                (35, 50, 401, 500)
            ],
            'O3': [
                (0, 50, 0, 50),
                (51, 100, 51, 100),
                (101, 168, 101, 200),
                (169, 208, 201, 300),
                (209, 748, 301, 400),
                (749, 1000, 401, 500)
            ]
        }
        
        def get_sub_aqi(pollutant: str, concentration: float) -> int:
            """Calculate sub-AQI for a single pollutant"""
            if pollutant not in breakpoints:
                return 0
            
            for bp_lo, bp_hi, aqi_lo, aqi_hi in breakpoints[pollutant]:
                if bp_lo <= concentration <= bp_hi:
                    # Linear interpolation
                    aqi = ((aqi_hi - aqi_lo) / (bp_hi - bp_lo)) * (concentration - bp_lo) + aqi_lo
                    return int(aqi)
            
            # If concentration exceeds all breakpoints, return max
            return 500
        
        # Calculate sub-AQI for each pollutant
        sub_aqis = []
        for pollutant, value in pollutants.items():
            if value > 0:
                sub_aqi = get_sub_aqi(pollutant, value)
                sub_aqis.append(sub_aqi)
        
        # Overall AQI is the maximum of all sub-AQIs
        return max(sub_aqis) if sub_aqis else 0
    
    async def ensure_location_exists(self, conn, station_data: Dict) -> int:
        """
        Ensure location exists in database, create if not
        
        Returns:
            location_id
        """
        async with conn.cursor(row_factory=dict_row) as cur:
            # Check if location exists
            await cur.execute(
                "SELECT id FROM locations WHERE name = %s",
                (station_data['station_name'],)
            )
            result = await cur.fetchone()
            
            if result:
                return result['id']
            
            # Create new location
            await cur.execute(
                """
                INSERT INTO locations (name, latitude, longitude, district, state, type)
                VALUES (%s, %s, %s, %s, %s, 'CPCB')
                RETURNING id
                """,
                (
                    station_data['station_name'],
                    station_data['latitude'],
                    station_data['longitude'],
                    station_data['city'],  # city maps to district
                    station_data['state']
                )
            )
            result = await cur.fetchone()
            await conn.commit()
            
            logger.info(f"Created new location: {station_data['station_name']}")
            return result['id']
    
    async def store_aqi_reading(self, conn, location_id: int, aqi_data: Dict):
        """Store AQI reading in database"""
        async with conn.cursor() as cur:
            # Simple INSERT without ON CONFLICT (let duplicates fail silently)
            try:
                await cur.execute(
                    """
                    INSERT INTO aqi_readings 
                    (location_id, timestamp, aqi, pm25, pm10, no2, so2, co, o3, category)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        location_id,
                        aqi_data['timestamp'],
                        aqi_data['aqi'],
                        aqi_data.get('pm25', 0),
                        aqi_data.get('pm10', 0),
                        aqi_data.get('no2', 0),
                        aqi_data.get('so2', 0),
                        aqi_data.get('co', 0),
                        aqi_data.get('o3', 0),
                        aqi_data['category']
                    )
                )
                await conn.commit()
            except Exception as e:
                # If duplicate, rollback and continue
                await conn.rollback()
                logger.debug(f"Skipping duplicate reading for location {location_id}: {e}")
    
    def get_aqi_category(self, aqi: int) -> str:
        """Get AQI category from AQI value"""
        if aqi <= 50:
            return 'Good'
        elif aqi <= 100:
            return 'Satisfactory'
        elif aqi <= 200:
            return 'Moderate'
        elif aqi <= 300:
            return 'Poor'
        elif aqi <= 400:
            return 'Very Poor'
        else:
            return 'Severe'
    
    async def process_and_store(self):
        """Main processing function"""
        logger.info("Starting CPCB data ingestion...")
        
        # Fetch data
        records = await self.fetch_cpcb_data(limit=1000)
        if not records:
            logger.warning("No records fetched from CPCB")
            return
        
        # Group records by station and timestamp
        station_data = {}
        for record in records:
            parsed = self.parse_aqi_record(record)
            if not parsed:
                continue
            
            key = (parsed['station_name'], parsed['timestamp'])
            if key not in station_data:
                station_data[key] = {
                    'station_name': parsed['station_name'],
                    'latitude': parsed['latitude'],
                    'longitude': parsed['longitude'],
                    'city': parsed['city'],
                    'state': parsed['state'],
                    'timestamp': parsed['timestamp'],
                    'pollutants': {}
                }
            
            # Add pollutant reading
            station_data[key]['pollutants'][parsed['pollutant']] = parsed['value']
        
        # Store in database
        async with await psycopg.AsyncConnection.connect(self.db_url) as conn:
            for key, data in station_data.items():
                try:
                    # Ensure location exists
                    location_id = await self.ensure_location_exists(conn, data)
                    
                    # Calculate AQI from pollutants
                    aqi = self.calculate_aqi(data['pollutants'])
                    
                    # Prepare AQI reading
                    aqi_reading = {
                        'timestamp': data['timestamp'],
                        'aqi': aqi,
                        'pm25': data['pollutants'].get('PM2.5', 0),
                        'pm10': data['pollutants'].get('PM10', 0),
                        'no2': data['pollutants'].get('NO2', 0),
                        'so2': data['pollutants'].get('SO2', 0),
                        'co': data['pollutants'].get('CO', 0),
                        'o3': data['pollutants'].get('O3', 0),
                        'category': self.get_aqi_category(aqi)
                    }
                    
                    # Store reading
                    await self.store_aqi_reading(conn, location_id, aqi_reading)
                    
                    logger.info(
                        f"Stored reading for {data['station_name']}: "
                        f"AQI={aqi}, Category={aqi_reading['category']}"
                    )
                    
                except Exception as e:
                    logger.error(f"Error storing data for {data['station_name']}: {e}")
                    continue
        
        logger.info("CPCB data ingestion completed!")


async def run_ingestion():
    """Run the ingestion process"""
    ingestion = CPCBDataIngestion()
    await ingestion.process_and_store()


async def run_continuous(interval_minutes: int = 15):
    """
    Run ingestion continuously at specified interval
    
    Args:
        interval_minutes: Minutes between runs (default: 15)
    """
    logger.info(f"Starting continuous ingestion (every {interval_minutes} minutes)")
    
    while True:
        try:
            await run_ingestion()
        except Exception as e:
            logger.error(f"Error in ingestion cycle: {e}")
        
        # Wait for next cycle
        await asyncio.sleep(interval_minutes * 60)


if __name__ == "__main__":
    # For testing: run once
    asyncio.run(run_ingestion())
    
    # For production: run continuously
    # asyncio.run(run_continuous(interval_minutes=15))
