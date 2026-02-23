"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Info, Map as MapIcon, ChevronRight, Zap, ArrowUpRight, ArrowDownRight, Sun, Wind, Droplet, Flame, Orbit, Leaf } from 'lucide-react';
import EnergyMap from '@/components/EnergyMap';
import StatsCard from '@/components/StatsCard';
import CarbonClock from '@/components/CarbonClock';
import TrendsChart from '@/components/TrendsChart';

const DUMMY_LATEST = {
  date: "2026-02-21",
  total_usage: 245080,
  total_production: 251500,
  net_export: 6420,
  export_countries: ["Nepal", "Bangladesh", "Bhutan"],
  national: {
    solar: 50520,
    wind: 34410,
    hydro: 22250,
    nuclear: 7780,
    thermal: 132000,
    biomass: 4540
  },
  plants: [
    { name: "Bhadla Solar Park", type: "Solar", coords: [27.53, 71.91] as [number, number], district: "Jodhpur", state: "Rajasthan", capacity_mw: 2245, current_prod_mw: 1850 },
    { name: "Pavagada Solar Park", type: "Solar", coords: [14.28, 77.44] as [number, number], district: "Tumkur", state: "Karnataka", capacity_mw: 2050, current_prod_mw: 1640 },
    { name: "Muppandal Wind Farm", type: "Wind", coords: [8.26, 77.54] as [number, number], district: "Kanyakumari", state: "Tamil Nadu", capacity_mw: 1500, current_prod_mw: 980 },
    { name: "Kudankulam Nuclear", type: "Nuclear", coords: [8.17, 77.71] as [number, number], district: "Tirunelveli", state: "Tamil Nadu", capacity_mw: 2000, current_prod_mw: 1960 },
    { name: "Vindhyachal Thermal Station", type: "Thermal", coords: [24.09, 82.67] as [number, number], district: "Singrauli", state: "Madhya Pradesh", capacity_mw: 4760, current_prod_mw: 4100 }
  ],
  insight: "Strategic grid loading detected. Thermal assets are providing baseline stability while Solar absorbs peak demand."
};

const DUMMY_HISTORY = [
  { date: 'Feb 15', solar: 41000, wind: 29000, thermal: 128000 },
  { date: 'Feb 16', solar: 43000, wind: 31000, thermal: 130000 },
  { date: 'Feb 17', solar: 42000, wind: 33000, thermal: 129000 },
  { date: 'Feb 18', solar: 45000, wind: 30000, thermal: 131000 },
  { date: 'Feb 19', solar: 46000, wind: 32000, thermal: 132000 },
  { date: 'Feb 20', solar: 44000, wind: 34000, thermal: 133000 },
  { date: 'Feb 21', solar: 48520, wind: 32410, thermal: 132000 },
];

