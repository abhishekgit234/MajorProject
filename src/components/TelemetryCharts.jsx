import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { Thermometer, Zap, Activity } from 'lucide-react';

export default function TelemetryCharts({ historyData = [] }) {
  const [activeTab, setActiveTab] = useState('environment'); // 'environment' | 'power'

  const emptyData = historyData.length === 0;

  // Custom tooltip styles matching glassmorphism theme
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel p-3 rounded-xl border border-white/10 text-xs shadow-xl">
          <p className="font-semibold text-slate-300 mb-2 border-b border-white/5 pb-1">Time: {label}</p>
          <div className="space-y-1">
            {payload.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 justify-between font-mono">
                <span style={{ color: item.color }} className="font-semibold">{item.name}:</span>
                <span className="text-white font-bold">{item.value} {item.unit}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="glass-card p-5 md:p-6 rounded-2xl flex flex-col h-[400px] md:h-[450px] relative w-full border border-white/5"
    >
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 z-10">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-cyber-indigo" />
          <h2 className="text-lg font-bold text-white m-0">Historical Telemetry</h2>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-slate-900/60 p-1 rounded-xl border border-white/5 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('environment')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'environment'
                ? 'bg-cyber-indigo text-white shadow-md shadow-cyber-indigo/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Thermometer size={14} />
            Environment Data
          </button>
          <button
            onClick={() => setActiveTab('rawSoil')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'rawSoil'
                ? 'bg-cyber-indigo text-white shadow-md shadow-cyber-indigo/20'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity size={14} />
            Raw Soil Signals
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div className="flex-1 w-full h-full relative">
        {emptyData ? (
          <div className="absolute inset-0 flex items-center justify-center flex-col text-slate-500">
            <span className="shimmer h-10 w-10 rounded-full mb-3" />
            <p className="text-sm">Waiting for timeseries telemetry...</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {activeTab === 'environment' ? (
              <AreaChart
                data={historyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorHumid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSoil" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis 
                  dataKey="time" 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false} 
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false} 
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} 
                />
                <Area 
                  type="monotone" 
                  name="Temperature" 
                  dataKey="temperature" 
                  stroke="#f43f5e" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorTemp)" 
                  unit="°C"
                />
                <Area 
                  type="monotone" 
                  name="Humidity" 
                  dataKey="humidity" 
                  stroke="#06b6d4" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorHumid)" 
                  unit="%"
                />
                <Area 
                  type="monotone" 
                  name="Soil Moisture" 
                  dataKey="moisture" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorSoil)" 
                  unit="%"
                />
              </AreaChart>
            ) : (
              <AreaChart
                data={historyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorSoilRaw" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis 
                  dataKey="time" 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false} 
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false} 
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} 
                />
                <Area 
                  type="monotone" 
                  name="Soil Raw ADC Value" 
                  dataKey="soilRaw" 
                  stroke="#6366f1" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorSoilRaw)" 
                  unit=" ADC"
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}
