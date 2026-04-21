import React from 'react';
import { motion } from 'framer-motion';

interface WQIGaugeProps { value: number; size?: number; }

export default function WQIGauge({ value, size = 180 }: WQIGaugeProps) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(100, value));
  const offset = circumference - (progress / 100) * circumference;
  const color = value >= 70 ? 'hsl(var(--safe))' : value >= 40 ? 'hsl(var(--warning))' : 'hsl(var(--danger))';
  const label = value >= 70 ? 'Good' : value >= 40 ? 'Moderate' : 'Poor';

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="hsl(var(--secondary))" strokeWidth="8" />
        <motion.circle cx="50" cy="50" r={radius} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: offset }} transition={{ duration: 1.5, ease: 'easeOut' }} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
      </svg>
      <div className="flex flex-col items-center -mt-[calc(50%+16px)]">
        <motion.span className="text-3xl font-display font-bold" style={{ color }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>{value}</motion.span>
        <span className="text-xs text-muted-foreground mt-1">{label}</span>
      </div>
    </div>
  );
}
