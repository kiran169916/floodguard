import React from 'react';
import { useFlood } from '../context/FloodContext';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, X, Bell, LayoutDashboard, Activity, Map as MapIcon, History, ShieldAlert } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { activeAlert, clearActiveAlert } = useFlood();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/monitoring', label: 'Monitoring', icon: Activity },
    { path: '/map', label: 'Map View', icon: MapIcon },
    { path: '/alerts', label: 'Alerts', icon: History },
    { path: '/admin', label: 'Admin', icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-200 font-sans selection:bg-emerald-500/30">
      {/* Top Banner Alert */}
      <AnimatePresence>
        {activeAlert && activeAlert.status === 'Danger' && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-rose-600 text-white py-2 px-4 flex items-center justify-between overflow-hidden sticky top-0 z-50 shadow-lg shadow-rose-900/20"
          >
            <div className="flex items-center gap-3 animate-pulse">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-bold tracking-wide uppercase text-sm">
                Critical Alert: {activeAlert.message}
              </span>
            </div>
            <button onClick={clearActiveAlert} className="hover:bg-white/20 p-1 rounded-full transition-colors">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row min-h-screen">
        {/* Sidebar */}
        <aside className="w-full md:w-64 bg-[#121214] border-r border-white/5 p-6 flex flex-col gap-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <ShieldAlert className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight">FloodGuard</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Early Warning System</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                    isActive 
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  )}
                >
                  <Icon className={cn("w-5 h-5", isActive ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-300")} />
                  <span className="font-medium text-sm">{item.label}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="active-pill"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-6 border-t border-white/5">
            <div className="bg-[#1A1A1D] rounded-2xl p-4 border border-white/5">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">System Status</span>
              </div>
              <p className="text-xs text-slate-300 font-medium">All Sensors Active</p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Global Alert Modal */}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#1A1A1D] border border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl shadow-black"
            >
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mx-auto",
                activeAlert.status === 'Danger' ? "bg-rose-500/20 text-rose-500" : "bg-amber-500/20 text-amber-500"
              )}>
                <Bell className="w-8 h-8 animate-bounce" />
              </div>
              <h2 className="text-2xl font-bold text-white text-center mb-2">System Alert</h2>
              <p className="text-slate-400 text-center mb-8 leading-relaxed">
                {activeAlert.message}
              </p>
              <div className="bg-black/20 rounded-2xl p-4 mb-8 border border-white/5">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-slate-500 uppercase tracking-wider font-bold">Sensor</span>
                  <span className="text-slate-200 font-mono">{activeAlert.sensor_id.toUpperCase()}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500 uppercase tracking-wider font-bold">Water Level</span>
                  <span className="text-rose-400 font-mono font-bold">{activeAlert.level}m</span>
                </div>
              </div>
              <button
                onClick={clearActiveAlert}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
              >
                Acknowledge Alert
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
