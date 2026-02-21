"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';

export default function CarbonClock({ renewableTotalMW }: { renewableTotalMW: number }) {
    const [savings, setSavings] = useState(0);

    // Baseline: 1 MW of Thermal emit ~0.9 tons CO2 per hour (global average for coal/gas mix in India)
    const tonsPerHour = renewableTotalMW * 0.9;
    const tonsPerSecond = tonsPerHour / 3600;

    useEffect(() => {
        const interval = setInterval(() => {
            setSavings(prev => prev + (tonsPerSecond / 10));
        }, 100);
        return () => clearInterval(interval);
    }, [tonsPerSecond]);

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-2xl p-6 border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden"
        >
            <div className="absolute -right-8 -bottom-8 opacity-10">
                <Leaf size={160} className="text-emerald-500" />
            </div>

            <div className="flex flex-col items-center text-center relative z-10">
                <h3 className="text-emerald-500 font-black tracking-widest text-[10px] uppercase mb-2">Live Grid Carbon Offset</h3>
                <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-4xl font-black text-white leading-none tabular-nums">
                        {savings.toFixed(4)}
                    </span>
                    <span className="text-slate-400 font-bold text-xs uppercase tracking-tighter">Tons CO₂ Saved</span>
                </div>
                <div className="bg-emerald-500/10 px-3 py-1 rounded-full mt-2 border border-emerald-500/20">
                    <p className="text-emerald-400 text-[10px] font-black">
                        RESEARCH METRIC: {Math.round(tonsPerHour * 1000).toLocaleString()} kg CO₂ OFFSET / HR
                    </p>
                </div>

                <div className="w-full h-1 bg-slate-800 rounded-full mt-6 overflow-hidden">
                    <motion.div
                        className="h-full bg-emerald-500"
                        animate={{ width: ["0%", "100%"] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    />
                </div>
            </div>
        </motion.div>
    );
}
