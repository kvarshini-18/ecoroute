import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { HomeIcon, BoltIcon, MapIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import Dashboard from './components/Dashboard';
import MapInterface from './components/MapInterface';
import GoogleMapInterface from './components/GoogleMapInterface';
import EVStationHub from './components/EVStationHub';

function App() {
    const [useGoogleMaps, setUseGoogleMaps] = useState(false);

    return (
        <Router>
            <div className="flex h-screen bg-dark-bg text-dark-text overflow-hidden">
                {/* Sidebar */}
                <div className="w-20 md:w-64 glass-panel m-4 flex flex-col justify-between">
                    <div>
                        <div className="p-6 flex items-center justify-center md:justify-start gap-3">
                            <BoltIcon className="w-8 h-8 text-eco-400" />
                            <h1 className="hidden md:block text-xl font-bold bg-gradient-to-r from-eco-400 to-cyan-400 bg-clip-text text-transparent">
                                EcoRoute AI
                            </h1>
                        </div>

                        <nav className="mt-8 space-y-2 px-4">
                            <NavLink to="/" icon={<ChartBarIcon />} label="Dashboard" />
                            <NavLink to="/plan" icon={<MapIcon />} label="Route Planner" />
                            <NavLink to="/ev-hub" icon={<BoltIcon />} label="EV Stations" />
                        </nav>
                    </div>

                    <div className="p-4 space-y-4">
                        <div className="flex items-center justify-between px-2 text-xs text-gray-400">
                            <span className="hidden md:inline">Google Maps</span>
                            <button
                                onClick={() => setUseGoogleMaps(!useGoogleMaps)}
                                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${useGoogleMaps ? 'bg-eco-500' : 'bg-gray-600'}`}
                            >
                                <span className={`${useGoogleMaps ? 'translate-x-5' : 'translate-x-1'} inline-block h-3 w-3 transform rounded-full bg-white transition`} />
                            </button>
                        </div>
                        <div className="hidden md:block text-xs text-gray-400 text-center">
                            &copy; 2024 EcoRoute AI
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 flex flex-col overflow-hidden relative">
                    {/* Header / Top bar could go here */}
                    <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route
                                path="/plan"
                                element={useGoogleMaps ? <GoogleMapInterface /> : <MapInterface />}
                            />
                            <Route path="/ev-hub" element={<EVStationHub />} />
                        </Routes>
                    </div>
                </div>
            </div>
        </Router>
    );
}

const NavLink = ({ to, icon, label }) => (
    <Link to={to} className="flex items-center gap-3 px-4 py-3 text-gray-300 hover:bg-white/5 rounded-xl transition-all hover:text-eco-400 group">
        <div className="w-6 h-6 group-hover:scale-110 transition-transform">{icon}</div>
        <span className="hidden md:block font-medium">{label}</span>
    </Link>
);

export default App;
