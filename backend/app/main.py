from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import routes, ev_stations, dashboard

app = FastAPI(
    title="EcoRoute AI API",
    description="API for Real-Time Emission-Aware Public Transport Optimization",
    version="1.0.0"
)

# CORS Configuration
origins = [
    "http://localhost:5173", # Vite Frontend
    "http://localhost:3000",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(routes.router, prefix="/api/v1/routes", tags=["Routes"])
app.include_router(ev_stations.router, prefix="/api/v1/ev-stations", tags=["EV Stations"])
app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["Dashboard"])

@app.get("/")
async def root():
    return {"message": "Welcome to EcoRoute AI API - Emission Aware Routing"}
