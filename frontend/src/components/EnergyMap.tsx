"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';

const MapContainer = dynamic(
    () => import('react-leaflet').then((mod) => mod.MapContainer),
    { ssr: false }
);
const TileLayer = dynamic(
    () => import('react-leaflet').then((mod) => mod.TileLayer),
    { ssr: false }
);
const GeoJSON = dynamic(
    () => import('react-leaflet').then((mod) => mod.GeoJSON),
    { ssr: false }
);
const Popup = dynamic(
    () => import('react-leaflet').then((mod) => mod.Popup),
    { ssr: false }
);
const Marker = dynamic(
    () => import('react-leaflet').then((mod) => mod.Marker),
    { ssr: false }
);

interface Plant {
    name: string;
    type: string;
    coords: [number, number];
    district: string;
    state: string;
    capacity_mw: number;
    current_prod_mw: number;
}

interface EnergyMapProps {
    selectedType: string;
    plants: Plant[];
}

export default function EnergyMap({ selectedType, plants }: EnergyMapProps) {
    const [geoData, setGeoData] = useState(null);
    const [mounted, setMounted] = useState(false);
    const [L, setL] = useState<any>(null);

    useEffect(() => {
        setMounted(true);
        import('leaflet').then((leaflet) => {
            setL(leaflet);
        });
        fetch('https://raw.githubusercontent.com/HindustanTimesLabs/shapefiles/master/india/state_ut/india_state.json')
            .then(res => res.json())
            .then(data => setGeoData(data));
    }, []);

    if (!mounted || !geoData || !L) return <div className="h-full w-full bg-card animate-pulse flex items-center justify-center text-primary italic">Initializing Research-Grade Grid Map...</div>;

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'Solar': return '#fbbf24';
            case 'Wind': return '#3b82f6';
            case 'Hydro': return '#06b6d4';
            case 'Nuclear': return '#a855f7';
            case 'Thermal': return '#f43f5e';
            case 'Biomass': return '#10b981';
            default: return '#64748b';
        }
    };

    const style = (feature: any) => {
        return {
            fillColor: '#0f172a',
            weight: 1,
            opacity: 1,
            color: '#334155',
            fillOpacity: 0.5,
        };
    };

    const getIcon = (type: string) => {
        return L.divIcon({
            className: 'custom-div-icon',
            html: `<div style="background-color: ${getTypeColor(type)}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px ${getTypeColor(type)};"></div>`,
            iconSize: [12, 12],
            iconAnchor: [6, 6]
        });
    };

    const filteredPlants = !plants ? [] : (selectedType === 'All'
        ? plants
        : plants.filter(p => p.type === selectedType));

    return (
        <div className="h-full w-full rounded-2xl overflow-hidden glass border border-white/10 relative">
            <MapContainer
                center={[22.5937, 78.9629]}
                zoom={5}
                style={{ height: '100%', width: '100%', background: '#0a0f0d' }}
                zoomControl={true}
                attributionControl={false}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />
                <GeoJSON
                    data={geoData}
                    style={style}
                />
                {filteredPlants.map((plant, idx) => (
                    <Marker
                        key={`${plant.name}-${idx}`}
                        position={plant.coords}
                        icon={getIcon(plant.type)}
                    >
                        <Popup>
                            <div className="p-2 min-w-[200px]">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-slate-900 text-sm m-0 leading-tight">{plant.name}</h4>
                                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded ml-2 whitespace-nowrap" style={{ backgroundColor: `${getTypeColor(plant.type)}20`, color: getTypeColor(plant.type) }}>
                                        {plant.type}
                                    </span>
                                </div>
                                <div className="space-y-1 text-xs text-slate-600">
                                    <p><span className="font-medium text-slate-400">Location:</span> {plant.district}, {plant.state}</p>
                                    <div className="flex justify-between pt-2 mt-2 border-t border-slate-100">
                                        <div>
                                            <p className="font-bold text-slate-800 m-0">{plant.capacity_mw} MW</p>
                                            <p className="text-[10px] text-slate-400 m-0">Capacity</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-emerald-600 m-0">{plant.current_prod_mw} MW</p>
                                            <p className="text-[10px] text-slate-400 m-0">Output</p>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                                        <div
                                            className="h-full transition-all duration-500"
                                            style={{
                                                width: `${(plant.current_prod_mw / plant.capacity_mw) * 100}%`,
                                                backgroundColor: getTypeColor(plant.type)
                                            }}
                                        />
                                    </div>
                                    <p className="text-[9px] text-center text-slate-400 mt-1">Utilization: {Math.round((plant.current_prod_mw / plant.capacity_mw) * 100)}%</p>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
