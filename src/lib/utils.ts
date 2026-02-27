import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRiskLevel(level: number, elevation: number = 0): { level: 'Safe' | 'Warning' | 'Danger'; color: string; bg: string } {
  const depth = level - elevation;
  if (depth <= 0.5) return { level: 'Safe', color: 'text-emerald-500', bg: 'bg-emerald-500' };
  if (depth <= 1.5) return { level: 'Warning', color: 'text-amber-500', bg: 'bg-amber-500' };
  return { level: 'Danger', color: 'text-rose-500', bg: 'bg-rose-500' };
}

export function predictFlood(history: number[]): { in1h: number; in2h: number; risk: 'Safe' | 'Warning' | 'Danger' } {
  if (history.length < 2) return { in1h: history[0] || 0, in2h: history[0] || 0, risk: 'Safe' };
  
  const last = history[history.length - 1];
  const prev = history[history.length - 2];
  const rate = last - prev; // Rate of change per interval
  
  const in1h = Math.max(0, last + rate * 4); // Assuming 15min intervals
  const in2h = Math.max(0, last + rate * 8);
  
  let risk: 'Safe' | 'Warning' | 'Danger' = 'Safe';
  if (in2h > 6 || rate > 0.5) risk = 'Danger';
  else if (in2h > 3 || rate > 0.2) risk = 'Warning';
  
  return { in1h: Number(in1h.toFixed(2)), in2h: Number(in2h.toFixed(2)), risk };
}
