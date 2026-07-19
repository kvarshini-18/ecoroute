import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../utils/api';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import LocationSearch from './LocationSearch';
import { MapPinIcon, CursorArrowRaysIcon } from '@heroicons/react/24/solid';
import useGeolocation from '../hooks/useGeolocation';

// Fix Leaflet icon issue
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Sub-component to handle map clicks
const MapClickHandler = ({ activeMode, onLocationSelect }) => {
    useMapEvents({
        click(e) {
            if (activeMode) {
                onLocationSelect(e.latlng);
            }
        },
    });
    return null;
};

// Sub-component to fly to location
const MapRecenter = ({ location }) => {
    const map = useMap();
    useEffect(() => {
        if (location) {
            map.flyTo([location.lat, location.lon], 13);
        }
    }, [location]);
    return null;
};

const UserLocationMarker = ({ location, follow }) => {
    const map = useMap();
    useEffect(() => {
        if (location && follow) {
            map.flyTo([location.lat, location.lon], map.getZoom(), { animate: true });
        }
    }, [location, follow, map]);

    if (!location) return null;

    return (
        <Marker
            position={[location.lat, location.lon]}
            zIndexOffset={1000}
            icon={L.divIcon({
                className: 'custom-div-icon',
                html: `<div class="relative"><div class="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg z-50"></div><div class="absolute -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-blue-500 rounded-full animate-ping opacity-75"></div></div>`,
                iconSize: [0, 0],
                iconAnchor: [0, 0]
            })}
        >
            <Popup className="blue-dot-popup">
                <div className="text-xs font-bold text-blue-500">YOU ARE HERE</div>
            </Popup>
        </Marker>
    );
};

