import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Thermometer, Droplets, Leaf, Sun, Activity, Zap, 
  AlertTriangle, RefreshCw, Radio, HardDrive, Wifi, Bell, CheckCircle2,
  Cpu, Eye, Volume2
} from 'lucide-react';
import Navbar from './components/Navbar';
import TelemetryCard from './components/TelemetryCard';
import TelemetryCharts from './components/TelemetryCharts';

import SettingsModal from './components/SettingsModal';
import { useTelemetry } from './hooks/useTelemetry';

const DEFAULT_CONFIG = {
  isLive: true,
  host: 'https://thingsboard.cloud',
  deviceId: '638653e0-6241-11f1-b1fe-512fdf4b9077',
  authType: 'credentials',
  username: 'abhishekbisht882@gmail.com',
  password: 'Major@123*',
  apiKey: 'tb_eN20gLCGMA2BVwGJpT97W4GoLcpx9-3gfyY-7_7kMFw2vvktPVutDz4Em1izsgc14hPlOy35LFbCAdSCrXsnjg',
  token: 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJhYmhpc2hla2Jpc2h0ODgyQGdtYWlsLmNvbSIsInVzZXJJZCI6ImNhNzJhMDgwLTYyMzMtMTFmMS1hYjA2LWY3ZmJiNWM0ZGFmZCIsInNjb3BlcyI6WyJURU5BTlRfQURNSU4iXSwic2Vzc2lvbklkIjoiMTZiM2JmZWEtNTA1OS00ZWY1LWJiNGQtYjIyMGQzMWU5MTcxIiwiZXhwIjoxNzgxMDM0OTI0LCJpc3MiOiJ0aGluZ3Nib2FyZC5jbG91ZCIsImlhdCI6MTc4MTAwNjEyNCwiZmlyc3ROYW1lIjoiQWJoaXNoZWsiLCJsYXN0TmFtZSI6IkJpc2h0IiwiZW5hYmxlZCI6dHJ1ZSwiaXNQdWJsaWMiOmZhbHNlLCJpc0JpbGxpbmdTZXJ2aWNlIjpmYWxzZSwicHJpdmFjeVBvbGljeUFjY2VwdGVkIjp0cnVlLCJ0ZXJtc09mVXNlQWNjZXB0ZWQiOnRydWUsInRlbmFudElkIjoiY2EzODdkYjAtNjIzMy0xMWYxLWFiMDYtZjdmYmI1YzRkYWZkIiwiY3VzdG9tZXJJZCI6IjEzODE0MDAwLTFkZDItMTFiMi04MDgwLTgwODA4MDgwODA4MCJ9.qxU07j3K-Uxc8TAGtxtSuv3OKRp29cz6oDfCYEuln2SMFBRBDpPHe-RdyTLV1JMChtjEu-8oSD9HRxdTQQCE9A',
  pollingRate: 2,
};

