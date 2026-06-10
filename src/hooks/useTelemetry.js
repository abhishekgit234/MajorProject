import { useState, useEffect, useRef } from 'react';
import { ThingsboardService } from '../services/thingsboardService';

// Initial state for simulated/demo data
const DEFAULT_TELEMETRY = {
  temperature: 24.5,
  humidity: 58.2,
  moisture: 45,
  soilRaw: 2250,
  motion: 0,
  pump: false,
  buzzer: false,
};

// Generate slightly modified values for demo mode
const generateSimulatedData = (prev) => {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const temperature = parseFloat((prev.temperature + (Math.random() - 0.5) * 0.4).toFixed(1));
  const humidity = Math.min(100, Math.max(0, parseFloat((prev.humidity + (Math.random() - 0.5) * 0.8).toFixed(1))));
  
  // Simulated soil moisture decreases unless pump is on
  let moisture = prev.moisture;
  if (prev.pump) {
    moisture = Math.min(90, parseFloat((prev.moisture + 1.5 + Math.random() * 0.5).toFixed(1)));
  } else {
    moisture = Math.max(10, parseFloat((prev.moisture - 0.1 - Math.random() * 0.1).toFixed(1)));
  }

  // Raw soil moisture reading (4095 = completely dry, 0 = completely wet)
  const soilRaw = Math.round(4095 - (moisture * 40.95) + (Math.random() - 0.5) * 15);

  // Random motion detection (5% chance to trigger, active for 2 ticks)
  let motion = prev.motion;
  if (prev.motion > 0) {
    motion = prev.motion - 1;
  } else if (Math.random() < 0.05) {
    motion = 2; // Active for 2 cycles
  }

  // Automatic pump/buzzer triggers in demo mode for high visual fidelity
  const pump = moisture < 30 ? true : (moisture > 70 ? false : prev.pump);
  const buzzer = motion > 0;

  return {
    ...prev,
    time,
    temperature,
    humidity,
    moisture,
    soilRaw: Math.min(4095, Math.max(0, soilRaw)),
    motion: motion > 0 ? 1 : 0,
    pump,
    buzzer,
    ts: Date.now(),
  };
};

