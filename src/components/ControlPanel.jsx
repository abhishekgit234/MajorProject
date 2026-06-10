import React from 'react';
import { motion } from 'framer-motion';
import { Power, ToggleLeft, ToggleRight, Fan, Lightbulb, Droplets } from 'lucide-react';

export default function ControlPanel({ telemetry, onToggle, isLive }) {
  const controls = [
    {
      key: 'relay1',
      name: 'Actuator: Exhaust Fan',
      description: 'Controls ventilation system relay',
      icon: Fan,
      color: 'text-cyber-cyan',
      glow: 'glow-cyan border-cyber-cyan/30',
      activeColor: 'bg-cyber-cyan',
      anim: (active) => (
        <motion.div
          animate={active ? { rotate: 360 } : { rotate: 0 }}
          transition={active ? { repeat: Infinity, duration: 2, ease: 'linear' } : { duration: 0.5 }}
        >
          <Fan className={`h-6 w-6 ${active ? 'text-cyber-cyan' : 'text-slate-500'}`} />
        </motion.div>
      )
    },
    {
      key: 'relay2',
      name: 'Actuator: Grow Light',
      description: 'Controls artificial grow lamp relay',
      icon: Lightbulb,
      color: 'text-cyber-amber',
      glow: 'glow-amber border-cyber-amber/30',
      activeColor: 'bg-cyber-amber',
      anim: (active) => (
        <motion.div
          animate={active ? { scale: [1, 1.08, 1] } : { scale: 1 }}
          transition={active ? { repeat: Infinity, duration: 1.5, ease: 'easeInOut' } : {}}
        >
          <Lightbulb className={`h-6 w-6 ${active ? 'text-cyber-amber drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'text-slate-500'}`} />
        </motion.div>
      )
    },
    {
      key: 'waterPump',
      name: 'Actuator: Water Pump',
      description: 'Controls irrigation pump solenoid',
      icon: Droplets,
      color: 'text-cyber-indigo',
      glow: 'glow-indigo border-cyber-indigo/30',
      activeColor: 'bg-cyber-indigo',
      anim: (active) => (
        <motion.div
          animate={active ? { y: [0, -3, 0] } : { y: 0 }}
          transition={active ? { repeat: Infinity, duration: 1, ease: 'easeInOut' } : {}}
        >
          <Droplets className={`h-6 w-6 ${active ? 'text-cyber-indigo' : 'text-slate-500'}`} />
        </motion.div>
      )
    }
  ];

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="glass-card p-5 md:p-6 rounded-2xl flex flex-col h-full relative border border-white/5"
    >
      <div className="flex items-center gap-2 mb-5">
        <Power className="h-5 w-5 text-cyber-rose" />
        <h2 className="text-lg font-bold text-white m-0">Device Control Center</h2>
        {isLive && (
          <span className="text-[10px] bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/20 px-2 py-0.5 rounded font-mono ml-auto">
            RPC Mode
          </span>
        )}
      </div>

      <p className="text-xs text-slate-400 mb-5 leading-normal">
        Send control triggers to your IoT hardware. Flipped switches issue direct {isLive ? 'ThingsBoard SHARED_SCOPE write commands' : 'simulated controller feedback'}.
      </p>

      <div className="flex-1 flex flex-col gap-4">
        {controls.map((control) => {
          const isActive = !!telemetry[control.key];
          return (
            <div
              key={control.key}
              className={`p-3.5 rounded-xl bg-slate-900/40 border transition-all duration-300 flex items-center justify-between gap-4 ${
                isActive 
                  ? `border-white/10 ${control.glow}` 
                  : 'border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-center justify-center`}>
                  {control.anim(isActive)}
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-200 leading-none">{control.name}</h3>
                  <span className="text-[10px] text-slate-500 mt-1 block">{control.description}</span>
                </div>
              </div>

              {/* Custom Switch Toggle */}
              <button
                onClick={() => onToggle(control.key)}
                className="focus:outline-none cursor-pointer flex items-center"
                title={`Toggle ${control.name}`}
              >
                <div className={`w-11 h-6 flex items-center rounded-full p-0.5 transition-colors duration-300 ${
                  isActive ? control.activeColor : 'bg-slate-800'
                }`}>
                  <motion.div
                    layout
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="bg-white w-5 h-5 rounded-full shadow-md"
                    style={{ x: isActive ? '20px' : '0px' }}
                  />
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
