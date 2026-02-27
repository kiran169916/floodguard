import React, { useState, useEffect, useMemo } from 'react';
import { useFlood } from '../context/FloodContext';
import { Sensor } from '../types';
import { motion } from 'motion/react';
import { Sliders, Play, Pause, RefreshCcw, Info, TrendingUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';

export default function Monitoring() {
  const { sensors, updateSensor, resetSystem, history } = useFlood();
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    let interval: any;
    if (isSimulating) {
      interval = setInterval(() => {
        Object.keys(sensors).forEach(id => {
          const currentLevel = sensors[id].level;
          // Randomly fluctuate or increase
          const change = (Math.random() - 0.4) * 0.5; 
          const newLevel = Math.max(0, Math.min(10, currentLevel + change));
          updateSensor(id, Number(newLevel.toFixed(2)));
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isSimulating, sensors, updateSensor]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Live Simulation</h2>
          <p className="text-slate-500 mt-1">Control sensor parameters for testing and training.</p>
        </div>
        <button 
          onClick={() => setIsSimulating(!isSimulating)}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all shadow-lg",
            isSimulating 
              ? "bg-rose-500/10 text-rose-500 border border-rose-500/20 shadow-rose-500/10" 
              : "bg-emerald-500 text-white shadow-emerald-500/20"
          )}
        >
          {isSimulating ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          {isSimulating ? 'Stop Simulation' : 'Start Auto-Simulation'}
        </button>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {(Object.values(sensors) as Sensor[]).map((sensor) => {
          const sensorHistory = history.filter(h => h.sensor_id === sensor.id).slice(-20);
          
          return (
            <div key={sensor.id} className="bg-[#121214] border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
              {/* Location Background Image */}
              <div className="absolute inset-0 z-0">
                <img 
                  src={
                    sensor.id === 'dam' ? 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=400&h=400' :
                    sensor.id === 'canal' ? 'https://images.unsplash.com/photo-1555621422-ebce2bb96dce?auto=format&fit=crop&w=400&h=400' :
                    'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=400&h=400'
                  }
                  alt={sensor.name}
                  className="w-full h-full object-cover opacity-5 group-hover:opacity-10 transition-opacity"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#121214]/80 to-[#121214]" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center">
                        <Sliders className="w-6 h-6 text-emerald-500" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white">{sensor.name}</h3>
                        <p className="text-xs text-slate-500 uppercase tracking-wider">Manual Override</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-bold text-white font-mono">{sensor.level.toFixed(2)}</span>
                      <span className="text-slate-500 ml-2">m</span>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        <span>Land Elevation</span>
                        <span className="text-slate-300">{sensor.elevation}m</span>
                      </div>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-stone-600 rounded-full" 
                          style={{ width: `${(sensor.elevation / 10) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        <span>Water Level Control</span>
                        <span className="text-emerald-500">{sensor.level}m</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="10" 
                        step="0.1"
                        value={sensor.level}
                        onChange={(e) => updateSensor(sensor.id, parseFloat(e.target.value))}
                        className="w-full h-2 bg-white/5 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                    </div>
                    
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      <span>0m (Dry)</span>
                      <span>{sensor.elevation}m (Ground)</span>
                      <span>10m (Critical)</span>
                    </div>
                  </div>
                </div>

                <div className="bg-black/20 rounded-2xl p-4 border border-white/5">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-3 h-3 text-slate-500" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Live Trend</span>
                  </div>
                  <div className="h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sensorHistory}>
                        <YAxis hide domain={[0, 10]} />
                        <Area 
                          type="monotone" 
                          dataKey="level" 
                          stroke="#10b981" 
                          fill="#10b981" 
                          fillOpacity={0.1} 
                          strokeWidth={2} 
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-3xl p-6 flex gap-4 items-start">
        <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-500">
          <Info className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-emerald-400 font-bold mb-1">Simulation Mode</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            In simulation mode, the system will automatically fluctuate water levels to test the alert engine and AI prediction models. Manual overrides are still possible while simulation is active.
          </p>
        </div>
      </div>

      <button 
        onClick={resetSystem}
        className="w-full py-4 rounded-2xl border border-white/5 hover:bg-white/5 text-slate-400 font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2"
      >
        <RefreshCcw className="w-4 h-4" /> Reset System State
      </button>
    </div>
  );
}
