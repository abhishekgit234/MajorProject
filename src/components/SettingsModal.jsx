import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, ShieldAlert, CheckCircle2, RefreshCw, HelpCircle, Eye, EyeOff } from 'lucide-react';
import { ThingsboardService } from '../services/thingsboardService';

export default function SettingsModal({ isOpen, onClose, config, onSave }) {
  const [host, setHost] = useState(config.host || 'https://demo.thingsboard.io');
  const [deviceId, setDeviceId] = useState(config.deviceId || '');
  const [authType, setAuthType] = useState(config.authType || 'credentials'); // 'credentials' | 'apikey' | 'token'
  
  // Auth fields
  const [username, setUsername] = useState(config.username || '');
  const [password, setPassword] = useState(config.password || '');
  const [apiKey, setApiKey] = useState(config.apiKey || '');
  const [token, setToken] = useState(config.token || '');
  
  const [pollingRate, setPollingRate] = useState(config.pollingRate || 2);
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { success: boolean, message: string }

  // Reset local states to config when modal opens
  useEffect(() => {
    if (isOpen) {
      setHost(config.host || 'https://demo.thingsboard.io');
      setDeviceId(config.deviceId || '');
      setAuthType(config.authType || 'credentials');
      setUsername(config.username || '');
      setPassword(config.password || '');
      setApiKey(config.apiKey || '');
      setToken(config.token || '');
      setPollingRate(config.pollingRate || 2);
      setTestResult(null);
    }
  }, [isOpen, config]);

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);

    const checkData = {
      host,
      deviceId,
      authType,
      apiKey,
      username,
      password,
      token
    };

    const result = await ThingsboardService.testConnection(checkData);
    setTesting(false);
    
    if (result.success) {
      setTestResult({
        success: true,
        message: `Connected! Telemetry keys detected: ${result.keys.join(', ')}`
      });
    } else {
      setTestResult({
        success: false,
        message: `Connection failed: ${result.error}`
      });
    }
  };

  const handleSave = () => {
    if (!host) {
      setTestResult({ success: false, message: 'Host URL is required.' });
      return;
    }
    if (!deviceId) {
      setTestResult({ success: false, message: 'Device ID is required.' });
      return;
    }

    onSave({
      host,
      deviceId,
      authType,
      username,
      password,
      apiKey,
      token,
      pollingRate
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.9, y: 15, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 15, opacity: 0 }}
          transition={{ type: 'spring', duration: 0.4 }}
          className="w-full max-w-lg glass-panel rounded-2xl border border-white/10 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] z-10"
        >
          {/* Header */}
          <div className="p-5 border-b border-white/5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white m-0">ThingsBoard Connection</h2>
              <p className="text-xs text-slate-400 mt-1">Configure telemetry direct-fetch parameters</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-900/60 text-slate-400 hover:text-white border border-white/5 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Form Content */}
          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {/* Host URL */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                ThingsBoard Host URL
              </label>
              <input
                type="text"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="e.g. https://demo.thingsboard.io"
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-white/5 text-slate-200 text-sm font-medium focus:border-cyber-indigo focus:outline-none focus:ring-1 focus:ring-cyber-indigo transition-all"
              />
            </div>

            {/* Device ID */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
                Device ID (UUID)
                <span className="text-[10px] text-slate-500 font-normal lowercase">Entities &rarr; Devices</span>
              </label>
              <input
                type="text"
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
                placeholder="e.g. 1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d"
                className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-white/5 text-slate-200 text-sm font-medium font-mono focus:border-cyber-indigo focus:outline-none focus:ring-1 focus:ring-cyber-indigo transition-all"
              />
            </div>

            {/* Auth Type Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Authentication Mode
              </label>
              <div className="grid grid-cols-3 gap-2 bg-slate-950/60 p-1 rounded-xl border border-white/5">
                {[
                  { id: 'credentials', label: 'User Creds' },
                  { id: 'apikey', label: 'API Key' },
                  { id: 'token', label: 'JWT Token' }
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setAuthType(type.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      authType === type.id
                        ? 'bg-slate-900 text-white border border-white/10 shadow-md'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Auth Details Inputs */}
            {authType === 'credentials' && (
              <div className="space-y-3 bg-slate-950/30 p-3 rounded-xl border border-white/5">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Username (Email)</label>
                  <input
                    type="email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="tenant@thingsboard.org"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-200 text-xs focus:border-cyber-indigo focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-3 pr-10 py-1.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-200 text-xs focus:border-cyber-indigo focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {authType === 'apikey' && (
              <div className="bg-slate-950/30 p-3 rounded-xl border border-white/5">
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">API Key</label>
                <input
                  type="text"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="ApiKey e.g. tb_api_key_..."
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-900/60 border border-white/5 text-slate-200 text-xs font-mono focus:border-cyber-indigo focus:outline-none transition-all"
                />
              </div>
            )}

            {authType === 'token' && (
              <div className="bg-slate-950/30 p-3 rounded-xl border border-white/5">
                <label className="block text-[10px] font-semibold text-slate-400 mb-1 flex items-center justify-between">
                  JWT Bearer Token
                  <span className="text-[9px] text-rose-400 font-normal">expires in 2.5 hrs</span>
                </label>
                <textarea
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  rows={2}
                  className="w-full p-2 rounded-lg bg-slate-900/60 border border-white/5 text-slate-200 text-xs font-mono focus:border-cyber-indigo focus:outline-none transition-all resize-none"
                />
              </div>
            )}

            {/* Polling Rate */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1 flex justify-between">
                Fetch Polling Rate
                <span className="text-cyber-cyan font-bold">{pollingRate} seconds</span>
              </label>
              <input
                type="range"
                min="1"
                max="30"
                value={pollingRate}
                onChange={(e) => setPollingRate(parseInt(e.target.value))}
                className="w-full accent-cyber-cyan bg-slate-900 h-1.5 rounded-lg cursor-pointer mt-2"
              />
              <div className="flex justify-between text-[10px] text-slate-600 font-semibold mt-1">
                <span>1s (High load)</span>
                <span>30s (Low load)</span>
              </div>
            </div>

            {/* Connection Status Feedback Banner */}
            {testResult && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs leading-normal ${
                  testResult.success
                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert size={16} className="text-rose-400 shrink-0 mt-0.5" />
                )}
                <span className="font-medium break-all">{testResult.message}</span>
              </motion.div>
            )}
          </div>

          {/* Action Footer */}
          <div className="p-5 border-t border-white/5 bg-slate-950/60 flex items-center justify-between gap-3">
            <button
              onClick={handleTestConnection}
              disabled={testing}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/5 hover:border-white/10 disabled:opacity-50 transition-colors flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <RefreshCw size={14} className={testing ? 'animate-spin' : ''} />
              {testing ? 'Testing...' : 'Test Connection'}
            </button>

            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-transparent hover:bg-white/5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-r from-cyber-indigo to-indigo-600 text-white shadow-lg hover:shadow-indigo-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Save size={14} />
                Save Config
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
