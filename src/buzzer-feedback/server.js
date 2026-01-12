import http from "http";
import express from "express";
import { Server } from "socket.io";
import { initHardware } from "./hardware.js";
import { clamp } from "../utilities/helper.js";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));

const PORT = process.env.PORT ?? 3000;

// --- init hw ---
const hw = await initHardware({
  ledPin: 11,
  buttonPin: 2,
  potPin: "A0",
  ldrPin: "A1",
  piezoPin: 8,
});

// --- state ---
let mode = "MANUAL"; // "MANUAL" | "AUTO_LDR"
let alarmEnabled = true;

let lastBrightness = 0;

function setBrightness255(v) {
  const n = Number(v);
  const clamped = clamp(n, 0, 255);
  lastBrightness = clamped;
  hw.setBrightness(clamped);
  io.emit("led:brightness", clamped);
}

// --- Button -> UI + beep ---
hw.onButtonDown(() => {
  io.emit("button:down");
  hw.beep(988, 60);
});
hw.onButtonUp(() => io.emit("button:up"));

// --- Pot -> UI only (manual slider zaten var, pot'u sadece göstergede kullanıyoruz) ---
let lastPotSent = 0;
hw.onPotData((value) => {
  const now = Date.now();
  if (now - lastPotSent < 100) return;
  lastPotSent = now;
  io.emit("pot:value", value);
});

// --- LDR -> UI + AUTO control + alarm ---
const LDR_THROTTLE_MS = 100;

// Senin ölçümlere göre: aydınlık ~300-400, karanlık ~900+
// => karanlık = value yüksek
const DARK_ON = 700;
const DARK_OFF = 600;

const ALARM_INTERVAL_MS = 3000;

// Smoothing (EMA)
const USE_EMA = true;
const EMA_ALPHA = 0.2;

let lastLdrSent = 0;
let inDark = false;
let lastAlarm = 0;
let ema = null;

hw.onLdrData((value) => {
  const now = Date.now();
  if (now - lastLdrSent < LDR_THROTTLE_MS) return;
  lastLdrSent = now;

  io.emit("ldr:value", value);

  if (mode === "AUTO_LDR") {
    const v = USE_EMA
      ? ema === null
        ? (ema = value)
        : (ema = EMA_ALPHA * value + (1 - EMA_ALPHA) * ema)
      : value;

    // Gece lambası: karanlıkta brightness artsın
    // Night mode clamp (min 10)
    const minB = 10;
    const maxB = 255;

    const brightness = Math.round((v / 1023) * (maxB - minB) + minB);
    setBrightness255(brightness);

    // Alarm için karanlık tespiti (histerezis)
    if (!inDark && value >= DARK_ON) inDark = true;
    if (inDark && value <= DARK_OFF) inDark = false;

    // Alarm (bip bip)
    if (alarmEnabled && inDark && now - lastAlarm > ALARM_INTERVAL_MS) {
      lastAlarm = now;
      hw.beep(660, 120);
      hw.beep(660, 120);
    }

    io.emit("alarm:state", { enabled: alarmEnabled, inDark });
  }
});

io.on("connection", (socket) => {
  console.log("🔌 socket connected");

  // initial sync
  socket.emit("mode", mode);
  socket.emit("led:brightness", lastBrightness);
  socket.emit("alarm:state", { enabled: alarmEnabled, inDark });

  // led direct controls
  socket.on("led:on", () => hw.setOn());
  socket.on("led:off", () => hw.setOff());

  socket.on("led:brightness", (value) => {
    if (mode !== "MANUAL") return;
    setBrightness255(value);
  });

  // mode
  socket.on("mode:set", (next) => {
    mode = next === "AUTO_LDR" ? "AUTO_LDR" : "MANUAL";
    io.emit("mode", mode);

    // sound feedback
    if (mode === "AUTO_LDR") hw.melodyAuto();
    else hw.beep(440, 80);
  });

  // alarm toggle
  socket.on("alarm:toggle", () => {
    alarmEnabled = !alarmEnabled;
    io.emit("alarm:state", { enabled: alarmEnabled, inDark });
    hw.beep(alarmEnabled ? 784 : 330, 80);
  });

  socket.on("disconnect", () => console.log("❌ socket disconnected"));
});

server.listen(PORT, () => {
  console.log(`✅ buzzer-feedback running: http://localhost:${PORT}`);
});
