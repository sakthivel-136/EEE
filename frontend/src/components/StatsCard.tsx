"use client";

import { motion } from 'framer-motion';

interface StatsCardProps {
    title: string;
    value: number;
    unit: string;
    color: string;
    isActive?: boolean;
    onClick?: () => void;
}

const AnimatedIcon = ({ type, color }: { type: string, color: string }) => {
    switch (type) {
        case 'Solar':
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <motion.circle cx="12" cy="12" r="4" animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} stroke={color} />
                    <motion.path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke={color} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 3 }} />
                </svg>
            );
        case 'Wind':
            return (
                <motion.svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
                    <path d="M12 12c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4" />
                    <path d="M12 12c0 2.2-1.8 4-4 4s-4-1.8-4-4 1.8-4 4-4" />
                    <path d="M12 12c2.2 0 4 1.8 4 4s-1.8 4-4 4-4-1.8-4-4" />
                    <circle cx="12" cy="12" r="2" fill={color} />
                </motion.svg>
            );
        case 'Hydro':
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <motion.path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" animate={{ y: [0, -2, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} />
                </svg>
            );
        case 'Thermal':
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <motion.path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" animate={{ scaleY: [1, 1.1, 1], originY: 1 }} transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }} />
                </svg>
            );
        case 'Nuclear':
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <circle cx="12" cy="12" r="3" fill={color} />
                    <motion.ellipse cx="12" cy="12" rx="10" ry="4" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 4, ease: "linear" }} style={{ transformOrigin: 'center' }} />
                    <motion.ellipse cx="12" cy="12" rx="10" ry="4" animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 4, ease: "linear" }} style={{ transformOrigin: 'center' }} transform="rotate(60 12 12)" />
                </svg>
            );
        case 'Biomass':
            return (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
                    <motion.path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" animate={{ rotate: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 2 }} style={{ transformOrigin: 'bottom' }} />
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
            );
        default:
            return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><circle cx="12" cy="12" r="10" /></svg>;
    }
};

export default function StatsCard({ title, value, unit, color, isActive = true, onClick }: StatsCardProps) {
    return (
        <motion.div
            onClick={onClick}
            whileHover={{ y: -5, scale: 1.02 }}
            className={`glass p-5 rounded-3xl border-white/5 relative overflow-hidden group transition-all duration-300 ${onClick ? 'cursor-pointer' : ''} ${isActive ? 'bg-slate-900/40 opacity-100' : 'bg-slate-900/10 opacity-40 grayscale hover:opacity-70 hover:grayscale-0'}`}
        >
            <div
                className="absolute top-0 left-0 w-full h-1 opacity-50 transition-all duration-500 group-hover:h-full group-hover:opacity-5"
                style={{ backgroundColor: color }}
            />

            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`p-2.5 rounded-2xl bg-white/5 border border-white/5 transition-colors ${isActive ? 'text-white' : 'text-slate-500'}`} style={{ color: isActive ? color : undefined }}>
                    <AnimatedIcon type={title} color={isActive ? color : '#64748b'} />
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-300 transition-colors">{title}</p>
                </div>
            </div>

            <div className="relative z-10">
                <div className="flex items-baseline gap-1">
                    <motion.h2
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={value}
                        className="text-2xl font-black text-white tracking-tighter tabular-nums drop-shadow-lg"
                    >
                        {value?.toLocaleString() || 0}
                    </motion.h2>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{unit}</span>
                </div>

                <div className="w-full h-1 bg-white/5 rounded-full mt-4 overflow-hidden shadow-inner">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "70%" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}
                    />
                </div>
            </div>
        </motion.div>
    );
}
