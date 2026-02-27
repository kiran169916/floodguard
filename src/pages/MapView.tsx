import React from 'react';
import { useFlood } from '../context/FloodContext';
import { motion } from 'motion/react';
import { Info, Waves, Droplets, MapPin, Mountain } from 'lucide-react';
import { getRiskLevel, cn } from '../lib/utils';

export default function MapView() {
  const { sensors } = useFlood();

  const areas = [
    { 
      id: 'dam', 
      x: '20%', 
      y: '30%', 
      name: 'Upper Dam Reservoir',
      icon: Mountain,
      img: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=200&h=200'
    },
    { 
      id: 'canal', 
      x: '50%', 
      y: '50%', 
      name: 'Central Sub-Canal',
      icon: Waves,
      img: 'https://images.unsplash.com/photo-1555621422-ebce2bb96dce?auto=format&fit=crop&w=200&h=200'
    },
    { 
      id: 'bridge', 
      x: '80%', 
      y: '70%', 
      name: 'Main City Bridge',
      icon: MapPin,
      img: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=200&h=200'
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight">Geospatial View</h2>
        <p className="text-slate-500 mt-1">Visual risk assessment across monitored zones.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 bg-[#121214] border border-white/5 rounded-[40px] p-8 relative min-h-[500px] overflow-hidden">
          {/* Abstract Map Background */}
          <svg className="absolute inset-0 w-full h-full opacity-20" viewBox="0 0 800 500">
            <path d="M0,100 Q200,50 400,150 T800,100" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="5,5" />
            <path d="M0,300 Q200,250 400,350 T800,300" fill="none" stroke="#10b981" strokeWidth="1" />
            <circle cx="200" cy="150" r="100" fill="#10b981" fillOpacity="0.05" />
            <circle cx="600" cy="350" r="150" fill="#10b981" fillOpacity="0.05" />
          </svg>

          {areas.map((area) => {
            const sensor = sensors[area.id];
            const risk = getRiskLevel(sensor?.level || 0, sensor?.elevation || 0);
            const Icon = area.icon;
            
            return (
              <motion.div
                key={area.id}
                className="absolute"
                style={{ left: area.x, top: area.y }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
              >
                <div className="relative group">
                  {/* Blinking Danger Effect */}
                  {risk.level === 'Danger' && (
                    <motion.div 
                      animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="absolute inset-0 bg-rose-500 rounded-full"
                    />
                  )}
                  
                  <div className={cn(
                    "relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl transition-all group-hover:scale-110 overflow-hidden border-2",
                    risk.level === 'Danger' ? "border-rose-500" : risk.level === 'Warning' ? "border-amber-500" : "border-emerald-500",
                    risk.bg
                  )}>
                    <div className="relative z-10 text-white">
                      <Icon className="w-7 h-7" />
                    </div>
                  </div>

                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-48 bg-[#1A1A1D] border border-white/10 rounded-2xl p-4 opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-20 shadow-2xl">
                    <h4 className="text-sm font-bold text-white mb-1">{area.name}</h4>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Status</span>
                      <span className={cn("text-[10px] font-bold uppercase", risk.color)}>{risk.level}</span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Level</span>
                      <span className="text-xs font-mono text-white">{sensor?.level.toFixed(2)}m</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="space-y-6">
          <div className="bg-[#121214] border border-white/5 rounded-3xl p-6">
            <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Risk Legend</h5>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                <span className="text-xs text-slate-300 font-medium">Safe Zone</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]" />
                <span className="text-xs text-slate-300 font-medium">Warning Zone</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
                <span className="text-xs text-slate-300 font-medium">Danger Zone</span>
              </div>
            </div>
          </div>

          <div className="bg-[#121214] border border-white/5 rounded-3xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Area Reports</h3>
            <div className="space-y-4">
              {areas.map(area => {
                const sensor = sensors[area.id];
                const risk = getRiskLevel(sensor?.level || 0, sensor?.elevation || 0);
                const Icon = area.icon;
                return (
                  <div key={area.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4">
                    <div className={cn("relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/10")}>
                      <img 
                        src={area.img} 
                        alt={area.name} 
                        className="absolute inset-0 w-full h-full object-cover opacity-60"
                        referrerPolicy="no-referrer"
                      />
                      <div className={cn("absolute inset-0 flex items-center justify-center bg-black/20", risk.color)}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{area.id}</p>
                      <p className="text-sm text-white font-medium mb-2">{area.name}</p>
                      <div className={cn("inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase", 
                        risk.color === 'text-emerald-500' ? 'bg-emerald-500/10 text-emerald-500' :
                        risk.color === 'text-amber-500' ? 'bg-amber-500/10 text-amber-500' :
                        'bg-rose-500/10 text-rose-500'
                      )}>
                        {risk.level}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-3xl p-6">
            <div className="flex items-center gap-2 text-indigo-400 mb-2">
              <Info className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Map Note</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Coordinates are based on virtual sensor placements. Real-world mapping integration available via API.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
