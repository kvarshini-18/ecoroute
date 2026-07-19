from fastapi import APIRouter, HTTPException
from typing import List
from app.core.models import EVStation, EVStationCreate, Location
import random

router = APIRouter()

# In-memory storage for the demo
stations_db = [
    EVStation(
        id=1,
        name="Central Plaza Supercharger",
        location=Location(lat=12.9716, lon=77.5946), # Bangalore coord
        connector_types=["CCS2", "Type 2"],
        price_per_kwh=18.5,
        rating=4.8,
        is_private_shared=False,
        available=True
    ),
    EVStation(
        id=2,
        name="Rahul's Home Charger",
        location=Location(lat=12.9750, lon=77.5980),
        connector_types=["Type 2"],
        price_per_kwh=10.0,
        rating=4.5,
        is_private_shared=True,
        owner_name="Rahul K.",
        available=True
    )
]

@router.get("/", response_model=List[EVStation])
async def get_stations():
    """
    List all available EV stations (Public + Private Shared).
    """
    return stations_db

@router.post("/register", response_model=EVStation)
async def register_station(station: EVStationCreate):
    """
    Register a new EV station (User becoming a provider like Airbnb/Uber).
    """
    new_id = len(stations_db) + 1
    new_station = EVStation(
        id=new_id,
        **station.dict(),
        rating=0.0 # New station
    )
    stations_db.append(new_station)
    return new_station

@router.post("/{station_id}/book")
async def book_station(station_id: int):
    """
    Book a slot at a station.
    """
    for station in stations_db:
        if station.id == station_id:
            if not station.available:
                raise HTTPException(status_code=400, detail="Station currently unavailable")
            station.available = False # Mock booking
            return {"message": "Booking confirmed", "station": station.name}
    raise HTTPException(status_code=404, detail="Station not found")
