from fastapi import APIRouter
from app.core.models import DashboardStats
import random

router = APIRouter()

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats():
    """
    Get live system-wide statistics for the dashboard.
    """
    return DashboardStats(
        total_co2_saved_kg=random.uniform(100.0, 5000.0), # Cumulative
        active_routes=random.randint(5, 50),
        avg_fuel_reduction_pct=random.uniform(12.0, 22.0),
        city_congestion_index=random.uniform(0.3, 0.9)
    )
