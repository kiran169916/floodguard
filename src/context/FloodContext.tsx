import API_URL from "../api";
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Sensor, Alert, SensorDataPoint } from '../types';

interface FloodContextType {
  sensors: Record<string, Sensor>;
  history: SensorDataPoint[];
  alerts: Alert[];
  updateSensor: (id: string, level: number) => Promise<void>;
  triggerAlert: (sensorId: string, message: string) => Promise<void>;
  resetSystem: () => Promise<void>;
  activeAlert: Alert | null;
  clearActiveAlert: () => void;
}

const FloodContext = createContext<FloodContextType | undefined>(undefined);

export function FloodProvider({ children }: { children: React.ReactNode }) {
  const [sensors, setSensors] = useState<Record<string, Sensor>>({});
  const [history, setHistory] = useState<SensorDataPoint[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activeAlert, setActiveAlert] = useState<Alert | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [sensorRes, alertRes] = await Promise.all([
  fetch(`${API_URL}/api/sensor-data`),
fetch(`${API_URL}/api/alerts`)
]);

const sensorData = await sensorRes.json();
const alertData = await alertRes.json();

setSensors(sensorData.current);
setHistory(sensorData.history);
setAlerts(alertData);


} catch (error) {
console.error('Failed to fetch data', error);
}fetch(`${API_URL}/api/sensor-data`),
fetch(`${API_URL}/api/alerts`)
  }, []);

  useEffect(() => {
    fetchData();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}`);

    socket.onmessage = (event) => {
      const { type, data } = JSON.parse(event.data);
      
      if (type === 'SENSOR_UPDATE') {
        setSensors(prev => ({ ...prev, [data.id]: data }));
        setHistory(prev => [{ ...data, sensor_id: data.id, timestamp: new Date().toISOString() }, ...prev].slice(0, 100));
      } else if (type === 'ALERT') {
        setAlerts(prev => [data, ...prev]);
        setActiveAlert(data);
        if (data.status === 'Danger') {
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/994/994-preview.mp3');
          audio.play().catch(() => {});
        }
      } else if (type === 'RESET') {
        setSensors(data);
        setHistory([]);
        setAlerts([]);
      }
    };

    return () => socket.close();
  } , [fetchData]);

  const updateSensor = async (id: string, level: number) => {
    await fetch(`${API_URL}/api/update-sensor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, level })
    });
  };

  const triggerAlert = async (sensor_id: string, message: string) => {
    await fetch('${API_URL}/api/trigger-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sensor_id, message })
    });
  };

  const resetSystem = async () => {
    await fetch('${API_URL}/api/reset', { method: 'POST' });
  };

  return (
    <FloodContext.Provider value={{ 
      sensors, history, alerts, updateSensor, triggerAlert, resetSystem, 
      activeAlert, clearActiveAlert: () => setActiveAlert(null) 
    }}>
      {children}
    </FloodContext.Provider>
  );
}

export function useFlood() {
  const context = useContext(FloodContext);
  if (!context) throw new Error('useFlood must be used within a FloodProvider');
  return context;
}
