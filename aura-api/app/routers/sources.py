from fastapi import APIRouter, Query, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_
from datetime import datetime, timedelta

from app.database import get_db
from app.models.database import Location, SourceContribution
from app.schemas.schemas import SourceContributionResponse, SourceContributionSchema

router = APIRouter()


@router.get("/latest", response_model=SourceContributionResponse)
async def get_source_contribution(
    location_id: int = Query(..., description="Location ID"),
    db: Session = Depends(get_db)
):
    """
    Get AI-predicted source contribution percentages.
    """
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    # Get latest source contribution
    contribution = db.query(SourceContribution).filter(
        SourceContribution.location_id == location_id
    ).order_by(SourceContribution.timestamp.desc()).first()
    
    if not contribution:
        raise HTTPException(status_code=404, detail="No source data available")
    
    return SourceContributionResponse(
        location_id=location_id,
        location_name=location.name,
        timestamp=contribution.timestamp,
        sources=SourceContributionSchema.from_orm(contribution)
    )


@router.get("/trend")
async def get_source_trend(
    location_id: int = Query(..., description="Location ID"),
    days: int = Query(30, description="Number of days"),
    db: Session = Depends(get_db)
):
    """
    Get historical trend of source contributions.
    """
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    contributions = db.query(SourceContribution).filter(
        and_(
            SourceContribution.location_id == location_id,
            SourceContribution.timestamp >= start_date
        )
    ).order_by(SourceContribution.timestamp).all()
    
    trend = []
    for c in contributions:
        trend.append({
            "timestamp": c.timestamp,
            "stubble_burning": c.stubble_burning,
            "vehicular": c.vehicular,
            "industrial": c.industrial,
            "dust": c.dust,
            "other": c.other
        })
    
    return {
        "location_id": location_id,
        "location_name": location.name,
        "trend": trend
    }


@router.get("/aggregate")
async def get_aggregate_sources(
    location_id: int = Query(..., description="Location ID"),
    days: int = Query(30, description="Number of days"),
    db: Session = Depends(get_db)
):
    """
    Get aggregated average source contributions.
    """
    from sqlalchemy import func
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    avg_sources = db.query(
        func.avg(SourceContribution.stubble_burning).label('stubble'),
        func.avg(SourceContribution.vehicular).label('vehicular'),
        func.avg(SourceContribution.industrial).label('industrial'),
        func.avg(SourceContribution.dust).label('dust'),
        func.avg(SourceContribution.other).label('other')
    ).filter(
        and_(
            SourceContribution.location_id == location_id,
            SourceContribution.timestamp >= start_date
        )
    ).first()
    
    return {
        "location_id": location_id,
        "period_days": days,
        "average_contributions": {
            "stubble_burning": round(avg_sources.stubble, 2) if avg_sources.stubble else 0,
            "vehicular": round(avg_sources.vehicular, 2) if avg_sources.vehicular else 0,
            "industrial": round(avg_sources.industrial, 2) if avg_sources.industrial else 0,
            "dust": round(avg_sources.dust, 2) if avg_sources.dust else 0,
            "other": round(avg_sources.other, 2) if avg_sources.other else 0
        }
    }
