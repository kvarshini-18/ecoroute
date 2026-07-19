import networkx as nx
import random
import math
from app.core.models import Location, RouteResponse, RouteSegment

class AIEngine:
    def __init__(self):
        self.graph = self._build_mock_city_graph()
        self.ev_stations = [] # In-memory storage for EV stations

    def _build_mock_city_graph(self):
        """
        Builds a synthetic grid graph representing a city center.
        Nodes are (x, y) coordinates.
        Edges have attributes: distance, speed_limit, traffic_density.
        """
        G = nx.grid_2d_graph(10, 10)  # 10x10 block city
        
        # Add realistic attributes
        for (u, v, d) in G.edges(data=True):
            distance = random.uniform(0.5, 2.0)  # 0.5 to 2 km per block
            speed_limit = random.choice([30, 50, 60])  # km/h
            traffic = random.uniform(0.0, 1.0)  # 0.0 (empty) to 1.0 (gridlock)
            
            d['distance'] = distance
            d['speed_limit'] = speed_limit
            d['traffic'] = traffic 
            # Base emission factor (mock logic)
            # Heavy traffic = higher fuel consumption
            d['emission_factor'] = (0.1 * distance) * (1 + traffic * 2) 

        return G

    def predict_emission(self, distance: float, speed: float, traffic: float) -> float:
        """
        AI Model logic (simplified physics + regression proxy).
        Returns CO2 in kg.
        """
        # Optimal fuel efficiency is at ~60km/h.
        # Efficiency drops if too slow (idle) or too fast (drag).
        optimal_speed = 60
        speed_factor = 1 + abs(speed - optimal_speed) / 100
        
        base_emission = 0.120 # kg CO2 per km for average bus
        traffic_penalty = 1 + (traffic * 1.5) # Up to 2.5x emission in gridlock
        
        return distance * base_emission * speed_factor * traffic_penalty

    def find_optimal_route(self, origin: Location, destination: Location, optimize_for: str):
        """
        Finds the best route based on user preference using A*
        optimize_for: 'time', 'emission', 'balanced'
        """
        # Map user input to nearest graph nodes (Manhattan distance for grid)
        # Simplified: We map lat/lon roughly to 0-9 grid based on a mock scale
        # 1 degree lat difference ~= 10 grid units
        
        start_node = (int(origin.lat * 10) % 10, int(origin.lon * 10) % 10)
        end_node = (int(destination.lat * 10) % 10, int(destination.lon * 10) % 10)

        # Weight function for A*
        def weight_func(u, v, d):
            edge_data = self.graph[u][v]
            distance = edge_data['distance']
            speed = edge_data['speed_limit']
            traffic = edge_data['traffic']
            
            time_cost = distance / (speed * (1 - traffic * 0.8)) # Time in hours
            emission_cost = self.predict_emission(distance, speed, traffic)
            
            if optimize_for == 'time':
                return time_cost * 60 # Minutes
            elif optimize_for == 'emission':
                return emission_cost * 10 # Weight emission heavily
            else: # Valid "balanced"
                return (time_cost * 30) + (emission_cost * 5)

        try:
            path = nx.astar_path(self.graph, start_node, end_node, heuristic=None, weight=weight_func)
        except nx.NetworkXNoPath:
            # Fallback path if A* fails (shouldn't on grid)
            path = [start_node, end_node]

        # Construct response
        segments = []
        total_dist = 0
        total_time = 0
        total_emission = 0
        
        for i in range(len(path) - 1):
            u, v = path[i], path[i+1]
            data = self.graph[u][v]
            
            dist = data['distance']
            traffic = data['traffic']
            speed = data['speed_limit']
            
            # Recalculate realistic values
            real_speed = speed * (1 - traffic * 0.7)
            duration = (dist / max(real_speed, 5)) * 60 # minutes
            emission = self.predict_emission(dist, real_speed, traffic)
            
            segments.append(RouteSegment(
                instruction=f"Go from {u} to {v}",
                distance_km=round(dist, 2),
                duration_min=round(duration, 1),
                emission_kg=round(emission, 3),
                fuel_usage_l=round(emission / 2.3, 3), # Approx conversion CO2 -> Fuel
                congestion_level="high" if traffic > 0.7 else "medium" if traffic > 0.3 else "low"
            ))
            
            total_dist += dist
            total_time += duration
            total_emission += emission

        # Mock polyline for frontend (random drift between points)
        return RouteResponse(
            route_id=f"route_{random.randint(1000,9999)}",
            total_distance_km=round(total_dist, 2),
            total_duration_min=round(total_time, 1),
            total_emission_kg=round(total_emission, 2),
            total_fuel_savings_l=round(total_emission * 0.15, 2), # Mock savings vs baseline
            segments=segments,
            polyline="mock_polyline_string",
            emission_saved_percent=random.uniform(10, 25) # Mock savings
        )

engine = AIEngine()
