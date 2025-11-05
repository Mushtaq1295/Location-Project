// server.js
import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }, // dev only; lock this down in production
});

app.use(cors());
app.use(express.json());

// Serve static viewer/tracker pages from "public" folder
app.use(express.static(path.join(__dirname, "public")));

// Store last known location
let fatherLocation = { lat: null, lng: null, speed: null, ts: null };

// Endpoint to update location (called by father's phone)
app.post("/update-location", (req, res) => {
  // Defensive parsing: convert strings to numbers if necessary
  let { lat, lng, speed } = req.body;

  if (lat == null || lng == null) {
    console.warn("[POST] /update-location missing lat/lng", req.body);
    return res.status(400).json({ success: false, error: "lat and lng required" });
  }

  lat = Number(lat);
  lng = Number(lng);
  speed = speed == null ? null : Number(speed);

  fatherLocation = { lat, lng, speed, ts: Date.now() };
  console.log("[POST] /update-location", fatherLocation, "from", req.ip);

  // Emit to all connected socket clients
  io.emit("locationUpdate", fatherLocation);

  res.json({ success: true });
});

app.get("/last-location", (req, res) => {
  res.json(fatherLocation);
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Listen on all interfaces so phone can reach (0.0.0.0)
const PORT = process.env.PORT || 5000;
server.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
