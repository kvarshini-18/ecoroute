from fastapi import APIRouter
from app.core.models import RouteRequest, RouteResponse
from app.core.engine import engine

router = APIRouter()

@router.post("/optimize", response_model=RouteResponse)
async def optimize_route(request: RouteRequest):
    """
    Get the optimal route based on traffic and emissions.
    """
    # In a real app, we'd query Mapbox/Google here.
    # We use our engine with mock parameters.
    return engine.find_optimal_route(
        request.origin, 
        request.destination, 
        request.optimize_for
    )
