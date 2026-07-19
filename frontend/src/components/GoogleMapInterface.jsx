import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker, Polyline } from '@react-google-maps/api';
import api from '../utils/api';
import LocationSearch from './LocationSearch';
import { MapPinIcon, CursorArrowRaysIcon } from '@heroicons/react/24/solid';
import useGeolocation from '../hooks/useGeolocation';

const containerStyle = {
    width: '100%',
    height: '100%'
};

// Replace with your actual key or use env var
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

const GoogleMapInterface = () => {
    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: GOOGLE_MAPS_API_KEY
    });

    const [map, setMap] = useState(null);
    const [optimizationMode, setOptimizationMode] = useState('emission');
    const [routeResult, setRouteResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectionMode, setSelectionMode] = useState(null);
    const [followUser, setFollowUser] = useState(false);

    const { location: userLocation } = useGeolocation();

    const [origin, setOrigin] = useState({ lat: 12.9716, lon: 77.5946, name: 'Bangalore Center' });
    const [dest, setDest] = useState({ lat: 12.9352, lon: 77.6245, name: 'Koramangala' });

    useEffect(() => {
        if (map && userLocation && followUser) {
            map.panTo({ lat: userLocation.lat, lng: userLocation.lon });
        }
    }, [userLocation, followUser, map]);

    const onLoad = useCallback(function callback(map) {
        setMap(map);
    }, [])

    const onUnmount = useCallback(function callback(map) {
        setMap(null);
    }, [])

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

    const handleMapClick = (e) => {
        if (!selectionMode) return;

        const lat = e.latLng.lat();
        const lng = e.latLng.lng();
        const newLoc = { lat, lon: lng, name: `Map Pin (${lat.toFixed(3)}, ${lng.toFixed(3)})` };

        if (selectionMode === 'origin') {
            setOrigin(newLoc);
        } else if (selectionMode === 'dest') {
            setDest(newLoc);
        }
        setSelectionMode(null);
    };

    if (!isLoaded) return <div className="text-white p-10">Loading Google Maps... (Ensure API Key is valid)</div>;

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
                <h2 className="text-xl font-bold text-white flex justify-between">
                    <span>Route Planner</span>
                    <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">Google Maps</span>
                </h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Optimization Goal</label>
                        <select
                            value={optimizationMode}
                            onChange={(e) => setOptimizationMode(e.target.value)}
                            className="input-field bg-dark-bg/50 backdrop-blur-sm shadow-inner"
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
                                    placeholder="Search or Click Map ->"
                                />
                            </div>
                            <button
                                onClick={() => setSelectionMode('origin')}
                                className={`p-2.5 rounded-lg border transition-all ${selectionMode === 'origin' ? 'bg-eco-500 border-eco-400 text-white shadow-lg' : 'bg-dark-bg border-white/10 text-gray-400 hover:text-white'}`}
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
                                    placeholder="Search or Click Map ->"
                                />
                            </div>
                            <button
                                onClick={() => setSelectionMode('dest')}
                                className={`p-2.5 rounded-lg border transition-all ${selectionMode === 'dest' ? 'bg-rose-500 border-rose-400 text-white shadow-lg' : 'bg-dark-bg border-white/10 text-gray-400 hover:text-white'}`}
                            >
                                <MapPinIcon className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={handleOptimize}
                        disabled={loading}
                        className={`btn-primary w-full py-3 font-bold flex justify-center items-center gap-2 group ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.01]'}`}
                    >
                        {loading ? 'Optimizing...' : 'Find Eco Route'}
                    </button>
                </div>

                {routeResult && (
                    <div className="mt-4 p-4 bg-eco-500/5 border border-eco-500/20 rounded-xl animate-fade-in-up">
                        <p className="text-[10px] text-eco-400 font-black uppercase mb-2">Eco Performance</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-black text-white">{routeResult.emission_saved_percent.toFixed(1)}%</span>
                            <span className="text-xs text-eco-400 uppercase">Saved</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Map Area */}
            <div className={`flex-1 m-4 rounded-xl overflow-hidden glass-panel border-0 relative ${selectionMode ? 'cursor-crosshair ring-2 ring-eco-400' : ''}`}>
                <GoogleMap
                    mapContainerStyle={containerStyle}
                    center={{ lat: origin.lat, lng: origin.lon }}
                    zoom={13}
                    onLoad={onLoad}
                    onUnmount={onUnmount}
                    onClick={handleMapClick}
                    options={{
                        styles: [
                            { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                            { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
                            { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
                            {
                                featureType: "water",
                                elementType: "geometry",
                                stylers: [{ color: "#17263c" }],
                            },
                            {
                                featureType: "road",
                                elementType: "geometry",
                                stylers: [{ color: "#38414e" }],
                            }
                        ]
                    }}
                >
                    {userLocation && (
                        <Marker
                            position={{ lat: userLocation.lat, lng: userLocation.lon }}
                            icon={{
                                path: window.google?.maps?.SymbolPath?.CIRCLE || 0,
                                fillColor: '#3b82f6',
                                fillOpacity: 1,
                                strokeColor: 'white',
                                strokeWeight: 2,
                                scale: 8
                            }}
                        />
                    )}

                    <Marker position={{ lat: origin.lat, lng: origin.lon }} label="A" />
                    <Marker position={{ lat: dest.lat, lng: dest.lon }} label="B" />

                    {routeResult && (
                        <Polyline
                            path={[
                                { lat: origin.lat, lng: origin.lon },
                                { lat: 12.96, lng: 77.61 },
                                { lat: dest.lat, lng: dest.lon }
                            ]}
                            options={{
                                strokeColor: "#22c55e",
                                strokeOpacity: 0.8,
                                strokeWeight: 5,
                            }}
                        />
                    )}
                </GoogleMap>

                {/* Follow User Toggle */}
                {userLocation && (
                    <button
                        onClick={() => setFollowUser(!followUser)}
                        className={`absolute bottom-6 right-6 z-[1000] p-3 rounded-full shadow-2xl border transition-all ${followUser ? 'bg-blue-500 border-blue-400 text-white' : 'bg-dark-bg/80 border-white/10 text-gray-400'}`}
                        title="Follow My Location"
                    >
                        <CursorArrowRaysIcon className={`w-6 h-6 ${followUser ? 'animate-pulse' : ''}`} />
                    </button>
                )}
            </div>
        </div>
    );
}

export default GoogleMapInterface;
