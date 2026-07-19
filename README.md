# EcoRoute AI
**Real-Time Emission-Aware Transport Optimization Platform**

EcoRoute AI is a next-generation transport optimization platform that prioritizes **environmental sustainability** over mere travel time. While traditional GPS systems focus on the fastest path, EcoRoute AI utilizes advanced pathfinding and physics-based emission models to calculate routes that minimize carbon footprint and fuel consumption.

---

## Key Features
- ** Emission-Aware Routing**: Custom pathfinding algorithm that balances travel time with CO2 impact.
- ** Real-Time Digital Twin**: A live dashboard featuring a traffic intersection simulation driven by AI mass-load balancing.
- ** P2P EV Hub**: A peer-to-peer electric vehicle charging network interface for urban mobility.
- ** Interactive Map**: High-performance mapping with live traffic simulation and route visualization.
- ** Premium UI**: Modern glassmorphism design with responsive dark-mode aesthetics.

---

##  Technical Architecture

### 1. The Core Routing Engine (A*)
The system's "brain" is built on the **A* Search Algorithm**, modified to handle multi-objective optimization.
- **Graph Representation**: Urban networks are modeled as weighted graphs using `NetworkX`.
- **Custom Weight Function**: Instead of optimizing solely for distance, our algorithm optimizes for a composite cost:
  `Cost = (Time_Weight × T) + (Emission_Weight × E)`
- **Dynamic Heuristic**: Factors in real-time traffic density to adjust "effective speed" on graph edges.

### 2. Emission Prediction Model (Physics-Based)
Unlike static lookups, EcoRoute AI calculates emissions using a physics-proxy model:
- **Base Factor**: Uses a standard 0.120kg CO2/km baseline for urban transit.
- **Speed Optimization**: Factors in the "Efficiency U-Curve"—penalizing both high-speed drag and low-speed idling.
- **Traffic Penalty**: Dynamically scales emissions based on congestion levels, accounting for the fuel waste of stop-and-go driving.

### 3. Digital Twin Simulation
The dashboard features an **Intersection Simulation** built using:
- **React Hooks**: Advanced state management for vehicle spawning and collision avoidance.
- **Framer Motion**: High-performance hardware-accelerated animations for fluid vehicle movement.
- **Mass-Load Logic**: An AI-delegate that switches traffic lights based on "Mass Pressure" (prioritizing buses and heavy trucks to minimize cumulative idling emissions).

---

##  Tech Stack
- **Backend**: Python, FastAPI, NetworkX, Pydantic
- **Frontend**: React (Vite), TailwindCSS, Framer Motion, Leaflet.js
- **DevOps**: Git, NPM, Uvicorn

---

##  Getting Started

### Prerequisites
- Python 3.8+
- Node.js (v18+)

### 1. Setup Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
*API: http://localhost:8000 | Docs: /docs*

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
*App: http://localhost:5173*

---

## 📱 License & Acknowledgements
Built as a professional prototype for sustainable urban transformation. 
MIT License.