export const useTelemetry = (config, setToken) => {
  const [isLive, setIsLive] = useState(config.isLive || false);
  const [telemetry, setTelemetry] = useState(DEFAULT_TELEMETRY);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState(config.isLive ? 'connecting' : 'demo');
  const [error, setError] = useState(null);

  // Keep configs in ref to avoid unnecessary hook triggers in interval
  const configRef = useRef(config);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  // Handle live fetching
  useEffect(() => {
    if (!isLive) {
      setStatus('demo');
      setError(null);
      
      // Seed initial history for demo mode
      let currentSim = DEFAULT_TELEMETRY;
      const initialHistory = [];
      for (let i = 20; i >= 0; i--) {
        const timeAgo = new Date(Date.now() - i * 3000);
        const timeStr = timeAgo.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        currentSim = generateSimulatedData(currentSim);
        initialHistory.push({ ...currentSim, time: timeStr });
      }
      setTelemetry(currentSim);
      setHistory(initialHistory);

      // Setup simulated polling
      const simInterval = setInterval(() => {
        setTelemetry(prev => {
          const next = generateSimulatedData(prev);
          setHistory(hist => {
            const updated = [...hist, next];
            if (updated.length > 30) updated.shift();
            return updated;
          });
          return next;
        });
      }, 3000);

      return () => clearInterval(simInterval);
    }

    // Live Mode polling
    setStatus('connecting');
    setError(null);

    const fetchLiveTelemetry = async () => {
      const activeConfig = configRef.current;
      if (!activeConfig.host || !activeConfig.deviceId) {
        setStatus('error');
        setError('Host URL and Device ID are required for Live connection.');
        return;
      }

      try {
        const data = await ThingsboardService.fetchTelemetry({
          host: activeConfig.host,
          deviceId: activeConfig.deviceId,
          authType: activeConfig.authType,
          apiKey: activeConfig.apiKey,
          username: activeConfig.username,
          password: activeConfig.password,
          token: activeConfig.token,
          onTokenRefresh: (newToken) => {
            setToken(newToken);
          }
        });

        // Convert ThingsBoard timeseries response to simple key-value object
        // Thingsboard returns: { temp: [{ts: 123, value: "24.5"}] }
        const parsedTelemetry = {};
        let latestTimestamp = Date.now();

        Object.keys(data).forEach(key => {
          if (data[key] && data[key].length > 0) {
            const lastVal = data[key][0];
            latestTimestamp = Math.max(latestTimestamp, lastVal.ts);
            
            // Try parsing to numeric, else keep as is (string/boolean)
            const valStr = lastVal.value;
            if (valStr === 'true') parsedTelemetry[key] = true;
            else if (valStr === 'false') parsedTelemetry[key] = false;
            else if (!isNaN(valStr) && valStr.trim() !== '') {
              parsedTelemetry[key] = parseFloat(parseFloat(valStr).toFixed(2));
            } else {
              parsedTelemetry[key] = valStr;
            }
          }
        });

        // Ensure we fill in defaults for missing keys to avoid breaks
        const merged = { ...DEFAULT_TELEMETRY, ...parsedTelemetry };
        const time = new Date(latestTimestamp).toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        });
        
        merged.time = time;
        merged.ts = latestTimestamp;

        setTelemetry(merged);
        setStatus('connected');
        setError(null);

        setHistory(hist => {
          // Avoid duplicate timestamps if ThingsBoard hasn't updated
          if (hist.length > 0 && hist[hist.length - 1].ts === merged.ts) {
            return hist;
          }
          const updated = [...hist, merged];
          if (updated.length > 30) updated.shift();
          return updated;
        });

      } catch (err) {
        setStatus('error');
        setError(err.message || 'Connection failed.');
        console.error('ThingsBoard Polling Error:', err);
      }
    };

    // Run immediately, then poll
    fetchLiveTelemetry();
    const intervalTime = (configRef.current.pollingRate || 2) * 1000;
    const liveInterval = setInterval(fetchLiveTelemetry, intervalTime);

    return () => clearInterval(liveInterval);
  }, [isLive, config.host, config.deviceId, config.authType, config.apiKey, config.username, config.password, config.token]);

  // Trigger action simulation / live write (like toggling a relay)
  const toggleControl = async (key) => {
    // Optimistic UI update
    setTelemetry(prev => ({
      ...prev,
      [key]: !prev[key]
    }));

    if (!isLive) {
      // Demo mode: also toggle water pump current spikes for cool effects
      if (key === 'waterPump') {
        setTimeout(() => {
          setTelemetry(prev => ({
            ...prev,
            current: prev.waterPump ? 2.6 : 0.45,
            power: prev.waterPump ? 31.2 : 5.4,
          }));
        }, 100);
      }
      return;
    }

    // Live Mode: In Thingsboard we can publish an attribute or RPC command
    // Often devices listen to attributes updates for client-side RPC, or Server-Side RPC.
    // For a simple major project, we can call the client-side attribute update:
    // POST /api/plugins/telemetry/DEVICE/{deviceId}/SHARED_SCOPE
    // Body: { "waterPump": true }
    try {
      const activeConfig = configRef.current;
      const cleanHost = activeConfig.host.replace(/\/$/, '');
      let authHeader = '';
      
      if (activeConfig.authType === 'apikey') {
        authHeader = `ApiKey ${activeConfig.apiKey}`;
      } else {
        authHeader = `Bearer ${activeConfig.token}`;
      }

      await fetch(`${cleanHost}/api/plugins/telemetry/DEVICE/${activeConfig.deviceId}/SHARED_SCOPE`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Authorization': authHeader,
        },
        body: JSON.stringify({ [key]: !telemetry[key] }),
      });
      console.log(`Successfully sent control action: ${key} = ${!telemetry[key]}`);
    } catch (err) {
      console.error('Failed to send control command to ThingsBoard:', err);
      // Revert state on failure
      setTelemetry(prev => ({
        ...prev,
        [key]: telemetry[key]
      }));
    }
  };

  return {
    isLive,
    setIsLive,
    telemetry,
    history,
    status,
    error,
    toggleControl,
    triggerRefresh: () => {
      // Manual reload trigger
      setStatus('connecting');
    }
  };
};
