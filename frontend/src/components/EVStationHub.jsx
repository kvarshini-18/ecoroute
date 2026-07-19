import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import { BoltIcon, UserPlusIcon, StarIcon, CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/solid';

const EVStationHub = () => {
    const [stations, setStations] = useState([]);
    const [showRegister, setShowRegister] = useState(false);
    const [bookingAlert, setBookingAlert] = useState(null); // { time, arrival, stationName }
    const [newStation, setNewStation] = useState({
        name: '',
        lat: 12.97,
        lon: 77.59,
        price: '',
        connector: 'Type 2'
    });

    const [bookedStation, setBookedStation] = useState(null);

    useEffect(() => {
        fetchStations();
    }, []);

    const fetchStations = async () => {
        try {
            const res = await api.get('/ev-stations/');
            setStations(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await api.post('/ev-stations/register', {
                name: newStation.name,
                location: { lat: parseFloat(newStation.lat), lon: parseFloat(newStation.lon) },
                connector_types: [newStation.connector],
                price_per_kwh: parseFloat(newStation.price),
                is_private_shared: true,
                owner_name: "You (Demo User)"
            });
            setShowRegister(false);
            fetchStations();
        } catch (err) {
            alert('Failed to register station');
        }
    };

    const handleBook = async (station) => {
        try {
            // Silently book in backend
            await api.post(`/ev-stations/${station.id}/book`);

            // Calculate Times
            const now = new Date();
            const arrival = new Date(now.getTime() + 18 * 60000); // 18 mins estimated

            setBookingAlert({
                stationName: station.name,
                time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                arrival: arrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            });

            setBookedStation(station);
            fetchStations();
        } catch (err) {
            alert('Booking Failed. Station might be busy.');
        }
    };

    const startNavigation = (lat, lon) => {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=driving`;
        window.open(url, '_blank');
    };

    return (
        <div className="flex h-full flex-col md:flex-row p-4 gap-4 overflow-hidden relative">

            {/* BOOKING CONFIRMATION MODAL */}
            <AnimatePresence>
                {bookingAlert && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-panel max-w-sm w-full p-8 bg-dark-card border-eco-500/30 text-center shadow-[0_0_50px_rgba(16,185,129,0.2)]"
                        >
                            <div className="w-16 h-16 bg-eco-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircleIcon className="w-10 h-10 text-eco-500" />
                            </div>
                            <h3 className="text-2xl font-black text-white mb-2">Booking Confirmed!</h3>
                            <p className="text-gray-400 text-sm mb-6">Your slot at <span className="text-eco-400 font-bold">{bookingAlert.stationName}</span> is secured.</p>

                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                                    <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-1">Booked At</p>
                                    <p className="text-xl font-bold text-white">{bookingAlert.time}</p>
                                </div>
                                <div className="p-3 bg-eco-500/10 rounded-lg border border-eco-500/20">
                                    <p className="text-[10px] text-eco-500 uppercase font-black tracking-widest mb-1">Est. Arrival</p>
                                    <p className="text-xl font-bold text-eco-400">{bookingAlert.arrival}</p>
                                </div>
                            </div>

                            <button
                                onClick={() => setBookingAlert(null)}
                                className="w-full bg-eco-500 hover:bg-eco-600 text-white font-black py-4 rounded-xl transition-all shadow-lg shadow-eco-500/20 active:scale-95 uppercase tracking-widest"
                            >
                                Get Started
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Sidebar List */}
            <div className="w-full md:w-1/3 space-y-4 overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-center glass-panel p-4">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <BoltIcon className="w-6 h-6 text-yellow-400" /> EV Network
                    </h2>
                    <button
                        onClick={() => setShowRegister(!showRegister)}
                        className="btn-primary text-sm flex items-center gap-1"
                    >
                        <UserPlusIcon className="w-4 h-4" /> Host Charger
                    </button>
                </div>

                {bookedStation && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        className="glass-panel p-4 bg-eco-500/10 border-eco-500 border-2"
                    >
                        <p className="text-xs font-bold text-eco-400 uppercase tracking-widest mb-1">Active Booking</p>
                        <h3 className="text-lg font-bold text-white">{bookedStation.name}</h3>
                        <button
                            onClick={() => startNavigation(bookedStation.location.lat, bookedStation.location.lon)}
                            className="mt-3 w-full bg-eco-500 hover:bg-eco-600 text-white py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-transform active:scale-95"
                        >
                            <MapIcon className="w-5 h-5" /> START NAVIGATION
                        </button>
                    </motion.div>
                )}

                {showRegister && (
                    <div className="glass-panel p-4 animate-fade-in-down border-l-4 border-eco-500">
                        <h3 className="text-lg font-semibold mb-3 text-white">Register Your Charger</h3>
                        <form onSubmit={handleRegister} className="space-y-3">
                            <input
                                placeholder="Station Name"
                                className="input-field"
                                value={newStation.name}
                                onChange={e => setNewStation({ ...newStation, name: e.target.value })}
                                required
                            />
                            {/* ... lat/lon inputs omitted for brevity but preserved in full logic ... */}
                            <div className="grid grid-cols-2 gap-2">
                                <input placeholder="Lat" type="number" step="0.0001" className="input-field" value={newStation.lat} onChange={e => setNewStation({ ...newStation, lat: e.target.value })} required />
                                <input placeholder="Lon" type="number" step="0.0001" className="input-field" value={newStation.lon} onChange={e => setNewStation({ ...newStation, lon: e.target.value })} required />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <input placeholder="Price / kWh (₹)" type="number" className="input-field" value={newStation.price} onChange={e => setNewStation({ ...newStation, price: e.target.value })} required />
                                <select className="input-field" value={newStation.connector} onChange={e => setNewStation({ ...newStation, connector: e.target.value })}>
                                    <option>Type 2</option><option>CCS2</option><option>CHAdeMO</option>
                                </select>
                            </div>
                            <button type="submit" className="btn-primary w-full text-white">Register & Earn</button>
                        </form>
                    </div>
                )}

                <div className="space-y-3">
                    {stations.map(station => (
                        <div key={station.id} className="glass-panel p-4 hover:border-eco-500 transition-colors group">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-bold text-white group-hover:text-eco-400 transition-colors">{station.name}</h4>
                                    <div className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                        {station.is_private_shared ? (
                                            <span className="bg-purple-500/20 text-purple-300 px-2 rounded-full">P2P Host</span>
                                        ) : (
                                            <span className="bg-blue-500/20 text-blue-300 px-2 rounded-full">Public Hub</span>
                                        )}
                                        <span className="flex items-center text-yellow-400"><StarIcon className="w-3 h-3" /> {station.rating || "New"}</span>
                                    </div>
                                    <p className="text-sm text-gray-300 mt-2">
                                        {station.connector_types.join(', ')} • <span className="text-green-400">₹{station.price_per_kwh}/kWh</span>
                                    </p>
                                </div>
                                <div className="text-right">
                                    <button
                                        onClick={() => handleBook(station)}
                                        disabled={!station.available}
                                        className={`px-3 py-1 rounded text-sm font-semibold transition-all ${station.available ? 'bg-eco-500 text-white hover:bg-eco-600 shadow-lg shadow-eco-500/20' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
                                    >
                                        {station.available ? 'Book' : 'Busy'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Map */}
            <div className="flex-1 rounded-xl overflow-hidden glass-panel border-0 relative">
                <MapContainer center={[12.9716, 77.5946]} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {stations.map(station => (
                        <Marker key={station.id} position={[station.location.lat, station.location.lon]}>
                            <Popup>
                                <div className="font-bold p-1">{station.name}</div>
                                <div className="text-xs px-1 mb-2 text-gray-400">₹ {station.price_per_kwh}/kWh</div>
                                <button
                                    onClick={() => startNavigation(station.location.lat, station.location.lon)}
                                    className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1.5 rounded flex items-center justify-center gap-1"
                                >
                                    <MapIcon className="w-3 h-3" /> Start View
                                </button>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>

                {bookedStation && (
                    <div className="absolute bottom-6 left-6 z-[1000] glass-panel p-4 flex items-center gap-4 bg-dark-bg/90 border-eco-500 animate-fade-in-up">
                        <div className="w-10 h-10 bg-eco-500/20 rounded-full flex items-center justify-center">
                            <BoltIcon className="w-6 h-6 text-eco-400" />
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Enroute to</p>
                            <h4 className="text-sm font-bold text-white">{bookedStation.name}</h4>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const MapIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7l5-2.5 5.553 2.776a1 1 0 01.447.894v10.764a1 1 0 01-1.447.894L14 17l-5 3z" /></svg>
);

export default EVStationHub;