const MapInterface = () => {
    const [optimizationMode, setOptimizationMode] = useState('emission');
    const [routeResult, setRouteResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectionMode, setSelectionMode] = useState(null);
    const [followUser, setFollowUser] = useState(false);

    const { location: userLocation } = useGeolocation();

    const [origin, setOrigin] = useState({ lat: 12.9716, lon: 77.5946, name: 'Bangalore Center' });
    const [dest, setDest] = useState({ lat: 12.9352, lon: 77.6245, name: 'Koramangala' });

    const handleOptimize = async () => {
        setLoading(true);
        try {
            const response = await api.post('/routes/optimize', {
                origin: origin,
                destination: dest,
                vehicle_type: 'bus',
                optimize_for: optimizationMode
            });
            setRouteResult(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-full flex flex-col md:flex-row relative">
            {/* Selection Mode Overlay */}
            {selectionMode && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-eco-600 text-white px-6 py-2 rounded-full shadow-xl animate-bounce font-bold border border-white/20">
                    Click on Map to set {selectionMode === 'origin' ? 'Origin' : 'Destination'}
                </div>
            )}

            {/* Control Panel */}
            <div className="w-full md:w-96 glass-panel m-4 p-6 flex flex-col gap-6 z-10 overflow-y-auto custom-scrollbar">
                <h2 className="text-xl font-bold text-white uppercase tracking-wider">Route Planner</h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1 underline decoration-eco-500/30">Optimization Goal</label>
                        <select
                            value={optimizationMode}
                            onChange={(e) => setOptimizationMode(e.target.value)}
                            className="input-field bg-dark-bg/50 backdrop-blur-sm border-white/5"
                        >
                            <option value="emission">Lowest Emissions (Eco)</option>
                            <option value="time">Fastest Time</option>
                            <option value="balanced">Balanced</option>
                        </select>
                    </div>

                    <div className="space-y-4">
                        <div className="flex gap-2 items-end">
                            <div className="flex-1">
                                <LocationSearch
                                    label="Origin"
                                    value={origin}
                                    onSelect={setOrigin}
                                    placeholder="Search or target map..."
                                />
                            </div>
                            <button
                                onClick={() => setSelectionMode('origin')}
                                title="Pick on Map"
                                className={`p-2.5 rounded-lg border transition-all ${selectionMode === 'origin' ? 'bg-eco-500 border-eco-400 text-white shadow-lg shadow-eco-500/20 scale-110' : 'bg-dark-bg border-white/5 text-gray-400 hover:text-eco-400 hover:border-eco-500/30'}`}
                            >
                                <MapPinIcon className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex gap-2 items-end">
                            <div className="flex-1">
                                <LocationSearch
                                    label="Destination"
                                    value={dest}
                                    onSelect={setDest}
                                    placeholder="Search or target map..."
                                />
                            </div>
                            <button
                                onClick={() => setSelectionMode('dest')}
                                title="Pick on Map"
                                className={`p-2.5 rounded-lg border transition-all ${selectionMode === 'dest' ? 'bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-500/20 scale-110' : 'bg-dark-bg border-white/5 text-gray-400 hover:text-rose-400 hover:border-rose-500/30'}`}
                            >
                                <MapPinIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={handleOptimize}
                        disabled={loading}
                        className={`btn-primary w-full py-3 font-bold uppercase tracking-widest flex justify-center items-center gap-2 group ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] shadow-xl shadow-eco-500/20'}`}
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>FIND ECO ROUTE <span className="text-xl group-hover:translate-x-1 transition-transform">→</span></>
                        )}
                    </button>
                </div>

                {routeResult && (
                    <div className="mt-4 p-4 rounded-xl bg-eco-500/5 border border-eco-500/20 animate-fade-in-up">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-eco-400 uppercase tracking-widest">Analysis Result</span>
                            <span className="text-[10px] bg-red-500/20 text-red-400 px-2 rounded-full border border-red-500/20 font-bold uppercase tracking-tighter shadow-[0_0_10px_rgba(239,68,68,0.3)]">Highly Optimized</span>
                        </div>
                        <div className="flex items-end gap-1">
                            <span className="text-3xl font-black text-white">{routeResult.emission_saved_percent.toFixed(1)}%</span>
                            <span className="text-xs text-eco-400 mb-1.5 font-bold uppercase">Reduction</span>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2 text-[10px]">
                            <div className="px-2 py-1 font-bold text-white bg-eco-600/30 border border-eco-500/30 rounded-lg">{routeResult.total_distance_km.toFixed(1)} KM</div>
                            <div className="px-2 py-1 font-bold text-white bg-eco-600/30 border border-eco-500/30 rounded-lg">{routeResult.total_duration_min.toFixed(0)} MIN</div>
                            <div className="px-2 py-1 font-bold text-white bg-eco-600/30 border border-eco-500/30 rounded-lg">{routeResult.total_emission_kg.toFixed(2)} KG CO2</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Map Area */}
            <div className={`flex-1 m-4 rounded-xl overflow-hidden glass-panel border-0 relative shadow-2xl ${selectionMode ? 'cursor-crosshair ring-2 ring-eco-400/50' : ''}`}>
                <MapContainer center={[origin.lat, origin.lon]} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        className="map-tiles"
                    />

                    <UserLocationMarker location={userLocation} follow={followUser} />

                    <Marker position={[origin.lat, origin.lon]}>
                        <Popup className="custom-popup"><b>Start:</b> {origin.name}</Popup>
                    </Marker>
                    <Marker position={[dest.lat, dest.lon]}>
                        <Popup className="custom-popup"><b>Finish:</b> {dest.name}</Popup>
                    </Marker>

                    {routeResult && (
                        <Polyline
                            positions={[
                                [origin.lat, origin.lon],
                                [12.96, 77.61],
                                [dest.lat, dest.lon]
                            ]}
                            color="#22c55e"
                            weight={6}
                            opacity={0.8}
                        />
                    )}

                    <MapRecenter location={origin} />
                    <MapClickHandler activeMode={selectionMode} onLocationSelect={(latlng) => {
                        const newLoc = { lat: latlng.lat, lon: latlng.lng, name: `Map Pin (${latlng.lat.toFixed(3)}, ${latlng.lng.toFixed(3)})` };
                        if (selectionMode === 'origin') setOrigin(newLoc);
                        else if (selectionMode === 'dest') setDest(newLoc);
                        setSelectionMode(null);
                    }} />
                </MapContainer>

                {/* Follow User Toggle */}
                {userLocation && (
                    <button
                        onClick={() => setFollowUser(!followUser)}
                        className={`absolute bottom-6 right-6 z-[1000] p-3 rounded-full shadow-2xl border transition-all ${followUser ? 'bg-blue-500 border-blue-400 text-white shadow-blue-500/50' : 'bg-dark-bg/80 border-white/10 text-gray-400 hover:text-white hover:bg-dark-bg'}`}
                        title="Follow My Location"
                    >
                        <CursorArrowRaysIcon className={`w-6 h-6 ${followUser ? 'animate-pulse' : ''}`} />
                    </button>
                )}
            </div>
        </div>
    );
};

export default MapInterface;