export default function IGGI_Dashboard() {
  const [selectedType, setSelectedType] = useState('All');
  const [data, setData] = useState(DUMMY_LATEST);
  const [history, setHistory] = useState(DUMMY_HISTORY);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const fetchData = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const res = await fetch(`${API_URL}/latest`);
        const json = await res.json();

        if (json && !json.error) {
          const stats = json.stats || json;
          if (stats.plants) {
            setData(stats);
          }
        }
      } catch (e) {
        console.log("Backend not reachable");
      }
    };

    // Initial fetch
    fetchData();

    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  if (!mounted) return null;

  const national = data?.national || { solar: 0, wind: 0, hydro: 0, nuclear: 0, thermal: 0, biomass: 0 };
  const plants = data?.plants || [];
  const renewableTotal = (national.solar || 0) + (national.wind || 0) + (national.hydro || 0) + (national.biomass || 0);

  return (
    <main className="min-h-screen bg-[#0a0f0d] text-foreground p-4 xl:p-8">
      {/* Header */}
      <header className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-8 border-b border-white/5 pb-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-row items-center gap-4 lg:gap-8">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-5xl lg:text-6xl font-black bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent tracking-tighter uppercase leading-none"
            >
              NEXUS
            </motion.h1>

            <div className="h-10 w-[2px] bg-emerald-500/20 hidden lg:block" />

            <div className="flex flex-col justify-center">
              <h2 className="text-white font-black tracking-[0.2em] text-sm uppercase leading-tight">SAKTHI VEL C</h2>
              <div className="flex items-center gap-3 mt-1">
                <p className="text-emerald-400 text-[9px] font-black uppercase tracking-widest"> III CSE B</p>
                <div className="w-1 h-1 rounded-full bg-slate-700" />
                <p className="text-slate-500 text-[9px] font-mono tracking-[0.2em]">23UCS019</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 underline decoration-emerald-500/20 underline-offset-4">
            <Activity size={12} className="text-emerald-500 animate-pulse" />
            <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em]">Quantum-Grid Monitor v4.0</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 w-full xl:w-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full xl:w-[700px]">
            <div className="glass flex-1 rounded-2xl p-4 border-white/5 bg-gradient-to-br from-slate-900 to-black hover:border-emerald-500/30 transition-all flex justify-between items-center">
              <div>
                <h4 className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Total Production</h4>
                <p className="text-2xl font-black text-white tracking-tighter tabular-nums">{data.total_production?.toLocaleString() || 0} <span className="text-[9px] font-normal text-slate-500 tabular-nums">MW</span></p>
              </div>
              <div className="h-8 w-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <ArrowUpRight size={16} className="text-emerald-500" />
              </div>
            </div>

            <div className="glass flex-1 rounded-2xl p-4 border-white/5 bg-gradient-to-br from-slate-900 to-black hover:border-rose-500/30 transition-all flex justify-between items-center">
              <div>
                <h4 className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Domestic Consumption</h4>
                <p className="text-2xl font-black text-white tracking-tighter tabular-nums">{data.total_usage?.toLocaleString() || 0} <span className="text-[9px] font-normal text-slate-500 tabular-nums">MW</span></p>
              </div>
              <div className="h-8 w-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                <Zap size={16} className="text-rose-500 animate-pulse" />
              </div>
            </div>

            <div className="glass flex-1 rounded-2xl p-4 border-white/5 bg-gradient-to-br from-slate-900 to-black hover:border-blue-500/30 transition-all relative overflow-hidden flex justify-between items-center">
              <div>
                <h4 className="text-slate-500 text-[9px] font-black uppercase tracking-widest mb-1">Net Export</h4>
                <p className="text-2xl font-black text-white tracking-tighter tabular-nums">{data.net_export?.toLocaleString() || 0} <span className="text-[9px] font-normal text-slate-500 tabular-nums">MW</span></p>
              </div>
              <div className="h-8 w-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                <ArrowDownRight size={16} className="text-blue-500" />
              </div>
            </div>
          </div>

          <div className="flex justify-end pr-2">
            <div className="flex gap-2">
              {['All', 'Solar', 'Wind', 'Hydro', 'Thermal', 'Nuclear'].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`text-[9px] font-black uppercase tracking-[0.2em] transition-all hover:text-emerald-400 ${selectedType === type ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-slate-500'}`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Dynamic Energy Stats Layer */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <StatsCard
          onClick={() => setSelectedType(selectedType === 'Solar' ? 'All' : 'Solar')}
          isActive={selectedType === 'All' || selectedType === 'Solar'}
          title="Solar" value={national.solar || 0} unit="MW" color="#fbbf24"
        />
        <StatsCard
          onClick={() => setSelectedType(selectedType === 'Wind' ? 'All' : 'Wind')}
          isActive={selectedType === 'All' || selectedType === 'Wind'}
          title="Wind" value={national.wind || 0} unit="MW" color="#3b82f6"
        />
        <StatsCard
          onClick={() => setSelectedType(selectedType === 'Hydro' ? 'All' : 'Hydro')}
          isActive={selectedType === 'All' || selectedType === 'Hydro'}
          title="Hydro" value={national.hydro || 0} unit="MW" color="#06b6d4"
        />
        <StatsCard
          onClick={() => setSelectedType(selectedType === 'Thermal' ? 'All' : 'Thermal')}
          isActive={selectedType === 'All' || selectedType === 'Thermal'}
          title="Thermal" value={national.thermal || 0} unit="MW" color="#f43f5e"
        />
        <StatsCard
          onClick={() => setSelectedType(selectedType === 'Nuclear' ? 'All' : 'Nuclear')}
          isActive={selectedType === 'All' || selectedType === 'Nuclear'}
          title="Nuclear" value={national.nuclear || 0} unit="MW" color="#a855f7"
        />
        <StatsCard
          onClick={() => setSelectedType(selectedType === 'Biomass' ? 'All' : 'Biomass')}
          isActive={selectedType === 'All' || selectedType === 'Biomass'}
          title="Biomass" value={national.biomass || 0} unit="MW" color="#10b981"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Left Column: Map & AI Analysis */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          <div className="h-[550px] w-full relative group">
            <EnergyMap
              selectedType={selectedType}
              plants={plants}
            />
            <div className="absolute top-4 left-4 z-[1000] glass px-4 py-2 rounded-xl pointer-events-none">
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Active Research Projection</p>
              <p className="text-[8px] text-slate-500 uppercase tracking-tighter">Verified Geo-Coordinates Enabled</p>
            </div>
          </div>

          <motion.div
            whileHover={{ y: -5 }}
            className="glass rounded-3xl p-6 border-emerald-500/20 bg-emerald-500/5 relative overflow-hidden"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-500/20 rounded-xl">
                <Info size={16} className="text-emerald-400" />
              </div>
              <h3 className="font-black uppercase tracking-widest text-[9px] text-emerald-400">Technical Intelligence</h3>
            </div>
            <p className="text-slate-300 text-xs font-bold leading-relaxed border-l-2 border-emerald-500/30 pl-4 py-1">
              {data.insight}
            </p>
          </motion.div>
        </div>

        {/* Right Column: Plant List & Charts */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          {/* Plant Research Sidebar */}
          <div className="h-[400px] glass rounded-3xl border-white/5 overflow-hidden flex flex-col bg-slate-900/10">
            <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center z-10">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <ListIcon size={14} className="text-emerald-500" />
                Infrastructure
              </h3>
              <span className="text-[10px] font-bold text-slate-600 bg-black/40 px-2 py-0.5 rounded-full">{plants.length} Units</span>
            </div>
            <div className="flex-grow overflow-y-auto p-3 space-y-3 custom-scrollbar">
              {plants.filter(p => selectedType === 'All' || p.type === selectedType).map((plant, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-3 rounded-2xl bg-white/5 border border-white/5 hover:border-emerald-500/40 transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <p className="text-[11px] font-black text-slate-100 truncate w-3/4">{plant.name}</p>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 group-hover:shadow-[0_0_8px_#10b981]" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[8px] text-slate-500 uppercase font-black tracking-tighter">Current Output</p>
                      <p className="text-sm font-black text-white">{plant.current_prod_mw} <span className="text-[8px] opacity-40">MW</span></p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] text-slate-500 uppercase font-black tracking-tighter">State</p>
                      <p className="text-[10px] font-bold text-slate-300 truncate">{plant.state}</p>
                    </div>
                  </div>
                  <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500/40"
                      style={{ width: `${(plant.current_prod_mw / plant.capacity_mw) * 100}%` }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <CarbonClock renewableTotalMW={renewableTotal} />

          <div className="glass rounded-3xl p-6 border-white/5 bg-slate-900/10">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Aggregate Grid Analytics</h3>
            <TrendsChart data={history} />
          </div>
        </div>
      </div>
    </main >
  );
}

function ListIcon({ size, className }: { size: number, className: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="8" y1="6" x2="21" y2="6"></line>
      <line x1="8" y1="12" x2="21" y2="12"></line>
      <line x1="8" y1="18" x2="21" y2="18"></line>
      <line x1="3" y1="6" x2="3.01" y2="6"></line>
      <line x1="3" y1="12" x2="3.01" y2="12"></line>
      <line x1="3" y1="18" x2="3.01" y2="18"></line>
    </svg>
  );
}
