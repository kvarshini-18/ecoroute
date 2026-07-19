from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# --- Shared Models ---
class Location(BaseModel):
    lat: float
    lon: float
    name: Optional[str] = None

# --- Route Optimization Models ---
class RouteRequest(BaseModel):
    origin: Location
    destination: Location
    vehicle_type: str = "bus" # bus, car, ev
    optimize_for: str = "emission" # emission, time, balanced

class RouteSegment(BaseModel):
    instruction: str
    distance_km: float
    duration_min: float
    emission_kg: float
    fuel_usage_l: float
    congestion_level: str # low, medium, high

class RouteResponse(BaseModel):
    route_id: str
    total_distance_km: float
    total_duration_min: float
    total_emission_kg: float
    total_fuel_savings_l: float
    segments: List[RouteSegment]
    polyline: str # Encoded polyline or list of coordinates
    emission_saved_percent: float

# --- EV Station Models ---
class EVStationBase(BaseModel):
    name: str
    location: Location
    connector_types: List[str]
    price_per_kwh: float
    is_private_shared: bool = False # True if it's a home charger shared by user
    owner_name: Optional[str] = None
    available: bool = True

class EVStationCreate(EVStationBase):
    pass

class EVStation(EVStationBase):
    id: int
    rating: float = 0.0

class BookingRequest(BaseModel):
    station_id: int
    user_id: str
    start_time: datetime
    duration_minutes: int

# --- Dashboard Models ---
class DashboardStats(BaseModel):
    total_co2_saved_kg: float
    active_routes: int
    avg_fuel_reduction_pct: float
    city_congestion_index: float
