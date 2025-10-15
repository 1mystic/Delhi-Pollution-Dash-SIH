from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.database import Location
from app.schemas.schemas import LocationSchema

router = APIRouter()


@router.get("/", response_model=list[LocationSchema])
async def get_all_locations(
    db: Session = Depends(get_db)
):
    """
    Get all monitoring station locations.
    """
    locations = db.query(Location).filter(Location.type == "station").all()
    return locations


@router.get("/{location_id}", response_model=LocationSchema)
async def get_location(
    location_id: int,
    db: Session = Depends(get_db)
):
    """
    Get specific location details.
    """
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return location
