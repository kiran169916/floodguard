import React, { useState } from 'react';
import { useFlood } from '../context/FloodContext';
import { Sensor } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, RefreshCcw, Bell, Settings, Trash2, Terminal, CheckCircle, X } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Admin() {
  const { triggerAlert, resetSystem, sensors } = useFlood();
  const [manualMessage, setManualMessage] = useState('');
  const [selectedSensor, setSelectedSensor] = useState('dam');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleManualAlert = async () => {
    if (!manualMessage) return;
    await triggerAlert(selectedSensor, manualMessage);
    setManualMessage('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 5000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 relative">
      {/* Success Popup */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-8 right-8 z-[110] bg-emerald-500 text-white px-6 py-4 rounded-2xl shadow-2xl shadow-emerald-500/20 flex items-center gap-4 border border-white/20"
          >
            <div className="bg-white/20 p-2 rounded-xl">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold">Alert Broadcasted</p>
              <p className="text-xs opacity-90">Emergency message sent to all residents.</p>
            </div>
            <button onClick={() => setShowSuccess(false)} className="ml-4 hover:bg-white/10 p-1 rounded-lg transition-colors">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <header>
        <h2 className="text-3xl font-bold text-white tracking-tight">Command Center</h2>
        <p className="text-slate-500 mt-1">Administrative overrides and system maintenance.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Manual Alert Trigger */}
        <div className="bg-[#121214] border border-white/5 rounded-3xl p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-rose-500/20 text-rose-500 rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white">Manual Alert Broadcast</h3>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Target Sensor Zone</label>
              <select 
                value={selectedSensor}
                onChange={(e) => setSelectedSensor(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 transition-all"
              >
                {(Object.values(sensors) as Sensor[]).map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Alert Message</label>
              <textarea 
                value={manualMessage}
                onChange={(e) => setManualMessage(e.target.value)}
                placeholder="Enter emergency broadcast message..."
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500/50 transition-all min-h-[120px] resize-none"
              />
            </div>

            <button 
              onClick={handleManualAlert}
              disabled={!manualMessage}
              className="w-full bg-rose-500 hover:bg-rose-600 disabled:opacity-50 disabled:hover:bg-rose-500 text-white font-bold py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20"
            >
              <ShieldAlert className="w-5 h-5" /> Broadcast Emergency Alert
            </button>
          </div>
        </div>

        {/* System Controls */}
        <div className="space-y-8">
          <div className="bg-[#121214] border border-white/5 rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-emerald-500/20 text-emerald-500 rounded-xl">
                <Settings className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-white">System Maintenance</h3>
            </div>

            <div className="space-y-4">
              <button 
                onClick={resetSystem}
                className="w-full group flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all"
              >
                <div className="flex items-center gap-3">
                  <RefreshCcw className="w-5 h-5 text-slate-500 group-hover:text-rose-500 transition-colors" />
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-200">Reset All Data</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Clear history and alerts</p>
                  </div>
                </div>
                <Trash2 className="w-4 h-4 text-slate-600" />
              </button>

              <button className="w-full group flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/20 transition-all">
                <div className="flex items-center gap-3">
                  <Terminal className="w-5 h-5 text-slate-500 group-hover:text-emerald-500 transition-colors" />
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-200">System Diagnostics</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Run integrity check</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div className="bg-amber-500/5 border border-amber-500/10 rounded-3xl p-8">
            <h4 className="text-amber-400 font-bold mb-2 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" /> Security Notice
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Administrative actions are logged and tied to your session ID. Manual alerts will trigger real-time notifications to all connected clients and simulated SMS gateways.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
