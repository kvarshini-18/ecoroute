import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const VEHICLE_TYPES = {
    SEDAN: { label: 'Sedan', icon: '🚗', color: 'bg-slate-400', mass: 1 },
    BUS: { label: 'Bus', icon: '🚌', color: 'bg-cyan-500', mass: 8, isHeavy: true },
    TRUCK: { label: 'Truck', icon: '🚚', color: 'bg-indigo-500', mass: 6, isHeavy: true }
};

const IntersectionSim = ({ onLogicChange }) => {
    const [vehicles, setVehicles] = useState([]);
    const [trafficLights, setTrafficLights] = useState({
        northSouth: 'green',
        eastWest: 'red'
    });
    const [massPriority, setMassPriority] = useState(false);
    const vehicleIdRef = useRef(0);
    const lastPrioritizedId = useRef(null);

    // Initial traffic light cycle (Fallback if no pressure imbalance)
    useEffect(() => {
        const cycle = setInterval(() => {
            if (!massPriority) {
                setTrafficLights(prev => ({
                    northSouth: prev.northSouth === 'green' ? 'red' : 'green',
                    eastWest: prev.eastWest === 'green' ? 'red' : 'green'
                }));
            }
        }, 8000); // Longer cycle, AI usually takes over
        return () => clearInterval(cycle);
    }, [massPriority]);

    // AI DECISION ENGINE: Priority, Mass Pressure & Congestion Logic
    useEffect(() => {
        const nsVehicles = vehicles.filter(v => (v.lane === 'north' || v.lane === 'south') && v.progress < 50);
        const ewVehicles = vehicles.filter(v => (v.lane === 'east' || v.lane === 'west') && v.progress < 50);

        const nsMass = nsVehicles.reduce((sum, v) => sum + v.type.mass, 0);
        const ewMass = ewVehicles.reduce((sum, v) => sum + v.type.mass, 0);

        const nsCount = nsVehicles.length;
        const ewCount = ewVehicles.length;

        // 1. Heavy Vehicle Priority (Highest Priority)
        const heavyVehicles = vehicles.filter(v => v.type.isHeavy && v.progress > 5 && v.progress < 42);

        if (heavyVehicles.length > 0) {
            const firstHeavy = heavyVehicles[0];
            const prioritizedLane = firstHeavy.lane;

            if (lastPrioritizedId.current !== firstHeavy.id) {
                lastPrioritizedId.current = firstHeavy.id;
                setMassPriority(true);

                setTrafficLights(prev => {
                    const isPS_NS = prioritizedLane === 'north' || prioritizedLane === 'south';
                    if ((isPS_NS && prev.northSouth === 'green') || (!isPS_NS && prev.eastWest === 'green')) return prev;
                    return { northSouth: isPS_NS ? 'green' : 'red', eastWest: isPS_NS ? 'red' : 'green' };
                });

                onLogicChange(`AI INTERVENTION: Massive ${firstHeavy.type.label} detected. clearing path IMMEDIATELY.`);
            }
        }
        // 2. Congestion Logic: If 3+ cars are waiting (Instant Trigger)
        else if (nsCount >= 3 || ewCount >= 3) {
            const prioritizeNS = nsCount >= ewCount;

            setTrafficLights(prev => {
                const currentNSGreen = prev.northSouth === 'green';
                if ((prioritizeNS && currentNSGreen) || (!prioritizeNS && !currentNSGreen)) return prev;

                onLogicChange(`AI INTERVENTION: Congestion detected (${prioritizeNS ? 'NS' : 'EW'} lane ${prioritizeNS ? nsCount : ewCount} vehicles). Switching to GREEN instantly.`);
                return {
                    northSouth: prioritizeNS ? 'green' : 'red',
                    eastWest: prioritizeNS ? 'red' : 'green'
                };
            });
        }
        // 3. Mass Pressure Logic: Threshold fallback
        else if (Math.abs(nsMass - ewMass) >= 8) {
            const prioritizedNS = nsMass > ewMass;

            setTrafficLights(prev => {
                if ((prioritizedNS && prev.northSouth === 'green') || (!prioritizedNS && prev.eastWest === 'green')) return prev;
                onLogicChange(`AI INTERVENTION: Load imbalance detected. Optimizing lane flow.`);
                return {
                    northSouth: prioritizedNS ? 'green' : 'red',
                    eastWest: prioritizedNS ? 'red' : 'green'
                };
            });
        }
        else if (massPriority) {
            const heavyInIntersection = vehicles.find(v => v.type.isHeavy && v.progress >= 42 && v.progress < 60);
            if (!heavyInIntersection) {
                const timer = setTimeout(() => setMassPriority(false), 800);
                return () => clearTimeout(timer);
            }
        }
    }, [vehicles, onLogicChange, massPriority]);

    // Spawn vehicles
    useEffect(() => {
        const spawn = setInterval(() => {
            const lane = ['north', 'south', 'east', 'west'][Math.floor(Math.random() * 4)];
            // Slightly higher chance for heavy vehicles to demonstrate the logic
            const typeKey = Math.random() > 0.7 ? (Math.random() > 0.5 ? 'BUS' : 'TRUCK') : 'SEDAN';

            const newVehicle = {
                id: vehicleIdRef.current++,
                lane,
                type: VEHICLE_TYPES[typeKey],
                progress: 0,
                status: 'moving'
            };

            setVehicles(prev => [...prev.slice(-12), newVehicle]);
        }, 1300);
        return () => clearInterval(spawn);
    }, []);

    // Animation Loop
    useEffect(() => {
        const move = setInterval(() => {
            setVehicles(prev => {
                const updated = prev.map(v => {
                    const isNS = v.lane === 'north' || v.lane === 'south';
                    const light = isNS ? trafficLights.northSouth : trafficLights.eastWest;

                    // 1. CLEARANCE LOGIC: If a vehicle is already inside the intersection, it MUST NOT STOP.
                    // Intersection "Box" is roughly 40% to 60%
                    const isInsideBox = v.progress > 40 && v.progress < 60;
                    if (isInsideBox) return { ...v, progress: v.progress + 1.2, status: 'moving' }; // Faster exit

                    // 2. SAFETY CHECK: Check for any perpendicular vehicle currently in the "Box"
                    const perpendicularInBox = prev.some(other => {
                        const otherIsNS = other.lane === 'north' || other.lane === 'south';
                        return (otherIsNS !== isNS) && (other.progress > 38 && other.progress < 62);
                    });

                    // 3. STOP LINE LOGIC: Before the intersection
                    const isAtLine = v.progress >= 36 && v.progress <= 40;

                    // 4. COLLISION AVOIDANCE: Check for any vehicle ahead in the same lane
                    const ahead = prev.find(other =>
                        other.lane === v.lane &&
                        other.id !== v.id &&
                        other.progress > v.progress &&
                        other.progress < v.progress + (other.type.isHeavy ? 18 : 14)
                    );

                    // Decision: Stop if (at red light) OR (congestion ahead) OR (safety: box not clear)
                    const shouldStop = (isAtLine && light === 'red') ||
                        ahead ||
                        (isAtLine && perpendicularInBox && light === 'green'); // Don't enter if someone is still clearing

                    if (shouldStop) return { ...v, status: 'stopped' };

                    // Smooth movement
                    const speed = v.type.isHeavy ? 0.7 : 0.9;
                    return { ...v, progress: v.progress + speed, status: 'moving' };
                }).filter(v => v.progress < 110);

                // Update Adaptive Metrics
                if (Date.now() % 500 < 60) {
                    const nsVehicles = updated.filter(v => (v.lane === 'north' || v.lane === 'south') && v.progress < 100);
                    const ewVehicles = updated.filter(v => (v.lane === 'east' || v.lane === 'west') && v.progress < 100);
                    const nsMass = nsVehicles.reduce((sum, v) => sum + v.type.mass, 0);
                    const ewMass = ewVehicles.reduce((sum, v) => sum + v.type.mass, 0);
                    onLogicChange(null, { nsMass: nsMass * 15 + 10, ewMass: ewMass * 15 + 10 });
                }

                return updated;
            });
        }, 50);
        return () => clearInterval(move);
    }, [trafficLights, onLogicChange]);

    return (
        <div className="relative w-full h-full bg-[#0a0f1d] overflow-hidden flex items-center justify-center">
            {/* AI DECISION OVERLAY */}
            <div className="absolute top-6 left-6 z-30 pointer-events-none">
                <AnimatePresence>
                    {massPriority && (
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            className="bg-cyan-500/10 border border-cyan-500/40 px-4 py-2 rounded-lg backdrop-blur-md flex items-center gap-3"
                        >
                            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
                            <span className="text-[10px] font-black text-white tracking-[0.2em] uppercase">Priority Sync Active</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ROAD SYSTEM */}
            <div className="absolute w-32 h-full bg-[#161d2f] shadow-inner" /> {/* NS ROAD */}
            <div className="absolute h-32 w-full bg-[#161d2f] shadow-inner" /> {/* EW ROAD */}

            {/* ROAD MARKINGS */}
            <div className="absolute w-0.5 h-full border-l border-dashed border-gray-600/30 left-1/2 -translate-x-1/2" />
            <div className="absolute h-0.5 w-full border-t border-dashed border-gray-600/30 top-1/2 -translate-y-1/2" />

            {/* CROSSWALKS */}
            <Crosswalk pos="top" />
            <Crosswalk pos="bottom" />
            <Crosswalk pos="left" />
            <Crosswalk pos="right" />

            {/* TRAFFIC LIGHTS */}
            <div className="absolute top-1/2 left-1/2 -translate-x-[90px] -translate-y-[90px]">
                <Light status={trafficLights.northSouth} label="NS" />
            </div>
            <div className="absolute top-1/2 left-1/2 translate-x-[65px] translate-y-[65px]">
                <Light status={trafficLights.northSouth} label="NS" />
            </div>
            <div className="absolute top-1/2 left-1/2 translate-x-[65px] -translate-y-[90px]">
                <Light status={trafficLights.eastWest} label="EW" />
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-[90px] translate-y-[65px]">
                <Light status={trafficLights.eastWest} label="EW" />
            </div>

            {/* VEHICLES */}
            <div className="absolute h-full w-full pointer-events-none">
                {vehicles.map(vehicle => (
                    <Vehicle key={vehicle.id} {...vehicle} />
                ))}
            </div>
        </div>
    );
};

const Crosswalk = ({ pos }) => {
    const styles = {
        top: "top-[32%] w-32 h-6 flex flex-col justify-between items-center opacity-10",
        bottom: "bottom-[32%] w-32 h-6 flex flex-col justify-between items-center opacity-10",
        left: "left-[32%] h-32 w-6 flex flex-row justify-between items-center opacity-10",
        right: "right-[32%] h-32 w-6 flex flex-row justify-between items-center opacity-10"
    };
    return (
        <div className={`absolute ${styles[pos]} pointer-events-none`}>
            {Array(5).fill(0).map((_, i) => (
                <div key={i} className={`${pos === 'top' || pos === 'bottom' ? 'h-0.5 w-full bg-white' : 'w-0.5 h-full bg-white'}`} />
            ))}
        </div>
    );
};

const Light = ({ status, label }) => (
    <div className="flex flex-col items-center gap-1">
        <div className={`w-6 h-6 rounded-full border-2 border-[#0a0f1d] shadow-2xl transition-all duration-500 ${status === 'green' ? 'bg-emerald-400 shadow-emerald-400/40' : 'bg-rose-500 shadow-rose-500/40'}`} />
        <span className="text-[8px] font-bold text-gray-500">{label}</span>
    </div>
);

const Vehicle = ({ lane, progress, type, status }) => {
    let style = {};
    const size = type.isHeavy ? "w-14 h-6" : "w-10 h-5";

    // Position based on lane and progress
    if (lane === 'north') {
        style = { top: `${progress}%`, left: '54%', transform: 'translateX(-50%) rotate(90deg)' };
    } else if (lane === 'south') {
        style = { bottom: `${progress}%`, left: '46%', transform: 'translateX(-50%) rotate(-90deg)' };
    } else if (lane === 'east') {
        style = { left: `${progress}%`, top: '46%', transform: 'translateY(-50%)' };
    } else if (lane === 'west') {
        style = { right: `${progress}%`, top: '54%', transform: 'translateY(-50%) rotate(180deg)' };
    }

    return (
        <div
            style={style}
            className={`absolute z-20 rounded shadow-xl flex items-center justify-center transition-all duration-100 ease-linear ${type.color} ${size}`}
        >
            <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
                {/* Windshield */}
                <div className="absolute right-1 w-2 h-full bg-white/20" />
                {/* Tail lights */}
                <div className="absolute left-0 w-1 h-full bg-red-600/50" />
                <span className="text-[8px] font-black text-black/60 relative z-10">{type.isHeavy ? "MASSIVE" : ""}</span>
            </div>
        </div>
    );
};

export default IntersectionSim;
