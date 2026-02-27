import express from "express";
import "dotenv/config";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import cors from "cors";
import db from "./src/lib/db"; // ✅ removed .ts extension

const PORT = process.env.PORT || 3000;

async function startServer() {

  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });

  app.use(cors());
  app.use(express.json());

  // Sensor state
  let sensors: Record<string, any> = {

    dam: {
      id: "dam",
      name: "Dam Sensor",
      level: 2.5,
      elevation: 5.0,
      lastUpdate: new Date().toISOString()
    },

    canal: {
      id: "canal",
      name: "Canal Sensor",
      level: 1.2,
      elevation: 1.5,
      lastUpdate: new Date().toISOString()
    },

    bridge: {
      id: "bridge",
      name: "Bridge Sensor",
      level: 0.8,
      elevation: 3.0,
      lastUpdate: new Date().toISOString()
    }

  };

  // Broadcast function
  function broadcast(data: any) {

    wss.clients.forEach((client) => {

      if (client.readyState === WebSocket.OPEN) {

        client.send(JSON.stringify(data));

      }

    });

  }

  // GET sensor data
  app.get("/api/sensor-data", (req, res) => {

    try {

      const history = db
        .prepare(
          "SELECT * FROM sensor_data ORDER BY timestamp DESC LIMIT 100"
        )
        .all();

      res.json({

        current: sensors,
        history

      });

    } catch (error) {

      res.status(500).json({ error: "Database error" });

    }

  });

  // Update sensor
  app.post("/api/update-sensor", (req, res) => {

    try {

      const { id, level } = req.body;

      if (!sensors[id]) {

        return res.status(404).json({
          error: "Sensor not found"
        });

      }

      const numericLevel = parseFloat(level);

      sensors[id].level = numericLevel;
      sensors[id].lastUpdate = new Date().toISOString();

      db.prepare(
        "INSERT INTO sensor_data (sensor_id, level) VALUES (?, ?)"
      ).run(id, numericLevel);

      const floodDepth =
        numericLevel - sensors[id].elevation;

      let alert = null;

      if (floodDepth > 1.5) {

        alert = {

          sensor_id: id,
          level: numericLevel,
          status: "Danger",
          message: `Flood Alert at ${sensors[id].name}`,
          timestamp: new Date().toISOString()

        };

      } else if (floodDepth > 0.5) {

        alert = {

          sensor_id: id,
          level: numericLevel,
          status: "Warning",
          message: `Warning at ${sensors[id].name}`,
          timestamp: new Date().toISOString()

        };

      }

      if (alert) {

        db.prepare(
          "INSERT INTO alerts (sensor_id, level, status, message) VALUES (?, ?, ?, ?)"
        ).run(
          alert.sensor_id,
          alert.level,
          alert.status,
          alert.message
        );

        broadcast({

          type: "ALERT",
          data: alert

        });

      }

      broadcast({

        type: "SENSOR_UPDATE",
        data: sensors[id]

      });

      res.json({

        success: true,
        sensor: sensors[id]

      });

    } catch (error) {

      res.status(500).json({
        error: "Update failed"
      });

    }

  });

  // Alerts API
  app.get("/api/alerts", (req, res) => {

    try {

      const alerts = db.prepare(
        "SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 50"
      ).all();

      res.json(alerts);

    } catch {

      res.status(500).json({
        error: "Error fetching alerts"
      });

    }

  });

  // Reset
  app.post("/api/reset", (req, res) => {

    db.prepare("DELETE FROM sensor_data").run();

    db.prepare("DELETE FROM alerts").run();

    broadcast({
      type: "RESET"
    });

    res.json({
      success: true
    });

  });

  // Vite dev
  if (process.env.NODE_ENV !== "production") {

    const vite = await createViteServer({

      server: {

        middlewareMode: true

      }

    });

    app.use(vite.middlewares);

  }

  else {

    app.use(express.static("dist"));

    app.get("*", (req, res) => {

      res.sendFile("index.html", {

        root: "dist"

      });

    });

  }

  server.listen(PORT, () => {

    console.log(
      `Server running on http://localhost:${PORT}`
    );

  });

}

startServer();