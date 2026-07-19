import React, { useState, useEffect } from 'react';
import IntersectionSim from './IntersectionSim';
import { motion, AnimatePresence } from 'framer-motion';
import {
    PresentationChartBarIcon,
    FireIcon,
    BeakerIcon,
    ShieldCheckIcon,
    ArrowTrendingUpIcon,
    DocumentTextIcon
} from '@heroicons/react/24/outline';


const Dashboard = () => {
    const [decisions, setDecisions] = useState([]);
    const [metrics, setMetrics] = useState({
        co2Saved: 95.36,
        fuelSaved: 40.1,
        northSouthPressure: 223,
        eastWestPressure: 41,
        efficiencyPercentage: 98.2
    });

    const handleSimUpdate = React.useCallback((log, simMetrics = null) => {
        if (log) {
            const newLog = {
                id: Date.now(),
                time: new Date().toLocaleTimeString(),
                message: log
            };
            setDecisions(prev => [newLog, ...prev].slice(0, 10));

            // Bonus to saved CO2 on successful intervention
            setMetrics(prev => ({
                ...prev,
                co2Saved: prev.co2Saved + 0.15,
                efficiencyPercentage: Math.min(99.9, prev.efficiencyPercentage + 0.1)
            }));
        }

        if (simMetrics) {
            setMetrics(prev => ({
                ...prev,
                northSouthPressure: simMetrics.nsMass,
                eastWestPressure: simMetrics.ewMass
            }));
        }
    }, []);

    // Background adaptive metrics (CO2 and Fuel constant drift)
    useEffect(() => {
        const interval = setInterval(() => {
            setMetrics(prev => {
                // Efficiency naturally drifts towards peak capacity as AI fine-tunes
                const targetEfficiency = 98.5;
                const efficiencyDiff = (targetEfficiency - prev.efficiencyPercentage) * 0.05;

                return {
                    ...prev,
                    co2Saved: prev.co2Saved + 0.018, // 1.8kg per minute approx
                    fuelSaved: prev.fuelSaved + 0.01,
                    efficiencyPercentage: prev.efficiencyPercentage + efficiencyDiff + (Math.random() - 0.5) * 0.02
                };
            });
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col lg:flex-row h-full gap-6 p-2 lg:p-4 text-dark-text animate-fade-in overflow-y-auto lg:overflow-hidden">

            {/* Left Column: System Metrics */}
            <div className="w-full lg:w-1/4 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
                <div className="flex items-center gap-2 mb-2 p-2">
                    <PresentationChartBarIcon className="w-5 h-5 text-gray-400" />
                    <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">System Metrics</span>
                </div>

                {/* CO2 Metric */}
                <div className="glass-panel p-6 bg-dark-card/40 border-l-4 border-cyan-500">
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">CO2 Prevented</p>
                    <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-4xl font-black text-cyan-400">{metrics.co2Saved.toFixed(2)}</span>
                        <span className="text-sm font-bold text-cyan-400/60">kg</span>
                    </div>
                    <div className="flex items-center gap-1 mt-4 text-[10px] text-emerald-400 font-bold">
                        <ArrowTrendingUpIcon className="w-3 h-3" />
                        <span>↑ 12% vs Standard Control</span>
                    </div>
                </div>

                {/* Fuel Metric */}
                <div className="glass-panel p-6 bg-dark-card/40">
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Estimated Fuel Saved</p>
                    <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-4xl font-black text-white">{metrics.fuelSaved.toFixed(1)}</span>
                        <span className="text-sm font-bold text-gray-500">Litres</span>
                    </div>
                </div>

                {/* Lane Pressure */}
                <div className="mt-6 flex flex-col gap-4">
                    <div className="flex justify-between items-center px-1">
                        <span className="text-xs font-bold text-gray-500 uppercase tracking-tighter">Lane Pressure (Mass)</span>
                        <span className="text-[10px] text-cyan-400 animate-pulse">LIVE</span>
                    </div>

                    <div className="space-y-4">
                        <LaneMetric label="North-South" value={metrics.northSouthPressure} max={300} color="bg-cyan-500" />
                        <LaneMetric label="East-West" value={metrics.eastWestPressure} max={300} color="bg-cyan-500" />
                    </div>
                </div>

                {/* Carbon Offset */}
                <div className="mt-auto pt-6">
                    <div className="glass-panel p-4 bg-emerald-500/5 border border-emerald-500/20 text-center">
                        <h4 className="text-[10px] uppercase font-black text-emerald-500/60 mb-3 tracking-widest">Total Carbon Offset</h4>
                        <div className="flex justify-center items-center gap-3">
                            <div className="p-2 bg-emerald-500/20 rounded-full">
                                <LeafIcon className="w-5 h-5 text-emerald-500" />
                            </div>
                            <span className="text-2xl font-black text-emerald-400 tracking-tighter">
                                {(metrics.co2Saved / 21).toFixed(1)} Trees Saved
                            </span>
                        </div>
                        <p className="text-[9px] text-gray-600 mt-3 italic">*Estimate based on 21kg annual absorption per mature oak.</p>
                    </div>
                </div>
            </div>

            {/* Middle Column: Digital Twin simulation */}
            <div className="flex-1 flex flex-col gap-6 h-full min-h-[500px]">
                <div className="flex-1 glass-panel bg-[#090e1a] border-white/5 relative flex flex-col items-center justify-center p-0 overflow-hidden shadow-2xl">
                    <IntersectionSim onLogicChange={handleSimUpdate} />
                </div>
            </div>

            {/* Right Column: Decision Log & Impact */}
            <div className="w-full lg:w-1/4 flex flex-col gap-6 h-full overflow-hidden">
                {/* Live Decision Log */}
                <div className="flex-1 flex flex-col gap-4 overflow-hidden">
                    <div className="flex items-center gap-2 px-1">
                        <DocumentTextIcon className="w-5 h-5 text-gray-400" />
                        <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">Live Decision Log</span>
                    </div>

                    <div className="flex-1 glass-panel bg-dark-card/20 overflow-y-auto p-4 flex flex-col gap-3 custom-scrollbar">
                        <AnimatePresence>
                            {decisions.length === 0 && (
                                <p className="text-xs text-gray-600 text-center mt-10 italic">Initializing AI stream...</p>
                            )}
                            {decisions.map(log => (
                                <motion.div
                                    key={log.id}
                                    initial={{ x: 20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    className="p-3 bg-white/5 border border-white/5 rounded-lg border-l-2 border-l-cyan-500/50"
                                >
                                    <p className="text-[10px] text-gray-500 font-mono mb-1">{log.time}</p>
                                    <p className="text-[11px] leading-relaxed text-gray-300 font-medium">
                                        {log.message}
                                    </p>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Impact Score */}
                <div className="glass-panel p-6 bg-gradient-to-br from-dark-card to-black border-white/10 mt-auto relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-cyan-500/10 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-colors" />
                    <div className="flex items-start justify-between mb-4 relative z-10">
                        <div>
                            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Impact Score</p>
                            <h3 className="text-2xl font-black text-white mt-1">A+ STATUS</h3>
                        </div>
                        <ShieldCheckIcon className="w-10 h-10 text-cyan-500 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" />
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed mb-6 relative z-10">
                        Optimization efficiency at <span className="text-cyan-400 font-bold">{metrics.efficiencyPercentage}%</span> peak capacity. Real-time green wave synchronization active.
                    </p>

                    {/* Fake Toggle for visuals */}
                    <div className="flex items-center justify-between pt-4 border-t border-white/5 relative z-10">
                        <div className="flex items-center gap-2">
                            <GlobeAltIcon className="w-4 h-4 text-gray-500" />
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">Network Sync</span>
                        </div>
                        <div className="w-8 h-4 bg-emerald-500/20 rounded-full relative border border-emerald-500/30">
                            <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_5px_#10b981]" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const LaneMetric = ({ label, value, max, color }) => (
    <div className="p-1">
        <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-tighter">
            <span>{label}</span>
            <span className="text-white">{value.toFixed(0)} T</span>
        </div>
        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div
                animate={{ width: `${(value / max) * 100}%` }}
                className={`h-full ${color} shadow-[0_0_10px_rgba(34,211,238,0.5)]`}
            />
        </div>
    </div>
);

// Minimal Icon Polyfill if needed
const LeafIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8a13 13 0 0 1-13 13h-4" /><path d="M5 22v-5" /><path d="M2 13c3 0 5 2 5 2l2-2" /></svg>
);

const GlobeAltIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
);

export default Dashboard;
