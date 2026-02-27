import React, { useMemo } from 'react';
import { useFlood } from '../context/FloodContext';
import { Sensor } from '../types';
import { motion } from 'motion/react';
import { Droplets, TrendingUp, Clock, AlertCircle, ChevronRight } from 'lucide-react';
import { getRiskLevel, predictFlood, cn } from '../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

export default function Dashboard() {
  const { sensors, history } = useFlood();

  const sensorList = useMemo(() => Object.values(sensors) as Sensor[], [sensors]);

  const [predictions, setPredictions] = React.useState<Record<string, any>>({});

  React.useEffect(() => {
    const fetchPredictions = async () => {
      const newPredictions: Record<string, any> = {};
      for (const sensor of sensorList) {
        const sensorHistory = history
          .filter(h => h.sensor_id === sensor.id)
          .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
          .map(h => h.level);
        
        try {
          const res = await fetch('/api/predict-risk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sensor_id: sensor.id, levels: sensorHistory.length > 0 ? sensorHistory : [sensor.level] })
          });
          newPredictions[sensor.id] = await res.json();
        } catch (e) {
          console.error(e);
        }
      }
      setPredictions(newPredictions);
    };

    if (sensorList.length > 0) {
      fetchPredictions();
    }
  }, [sensorList, history]);

  const chartData = useMemo(() => {
    const points: any[] = [];
    const timestamps = Array.from(new Set(history.map(h => h.timestamp))).sort().slice(-20);
    
    timestamps.forEach(ts => {
      const entry: any = { time: format(new Date(ts as string), 'HH:mm:ss') };
      sensorList.forEach(s => {
        const h = history.find(item => item.timestamp === ts && item.sensor_id === s.id);
        entry[s.id] = h ? h.level : null;
      });
      points.push(entry);
    });
    return points;
  }, [history, sensorList]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">System Overview</h2>
          <p className="text-slate-500 mt-1">Real-time flood monitoring and AI-driven predictions.</p>
        </div>
        <div className="flex items-center gap-2 bg-[#1A1A1D] px-4 py-2 rounded-xl border border-white/5">
          <Clock className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-mono text-slate-400">Last Sync: {format(new Date(), 'HH:mm:ss')}</span>
        </div>
      </header>

      {/* Sensor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sensorList.map((sensor) => {
          const risk = getRiskLevel(sensor.level, sensor.elevation);
          const sensorHistory = history
            .filter(h => h.sensor_id === sensor.id)
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
            .map(h => h.level);
          
          const prediction = predictFlood(sensorHistory.length > 0 ? sensorHistory : [sensor.level]);
          const predRisk = getRiskLevel(prediction.in2h, sensor.elevation);

          return (
            <motion.div
              layout
              key={sensor.id}
              className="bg-[#121214] border border-white/5 rounded-3xl p-6 hover:border-white/10 transition-all group relative overflow-hidden"
            >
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

              {/* Animated Water Background Effect */}
              <div 
                className={cn(
                  "absolute bottom-0 left-0 right-0 opacity-10 transition-all duration-1000 z-0",
                  risk.bg
                )} 
                style={{ height: `${(sensor.level / 10) * 100}%` }}
              />

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div className={cn("p-3 rounded-2xl bg-white/5", risk.color)}>
                    <Droplets className="w-6 h-6" />
                  </div>
                  <div className={cn("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border", 
                    risk.color === 'text-emerald-500' ? 'border-emerald-500/20 bg-emerald-500/10' :
                    risk.color === 'text-amber-500' ? 'border-amber-500/20 bg-amber-500/10' :
                    'border-rose-500/20 bg-rose-500/10'
                  )}>
                    {risk.level}
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white mb-1">{sensor.name}</h3>
                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-4xl font-bold text-white tracking-tighter">{sensor.level.toFixed(1)}</span>
                  <span className="text-slate-500 font-medium">meters</span>
                </div>

                <div className="space-y-2 mb-6">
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
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <span>Water Level</span>
                    <span className={risk.color}>{sensor.level}m</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(sensor.level / 10) * 100}%` }}
                      className={cn("h-full rounded-full", risk.bg)}
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <TrendingUp className="w-3 h-3" />
                      <span>AI Prediction (2h)</span>
                    </div>
                    <span className={cn("text-xs font-bold", 
                      predictions[sensor.id]?.risk === 'Danger' ? 'text-rose-500' :
                      predictions[sensor.id]?.risk === 'Warning' ? 'text-amber-500' :
                      'text-emerald-500'
                    )}>
                      {predictions[sensor.id]?.predicted_level?.toFixed(2) || '...'}m ({predictions[sensor.id]?.risk || 'Calculating...'})
                    </span>
                  </div>
                  
                  {predictions[sensor.id]?.reasoning && (
                    <p className="text-[10px] text-slate-500 italic leading-tight">
                      "{predictions[sensor.id].reasoning}"
                    </p>
                  )}

                  {/* Sparkline */}
                  <div className="h-16 w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={history.filter(h => h.sensor_id === sensor.id).slice(-10)}>
                        <Area 
                          type="monotone" 
                          dataKey="level" 
                          stroke={risk.color === 'text-emerald-500' ? '#10b981' : risk.color === 'text-amber-500' ? '#f59e0b' : '#f43f5e'} 
                          fill={risk.color === 'text-emerald-500' ? '#10b981' : risk.color === 'text-amber-500' ? '#f59e0b' : '#f43f5e'} 
                          fillOpacity={0.1} 
                          strokeWidth={2} 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(sensor.level / 10) * 100}%` }}
                      className={cn("h-full rounded-full", risk.bg)}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Graph Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#121214] border border-white/5 rounded-3xl p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-white">Water Level Trends</h3>
              <p className="text-sm text-slate-500">Real-time sensor data stream</p>
            </div>
            <div className="flex gap-4">
              {sensorList.map(s => (
                <div key={s.id} className="flex items-center gap-2">
                  <div className={cn("w-2 h-2 rounded-full", 
                    s.id === 'dam' ? 'bg-emerald-500' : s.id === 'canal' ? 'bg-amber-500' : 'bg-indigo-500'
                  )} />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{s.name}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorDam" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCanal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorBridge" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  unit="m"
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1A1A1D', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="dam" stroke="#10b981" fillOpacity={1} fill="url(#colorDam)" strokeWidth={2} />
                <Area type="monotone" dataKey="canal" stroke="#f59e0b" fillOpacity={1} fill="url(#colorCanal)" strokeWidth={2} />
                <Area type="monotone" dataKey="bridge" stroke="#6366f1" fillOpacity={1} fill="url(#colorBridge)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#121214] border border-white/5 rounded-3xl p-8 flex flex-col">
          <h3 className="text-xl font-bold text-white mb-6">Recent Activity</h3>
          <div className="space-y-6 flex-1">
            {history.slice(0, 5).map((item, idx) => (
              <div key={idx} className="flex gap-4 items-start group">
                <div className="mt-1.5 w-2 h-2 rounded-full bg-emerald-500/50 group-hover:bg-emerald-500 transition-colors" />
                <div>
                  <p className="text-sm text-slate-300 font-medium">
                    {sensors[item.sensor_id]?.name} updated to <span className="text-white font-bold">{item.level}m</span>
                  </p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">
                    {format(new Date(item.timestamp), 'HH:mm:ss')}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-8 w-full py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-400 text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2">
            View Full Logs <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
