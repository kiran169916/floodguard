import React from 'react';
import { useFlood } from '../context/FloodContext';
import { motion } from 'motion/react';
import { Bell, ShieldAlert, MessageSquare, Download, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

export default function Alerts() {
  const { alerts } = useFlood();

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Alert History</h2>
          <p className="text-slate-500 mt-1">Comprehensive log of all system warnings and notifications.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-slate-300 font-bold text-sm transition-all">
          <Download className="w-4 h-4" /> Download Report (PDF)
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#121214] border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-rose-500/20 text-rose-500 rounded-xl">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">Critical Alerts</h3>
          </div>
          <p className="text-3xl font-bold text-white">{alerts.filter(a => a.status === 'Danger').length}</p>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">Total recorded</p>
        </div>
        <div className="bg-[#121214] border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-amber-500/20 text-amber-500 rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">Warnings</h3>
          </div>
          <p className="text-3xl font-bold text-white">{alerts.filter(a => a.status === 'Warning').length}</p>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">Total recorded</p>
        </div>
        <div className="bg-[#121214] border border-white/5 rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-500/20 text-emerald-500 rounded-xl">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">SMS Sent</h3>
          </div>
          <p className="text-3xl font-bold text-white">{alerts.length * 12}</p>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest">Simulated outreach</p>
        </div>
      </div>

      <div className="bg-[#121214] border border-white/5 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-bold text-white">Recent Logs</h3>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>Last 30 Days</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/[0.02] text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">Sensor</th>
                <th className="px-6 py-4">Level</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {alerts.length > 0 ? alerts.map((alert, idx) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={idx} 
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-4 text-xs text-slate-400 font-mono">
                    {format(new Date(alert.timestamp), 'MMM dd, HH:mm:ss')}
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-200 font-bold uppercase tracking-wider">
                    {alert.sensor_id}
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-200 font-mono">
                    {alert.level}m
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                      alert.status === 'Danger' ? "bg-rose-500/10 text-rose-500" : 
                      alert.status === 'Warning' ? "bg-amber-500/10 text-amber-500" :
                      "bg-emerald-500/10 text-emerald-500"
                    )}>
                      {alert.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-400">
                    {alert.message}
                  </td>
                </motion.tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic text-sm">
                    No alerts recorded in the current session.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simulated SMS Preview */}
      <div className="bg-[#1A1A1D] border border-white/10 rounded-3xl p-8">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-3">
          <MessageSquare className="w-5 h-5 text-emerald-500" />
          SMS Outreach Simulation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-black/40 rounded-2xl p-6 border border-white/5">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Latest SMS Broadcast</p>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  "FloodGuard: URGENT. Water levels at {alerts[0]?.sensor_id || 'Dam'} have reached {alerts[0]?.level || 'Safe'}m. Please follow evacuation protocols in Area A."
                </p>
                <p className="text-[10px] text-slate-500 mt-2">Sent to 1,240 residents • 2m ago</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center">
            <h4 className="font-bold text-white mb-2">Automated Alert System</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Our system automatically triggers SMS broadcasts to registered mobile numbers within a 5km radius of any sensor reporting 'Danger' levels. This ensures rapid response even without internet access.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
