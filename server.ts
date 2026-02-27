import express from "express";
import "dotenv/config";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import db from "./src/lib/db.ts";

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = Number(process.env.PORT) || 10000;

  app.use(express.json());

  // In-memory state for sensors
  let sensors: Record<string, any> = {
    dam: { id: 'dam', name: 'Dam Sensor', level: 2.5, elevation: 5.0, lastUpdate: new Date().toISOString() },
    canal: { id: 'canal', name: 'Canal Sensor', level: 1.2, elevation: 1.5, lastUpdate: new Date().toISOString() },
    bridge: { id: 'bridge', name: 'Bridge Sensor', level: 0.8, elevation: 3.0, lastUpdate: new Date().toISOString() }
  };

  // Broadcast to all clients
  const broadcast = (data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  // API Routes
  app.get("/api/sensor-data", (req, res) => {
    const history = db.prepare('SELECT * FROM sensor_data ORDER BY timestamp DESC LIMIT 100').all();
    res.json({ current: sensors, history });
  });

  app.post("/api/update-sensor", (req, res) => {
    const { id, level } = req.body;
    if (sensors[id]) {
      sensors[id].level = parseFloat(level);
      sensors[id].lastUpdate = new Date().toISOString();
      
      // Save to DB
      db.prepare('INSERT INTO sensor_data (sensor_id, level) VALUES (?, ?)').run(id, level);
      
      // Check for alert based on elevation
      const floodDepth = sensors[id].level - sensors[id].elevation;
      
      if (floodDepth > 1.5) {
        const alert = {
          sensor_id: id,
          level,
          status: 'Danger',
          message: `Flood Alert! ${sensors[id].name} water level is ${floodDepth.toFixed(2)}m above land elevation!`,
          timestamp: new Date().toISOString()
        };
        db.prepare('INSERT INTO alerts (sensor_id, level, status, message) VALUES (?, ?, ?, ?)').run(id, level, 'Danger', alert.message);
        broadcast({ type: 'ALERT', data: alert });
      } else if (floodDepth > 0.5) {
        const alert = {
          sensor_id: id,
          level,
          status: 'Warning',
          message: `Warning: ${sensors[id].name} water level is rising above land elevation (${floodDepth.toFixed(2)}m).`,
          timestamp: new Date().toISOString()
        };
        db.prepare('INSERT INTO alerts (sensor_id, level, status, message) VALUES (?, ?, ?, ?)').run(id, level, 'Warning', alert.message);
        broadcast({ type: 'ALERT', data: alert });
      }

      broadcast({ type: 'SENSOR_UPDATE', data: sensors[id] });
      res.json({ success: true, sensor: sensors[id] });
    } else {
      res.status(404).json({ error: "Sensor not found" });
    }
  });

  app.get("/api/alerts", (req, res) => {
    const alerts = db.prepare('SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 50').all();
    res.json(alerts);
  });

  app.post("/api/predict-risk", async (req, res) => {
    const { sensor_id, levels } = req.body;
    
    // Simple logic fallback
    const last = levels[levels.length - 1] || 0;
    const prev = levels[levels.length - 2] || last;
    const rate = last - prev;
    const predicted = last + (rate * 4); // 1 hour prediction

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey !== "") {
        const { GoogleGenAI } = await import("@google/genai");
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Analyze these water levels for sensor ${sensor_id}: ${levels.join(', ')}. 
          Current level is ${last}m. Rate of change is ${rate}m/interval. 
          Predict the risk (Safe, Warning, Danger) for the next 2 hours and provide a 1-sentence reasoning. 
          Return JSON format: {"risk": "...", "reasoning": "...", "predicted_level": ...}`
        });
        
        const text = response.text || "{}";
        const jsonMatch = text.match(/\{.*\}/s);
        if (jsonMatch) {
          const result = JSON.parse(jsonMatch[0]);
          return res.json(result);
        }
      }
    } catch (error) {
      console.error("Gemini prediction failed", error);
    }

    // Fallback response
    res.json({
      risk: predicted > 6 ? "Danger" : predicted > 3 ? "Warning" : "Safe",
      predicted_level: predicted,
      reasoning: "Based on current rate of change trends."
    });
  });

  app.post("/api/trigger-alert", (req, res) => {
    const { sensor_id, message } = req.body;
    const alert = {
      sensor_id,
      level: sensors[sensor_id]?.level || 0,
      status: 'Manual',
      message,
      timestamp: new Date().toISOString()
    };
    db.prepare('INSERT INTO alerts (sensor_id, level, status, message) VALUES (?, ?, ?, ?)').run(sensor_id, alert.level, 'Manual', message);
    broadcast({ type: 'ALERT', data: alert });
    res.json({ success: true });
  });

  app.post("/api/reset", (req, res) => {
    db.prepare('DELETE FROM sensor_data').run();
    db.prepare('DELETE FROM alerts').run();
    sensors = {
      dam: { id: 'dam', name: 'Dam Sensor', level: 2.5, elevation: 5.0, lastUpdate: new Date().toISOString() },
      canal: { id: 'canal', name: 'Canal Sensor', level: 1.2, elevation: 1.5, lastUpdate: new Date().toISOString() },
      bridge: { id: 'bridge', name: 'Bridge Sensor', level: 0.8, elevation: 3.0, lastUpdate: new Date().toISOString() }
    };
    broadcast({ type: 'RESET', data: sensors });
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }


  server.listen(PORT, "0.0.0.0", () => {
console.log("Server running on port", PORT);
});
}
startServer();
