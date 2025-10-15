"""
Data Collection Script for ML Training
Fetches historical AQI data from PostgreSQL database
"""
import sys
import asyncio
from pathlib import Path
from datetime import datetime, timedelta
import pandas as pd
import numpy as np
from dotenv import load_dotenv
import os

# Windows async compatibility
if sys.platform == 'win32':
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

# Load environment variables
env_path = Path(__file__).parent.parent.parent / 'aura-api' / '.env'
load_dotenv(env_path)

try:
    import psycopg
except ImportError:
    print("❌ psycopg not installed. Installing...")
    import subprocess
    subprocess.run([sys.executable, "-m", "pip", "install", "psycopg[binary]"])
    import psycopg


async def collect_training_data(days_back: int = 365):
    """
    Collect historical AQI data for training
    
    Args:
        days_back: Number of days of historical data to collect
    """
    print(f"📊 Collecting {days_back} days of training data from PostgreSQL...")
    
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise ValueError("DATABASE_URL not found in environment variables")
    
    try:
        # Connect to database
        conn = await psycopg.AsyncConnection.connect(database_url)
        
        # Calculate date range
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days_back)
        
        print(f"📅 Date range: {start_date.date()} to {end_date.date()}")
        
        # Fetch AQI readings with location info
        query = """
        SELECT 
            l.id as location_id,
            l.name as location_name,
            l.latitude,
            l.longitude,
            l.district,
            ar.timestamp,
            ar.aqi,
            ar.pm25,
            ar.pm10,
            ar.no2,
            ar.so2,
            ar.co,
            ar.o3,
            ar.category
        FROM aqi_readings ar
        JOIN locations l ON ar.location_id = l.id
        WHERE ar.timestamp >= %s
        ORDER BY l.id, ar.timestamp
        """
        
        async with conn.cursor() as cur:
            await cur.execute(query, (start_date,))
            rows = await cur.fetchall()
            
            if not rows:
                print("⚠️ No data found in database. Run CPCB ingestion first!")
                return None
            
            # Convert to DataFrame
            columns = [
                'location_id', 'location_name', 'latitude', 'longitude', 'district',
                'timestamp', 'aqi', 'pm25', 'pm10', 'no2', 'so2', 'co', 'o3', 'category'
            ]
            df = pd.DataFrame(rows, columns=columns)
            
            print(f"✅ Collected {len(df)} readings from {df['location_id'].nunique()} locations")
            print(f"📍 Locations: {', '.join(df['location_name'].unique()[:5])}")
            
            # Data quality report
            print("\n📈 Data Quality Report:")
            print(f"  - Total readings: {len(df)}")
            print(f"  - Date range: {df['timestamp'].min()} to {df['timestamp'].max()}")
            print(f"  - Missing AQI: {df['aqi'].isna().sum()} ({df['aqi'].isna().sum()/len(df)*100:.1f}%)")
            print(f"  - Missing PM2.5: {df['pm25'].isna().sum()} ({df['pm25'].isna().sum()/len(df)*100:.1f}%)")
            print(f"  - Average AQI: {df['aqi'].mean():.1f}")
            
            # Save to CSV
            output_dir = Path(__file__).parent.parent / 'data'
            output_dir.mkdir(exist_ok=True)
            output_file = output_dir / f'training_data_{days_back}days.csv'
            
            df.to_csv(output_file, index=False)
            print(f"\n💾 Saved to: {output_file}")
            
            # Create aggregated hourly data for better training
            print("\n⚙️ Creating hourly aggregated dataset...")
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            df['hour'] = df['timestamp'].dt.floor('H')
            
            hourly_df = df.groupby(['location_id', 'hour']).agg({
                'location_name': 'first',
                'latitude': 'first',
                'longitude': 'first',
                'district': 'first',
                'aqi': 'mean',
                'pm25': 'mean',
                'pm10': 'mean',
                'no2': 'mean',
                'so2': 'mean',
                'co': 'mean',
                'o3': 'mean'
            }).reset_index()
            
            hourly_file = output_dir / f'training_data_hourly_{days_back}days.csv'
            hourly_df.to_csv(hourly_file, index=False)
            print(f"💾 Saved hourly data to: {hourly_file}")
            print(f"  - Hourly records: {len(hourly_df)}")
            
            await conn.close()
            
            return df
            
    except Exception as e:
        print(f"❌ Error collecting data: {e}")
        raise


async def generate_synthetic_data():
    """
    Generate synthetic data for testing when no real data is available
    """
    print("🎲 Generating synthetic training data for testing...")
    
    # Generate 1 year of hourly data
    hours = 24 * 365
    dates = pd.date_range(end=datetime.now(), periods=hours, freq='H')
    
    # Create realistic AQI patterns
    # Base AQI with seasonal variation
    base_aqi = 150 + 50 * np.sin(np.arange(hours) * 2 * np.pi / (24 * 365))  # Yearly cycle
    
    # Add daily pattern (worse in morning and evening)
    daily_pattern = 20 * np.sin(np.arange(hours) * 2 * np.pi / 24)
    
    # Add random noise
    noise = np.random.normal(0, 15, hours)
    
    aqi = base_aqi + daily_pattern + noise
    aqi = np.clip(aqi, 0, 500)  # Keep within valid range
    
    # Generate correlated pollutants
    pm25 = aqi * 0.4 + np.random.normal(0, 10, hours)
    pm10 = aqi * 0.6 + np.random.normal(0, 15, hours)
    
    df = pd.DataFrame({
        'location_id': 1,
        'location_name': 'Delhi Central',
        'latitude': 28.6139,
        'longitude': 77.2090,
        'district': 'New Delhi',
        'hour': dates,
        'aqi': aqi,
        'pm25': pm25,
        'pm10': pm10,
        'no2': np.random.uniform(20, 80, hours),
        'so2': np.random.uniform(5, 30, hours),
        'co': np.random.uniform(0.5, 2.5, hours),
        'o3': np.random.uniform(10, 60, hours)
    })
    
    # Save synthetic data
    output_dir = Path(__file__).parent.parent / 'data'
    output_dir.mkdir(exist_ok=True)
    output_file = output_dir / 'training_data_synthetic.csv'
    
    df.to_csv(output_file, index=False)
    print(f"✅ Generated {len(df)} synthetic hourly records")
    print(f"💾 Saved to: {output_file}")
    
    return df


async def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Collect training data for ML models')
    parser.add_argument('--days', type=int, default=365, help='Number of days to collect (default: 365)')
    parser.add_argument('--synthetic', action='store_true', help='Generate synthetic data for testing')
    
    args = parser.parse_args()
    
    if args.synthetic:
        await generate_synthetic_data()
    else:
        data = await collect_training_data(args.days)
        
        if data is None or len(data) < 100:
            print("\n⚠️ Not enough real data. Generating synthetic data for testing...")
            await generate_synthetic_data()
    
    print("\n✅ Data collection complete!")
    print("\n📖 Next steps:")
    print("  1. python train/train_forecasting.py  # Train the model")
    print("  2. python serve/model_server.py       # Start ML service")


if __name__ == "__main__":
    asyncio.run(main())
