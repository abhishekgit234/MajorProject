import React from 'react';
import { motion } from 'framer-motion';
import { Settings, Cpu, Radio, PlayCircle, AlertCircle } from 'lucide-react';

export default function Navbar({ isLive, setIsLive, status, error, onOpenSettings }) {
  const getStatusBadge = () => {
    switch (status) {
      case 'connected':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 glow-emerald">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            LIVE: CONNECTED
          </span>
        );
      case 'connecting':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
            CONNECTING...
          </span>
        );
      case 'error':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 glow-rose">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            LIVE ERROR
          </span>
        );
      case 'demo':
      default:
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-cyber-indigo/15 text-cyber-indigo border border-cyber-indigo/30 glow-indigo">
            <PlayCircle size={14} className="animate-spin-slow" />
            SIMULATED DEMO
          </span>
        );
    }
  };

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-40 w-full glass-panel border-b border-white/5 px-6 py-4 flex flex-col md:flex-row gap-4 items-center justify-between"
    >
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-gradient-to-br from-cyber-indigo to-cyber-cyan rounded-xl shadow-lg shadow-cyber-indigo/20 text-white">
          <Cpu className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white m-0 leading-none">
            IoT Telemetry Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            ESP32 Environmental & Power Monitor
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap justify-center">
        {/* Status Badge */}
        <div className="transition-all duration-300">
          {getStatusBadge()}
        </div>

        {/* Live / Demo Selector */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-white/5">
          <button
            onClick={() => setIsLive(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              !isLive 
                ? 'bg-gradient-to-r from-cyber-indigo to-indigo-600 text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Demo Mode
          </button>
          <button
            onClick={() => setIsLive(true)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all ${
              isLive 
                ? 'bg-gradient-to-r from-cyber-cyan to-cyan-600 text-white shadow-md' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Radio size={12} />
            Live ThingsBoard
          </button>
        </div>

        {/* Settings button */}
        <button
          onClick={onOpenSettings}
          className="p-2.5 rounded-xl bg-slate-900/50 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 transition-all flex items-center justify-center relative cursor-pointer group"
          title="Connection Settings"
        >
          <Settings size={18} className="group-hover:rotate-45 transition-transform duration-300" />
          {error && isLive && (
            <span className="absolute top-0 right-0 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
          )}
        </button>
      </div>
    </motion.header>
  );
}
