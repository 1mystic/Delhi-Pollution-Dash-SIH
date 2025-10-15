from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from app.routers import aqi, sources, forecast, alerts, locations, ml_integration
from app.config import settings

app = FastAPI(
    title="Aura-Delhi API",
    description="AI Air Quality Intelligence Platform",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.get_allowed_origins,  # Use the property method
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prometheus metrics
Instrumentator().instrument(app).expose(app)

# Include routers
app.include_router(aqi.router, prefix="/api/v1/aqi", tags=["AQI"])
app.include_router(sources.router, prefix="/api/v1/sources", tags=["Sources"])
app.include_router(forecast.router, prefix="/api/v1/forecast", tags=["Forecast"])
app.include_router(alerts.router, prefix="/api/v1/alerts", tags=["Alerts"])
app.include_router(locations.router, prefix="/api/v1/locations", tags=["Locations"])
app.include_router(ml_integration.router)  # ML service integration


@app.get("/")
async def root():
    return {
        "name": "Aura-Delhi API",
        "version": "1.0.0",
        "status": "operational"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
