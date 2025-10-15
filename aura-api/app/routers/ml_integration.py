"""
ML Integration Router
Forwards requests to ML service on port 8001
"""
from fastapi import APIRouter, HTTPException
import httpx
from typing import Optional

router = APIRouter(prefix="/api/v1/ml", tags=["ML Forecasting"])

ML_SERVICE_URL = "http://localhost:8001"


@router.get("/health")
async def ml_service_health():
    """Check if ML service is running"""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{ML_SERVICE_URL}/")
            return response.json()
    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="ML service is not running. Please start: python aura-ml-models/serve/model_server.py"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error connecting to ML service: {str(e)}")


@router.get("/metrics")
async def get_model_metrics():
    """Get ML model performance metrics"""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{ML_SERVICE_URL}/metrics")
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail="ML service not running")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/forecast/{location_id}")
async def get_aqi_forecast(location_id: int, hours: int = 24):
    """
    Get AQI forecast for next N hours
    
    Args:
        location_id: Location ID from database
        hours: Number of hours to forecast (default: 24, max: 24)
    
    Returns:
        24-hour AQI forecast with hourly predictions
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{ML_SERVICE_URL}/forecast",
                json={"location_id": location_id, "hours": hours}
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
                
    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="ML service not running. Start with: cd aura-ml-models && uvicorn serve.model_server:app --port 8001"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/source-attribution/{location_id}")
async def get_source_attribution(location_id: int):
    """
    Get pollution source attribution
    
    Returns percentage contribution from:
    - Stubble burning
    - Vehicular emissions
    - Industrial
    - Construction
    - Dust
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{ML_SERVICE_URL}/source-attribution",
                params={"location_id": location_id}
            )
            
            if response.status_code == 200:
                return response.json()
            else:
                raise HTTPException(status_code=response.status_code, detail=response.text)
                
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail="ML service not running")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