export default function App() {
  // Load configuration from local storage
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem('tb_iot_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.deviceId !== '638653e0-6241-11f1-b1fe-512fdf4b9077' || parsed.host === 'https://demo.thingsboard.io') {
        return DEFAULT_CONFIG;
      }
      return parsed;
    }
    return DEFAULT_CONFIG;
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Sync config to localStorage
  const saveConfig = (newConfig) => {
    setConfig(newConfig);
    localStorage.setItem('tb_iot_config', JSON.stringify(newConfig));
  };

  // Helper callback to cache refreshed JWT token
  const setToken = (newToken) => {
    const updated = { ...config, token: newToken };
    setConfig(updated);
    localStorage.setItem('tb_iot_config', JSON.stringify(updated));
  };

  const setIsLive = (liveVal) => {
    const updated = { ...config, isLive: liveVal };
    setConfig(updated);
    localStorage.setItem('tb_iot_config', JSON.stringify(updated));
  };

  // Telemetry fetching hook
  const { 
    isLive, 
    telemetry, 
    history, 
    status, 
    error, 
    toggleControl, 
    triggerRefresh 
  } = useTelemetry(config, setToken);

  // Evaluate rules and generate smart active alerts based on telemetry values
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const newAlerts = [];

    if (telemetry.temperature > 35) {
      newAlerts.push({
        id: 'temp_high',
        type: 'danger',
        message: 'Critical high temperature detected (>35°C). Ventilation active.',
      });
    } else if (telemetry.temperature < 15) {
      newAlerts.push({
        id: 'temp_low',
        type: 'warning',
        message: 'Low ambient temperature detected (<15°C). Plant heater recommended.',
      });
    }

    if (telemetry.moisture < 30) {
      newAlerts.push({
        id: 'moisture_dry',
        type: 'danger',
        message: 'Dry soil condition detected (<30%). Solenoid Water Pump Active.',
      });
    }

    if (telemetry.motion === 1 || telemetry.motion === true) {
      newAlerts.push({
        id: 'motion_detected',
        type: 'danger',
        message: 'Wildlife Intrusion Alert! Animal detected in the field.',
      });
    }

    if (telemetry.pump === true || telemetry.pump === 'true') {
      newAlerts.push({
        id: 'pump_active',
        type: 'warning',
        message: 'Water pump is currently running. Irrigation in progress.',
      });
    }

    if (telemetry.buzzer === true || telemetry.buzzer === 'true') {
      newAlerts.push({
        id: 'buzzer_alarm',
        type: 'danger',
        message: 'Acoustic Deterrent Active! Buzzer sounding to scare away animals.',
      });
    }

    setAlerts(newAlerts);
  }, [telemetry]);

  // Extract history arrays for micro-sparklines inside TelemetryCards
  const getHistoryField = (field) => {
    return history.map(item => item[field]).filter(val => typeof val === 'number');
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header Navbar */}
      <Navbar 
        isLive={config.isLive}
        setIsLive={setIsLive}
        status={status}
        error={error}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="max-w-7xl mx-auto px-4 md:px-6 mt-6 space-y-6">
        
        {/* Connection Error Banner */}
        <AnimatePresence>
          {isLive && status === 'error' && error && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="w-full bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex items-start gap-3 text-rose-300"
            >
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-bold text-sm text-white">ThingsBoard Connection Error</h4>
                <p className="text-xs mt-1 font-medium">{error}</p>
                <div className="flex gap-2.5 mt-3">
                  <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="px-3 py-1.5 bg-rose-500/20 text-rose-200 border border-rose-500/30 rounded-lg text-xs font-semibold hover:bg-rose-500/30 cursor-pointer"
                  >
                    Open Settings
                  </button>
                  <button 
                    onClick={triggerRefresh}
                    className="px-3 py-1.5 bg-slate-900/60 text-slate-300 border border-white/5 rounded-lg text-xs font-semibold hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw size={12} />
                    Retry Connection
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Board Overview Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Main Dashboard Widget Grid & Charts */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Widget Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              <TelemetryCard 
                title="Temperature"
                value={telemetry.temperature}
                unit="°C"
                icon={Thermometer}
                colorClass="text-cyber-rose"
                glowClass="glow-rose"
                historyValues={getHistoryField('temperature')}
              />
              <TelemetryCard 
                title="Humidity"
                value={telemetry.humidity}
                unit="%"
                icon={Droplets}
                colorClass="text-cyber-cyan"
                glowClass="glow-cyan"
                historyValues={getHistoryField('humidity')}
              />
              <TelemetryCard 
                title="Soil Moisture"
                value={telemetry.moisture}
                unit="%"
                icon={Leaf}
                colorClass="text-cyber-emerald"
                glowClass="glow-emerald"
                historyValues={getHistoryField('moisture')}
              />
              <TelemetryCard 
                title="Soil Raw (ADC)"
                value={telemetry.soilRaw}
                unit=""
                icon={Cpu}
                colorClass="text-cyber-indigo"
                glowClass="glow-indigo"
                historyValues={getHistoryField('soilRaw')}
              />
              <TelemetryCard 
                title="Animal Detector"
                value={telemetry.motion === 1 || telemetry.motion === true ? 'ANIMAL DETECTED' : 'CLEAR'}
                unit=""
                icon={Eye}
                colorClass={telemetry.motion ? 'text-cyber-rose animate-pulse' : 'text-slate-500'}
                glowClass={telemetry.motion ? 'glow-rose border-rose-500/20' : ''}
                historyValues={getHistoryField('motion')}
              />
              <TelemetryCard 
                title="Water Pump"
                value={telemetry.pump === true || telemetry.pump === 'true' ? 'ON' : 'OFF'}
                unit=""
                icon={Droplets}
                colorClass={telemetry.pump ? 'text-cyber-cyan animate-pulse' : 'text-slate-500'}
                glowClass={telemetry.pump ? 'glow-cyan border-cyber-cyan/20' : ''}
                historyValues={getHistoryField('pump')}
              />
              <TelemetryCard 
                title="Acoustic Deterrent"
                value={telemetry.buzzer === true || telemetry.buzzer === 'true' ? 'SOUNDING' : 'SILENT'}
                unit=""
                icon={Volume2}
                colorClass={telemetry.buzzer ? 'text-cyber-amber animate-bounce' : 'text-slate-500'}
                glowClass={telemetry.buzzer ? 'glow-amber border-cyber-amber/20' : ''}
                historyValues={getHistoryField('buzzer')}
              />
            </div>

            {/* Historical Charts */}
            <TelemetryCharts historyData={history} />
          </div>

          {/* Controls & Intelligent Alerts Sidebar */}
          <div className="space-y-6">
            


            {/* Smart Alerts Feed */}
            <div className="glass-card p-5 md:p-6 rounded-2xl flex flex-col border border-white/5">
              <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-3">
                <Bell className="h-5 w-5 text-cyber-indigo" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Diagnostic Monitor</h3>
                <span className="text-[10px] bg-slate-900 px-2 py-0.5 border border-white/5 rounded font-bold text-slate-400">
                  {alerts.length} Warnings
                </span>
              </div>

              {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center text-slate-500">
                  <div className="h-8 w-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-2">
                    <CheckCircle2 size={18} />
                  </div>
                  <p className="text-xs font-semibold text-slate-400">All Systems Nominal</p>
                  <p className="text-[10px] text-slate-500 mt-1 max-w-[180px]">ESP32 board operating within safe telemetry limits.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {alerts.map((alert) => (
                      <motion.div
                        key={alert.id}
                        initial={{ x: 10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -10, opacity: 0 }}
                        className={`p-3 rounded-xl border text-[11px] leading-normal flex gap-2 ${
                          alert.type === 'danger'
                            ? 'bg-rose-500/15 border-rose-500/25 text-rose-300'
                            : 'bg-amber-500/15 border-amber-500/25 text-amber-300'
                        }`}
                      >
                        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold block uppercase tracking-wide text-[9px] text-white">
                            {alert.type === 'danger' ? 'Critical Alert' : 'System Warning'}
                          </span>
                          <p className="mt-0.5 font-medium">{alert.message}</p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* IoT Hardware Specifications Card */}
            <div className="glass-card p-5 rounded-2xl border border-white/5 text-xs font-medium space-y-3">
              <h3 className="font-bold text-slate-300 text-xs uppercase tracking-wider mb-2">Node Specifications</h3>
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span className="text-slate-500">MCU:</span>
                <span className="text-slate-300 font-mono">ESP-WROOM-32</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span className="text-slate-500">Data Link:</span>
                <span className="text-slate-300 flex items-center gap-1 font-mono">
                  <Wifi size={12} className="text-emerald-400 animate-pulse" />
                  WiFi 2.4GHz
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-white/5">
                <span className="text-slate-500">Firmware:</span>
                <span className="text-slate-300 font-mono">v1.2.4-RelayAPI</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500">Storage Cache:</span>
                <span className="text-slate-300 flex items-center gap-1 font-mono">
                  <HardDrive size={12} className="text-cyber-cyan" />
                  LocalStore v4
                </span>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* Settings Modal overlay */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onSave={saveConfig}
      />
    </div>
  );
}
