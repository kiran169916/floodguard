export interface Sensor {
  id: string;
  name: string;
  level: number;
  elevation: number;
  lastUpdate: string;
}

export interface SensorDataPoint {
  id: number;
  sensor_id: string;
  level: number;
  timestamp: string;
}

export interface Alert {
  id?: number;
  sensor_id: string;
  level: number;
  status: string;
  message: string;
  timestamp: string;
}

export type RiskLevel = 'Safe' | 'Warning' | 'Danger';

export interface Prediction {
  current: number;
  in1h: number;
  in2h: number;
  risk: RiskLevel;
}
