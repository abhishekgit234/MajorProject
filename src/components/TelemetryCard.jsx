import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function TelemetryCard({ title, value, unit, icon: Icon, colorClass, glowClass, historyValues = [] }) {
  const [prevValue, setPrevValue] = useState(value);
  const [trend, setTrend] = useState('stable'); // 'up' | 'down' | 'stable'
  const [changePercent, setChangePercent] = useState(0);

  useEffect(() => {
    if (value !== prevValue && typeof value === 'number' && typeof prevValue === 'number') {
      const diff = value - prevValue;
      const pct = prevValue !== 0 ? (diff / prevValue) * 100 : 0;
      setChangePercent(parseFloat(pct.toFixed(1)));
      setTrend(diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable');
      
      const timer = setTimeout(() => {
        setPrevValue(value);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [value, prevValue]);

  // Generate a custom SVG sparkline from history
  const getSparklinePath = () => {
    if (historyValues.length < 2) return '';
    const width = 100;
    const height = 30;
    const padding = 2;

    const min = Math.min(...historyValues);
    const max = Math.max(...historyValues);
    const range = max - min === 0 ? 1 : max - min;

    const points = historyValues.map((val, index) => {
      const x = (index / (historyValues.length - 1)) * (width - padding * 2) + padding;
      const y = height - ((val - min) / range) * (height - padding * 2) - padding;
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  };

  const isNumeric = typeof value === 'number';

  return (
    <motion.div
      layout
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={`glass-card p-5 rounded-2xl flex flex-col justify-between h-[155px] relative overflow-hidden group ${glowClass}`}
    >
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/2 rounded-full blur-2xl group-hover:bg-white/5 transition-all duration-500" />

      {/* Header */}
      <div className="flex items-center justify-between z-10">
        <span className="text-slate-400 text-xs md:text-sm font-semibold uppercase tracking-wider">
          {title}
        </span>
        <div className={`p-2 rounded-xl bg-slate-900/60 border border-white/5 text-slate-300 group-hover:${colorClass} transition-colors`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {/* Value section */}
      <div className="flex items-end justify-between mt-auto z-10">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <AnimatePresence mode="wait">
              <motion.span
                key={value}
                initial={{ y: 5, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -5, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="text-2xl md:text-3xl font-extrabold tracking-tight text-white font-mono"
              >
                {isNumeric ? value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : String(value)}
              </motion.span>
            </AnimatePresence>
            {unit && <span className="text-slate-400 text-sm font-medium">{unit}</span>}
          </div>

          {/* Trend Indicator */}
          {isNumeric && trend !== 'stable' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`flex items-center gap-0.5 text-xs font-semibold mt-1 ${
                trend === 'up' ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {trend === 'up' ? (
                <ArrowUpRight size={14} className="stroke-[3]" />
              ) : (
                <ArrowDownRight size={14} className="stroke-[3]" />
              )}
              <span>{Math.abs(changePercent)}%</span>
              <span className="text-slate-500 font-normal">since last</span>
            </motion.div>
          )}
          {(!isNumeric || trend === 'stable') && (
            <span className="text-xs text-slate-500 mt-1 font-medium">Monitoring active</span>
          )}
        </div>

        {/* Sparkline Graphic */}
        {isNumeric && historyValues.length >= 2 && (
          <div className="w-24 h-10 flex items-end justify-end self-end mb-1 opacity-60 group-hover:opacity-90 transition-opacity">
            <svg className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id={`sparkline-grad-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" className={colorClass} stopOpacity="0.2"/>
                  <stop offset="100%" stopColor="currentColor" className={colorClass} stopOpacity="0"/>
                </linearGradient>
              </defs>
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                d={getSparklinePath()}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`${colorClass}`}
              />
              <path
                d={`${getSparklinePath()} L 98,30 L 2,30 Z`}
                fill={`url(#sparkline-grad-${title})`}
                className={`${colorClass}`}
                stroke="none"
              />
            </svg>
          </div>
        )}
      </div>
    </motion.div>
  );
}
