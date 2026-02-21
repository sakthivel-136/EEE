"use client";

import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function TrendsChart({ data }: { data: any[] }) {
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorRenewable" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorThermal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                    <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 10 }}
                        dy={10}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 10 }}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }}
                        itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="thermal"
                        stroke="#f43f5e"
                        fillOpacity={1}
                        fill="url(#colorThermal)"
                        name="Thermal"
                    />
                    <Area
                        type="monotone"
                        dataKey="solar"
                        stroke="#fbbf24"
                        fillOpacity={0.5}
                        fill="url(#colorRenewable)"
                        name="Solar"
                    />
                    <Area
                        type="monotone"
                        dataKey="wind"
                        stroke="#3b82f6"
                        fillOpacity={0.5}
                        fill="transparent"
                        name="Wind"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
