import http from "http";
import express from "express";
import { Server } from "socket.io";
import { initHardware } from "./hardware.js";
import { clamp } from "../utilities/helper.js";
import path from "path";
import { fileURLToPath } from "url";

// Setup
const app = express();
const server = http.createServer(app);
const io = new Server(server);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, "public");
app.use(express.static(publicDir));

const PORT = process.env.PORT ?? 3000;

// Hardware + state
const hw = await initHardware();
let mode = "MANUAL"; // "MANUAL" | "AUTO_LDR"
let lastBrightness = 0;
let lastSentPot = 0;

// --- LDR (AUTO) ayarları ---
const LDR_THROTTLE_MS = 100;

// Karanlık/açıklık eşikleri (histerezis)
const DARK_ON = 700; // value >= 700 olunca "karanlık" say
const DARK_OFF = 600; // value <= 600 olunca "aydınlık" say

// Alarm ayarları
const ALARM_INTERVAL_MS = 3000;

// (Opsiyonel) smoothing: EMA
const USE_EMA = true;
const EMA_ALPHA = 0.2; // 0.1 daha yumuşak, 0.3 daha hızlı

let lastSentLdr = 0;
let inDark = false;
let lastAlarm = 0;
let ema = null;

// Helpers
function setBrightness255(value) {
  const n = Number(value);
  const clamped = clamp(n, 0, 255);
  lastBrightness = clamped;
  hw.setBrightness(clamped);
  io.emit("led:brightness", clamped);
}

// Hardware -> clients
hw.onButtonDown(() => {
  io.emit("button:down");
  hw.beep(988, 60); // B5 kısa bip
});
hw.onButtonUp(() => io.emit("button:up"));

hw.onPotData((value) => {
  const now = Date.now();
  if (now - lastSentPot < 100) return;
  lastSentPot = now;

  io.emit("pot:value", value);
});

// --- LDR event handler ---
hw.onLdrData((value) => {
  const now = Date.now();

  // 1) Throttle: UI'ya çok sık spam yapma
  if (now - lastSentLdr < LDR_THROTTLE_MS) return;
  lastSentLdr = now;

  // 2) UI'ya gönder (0..1023)
  io.emit("ldr:value", value);

  // 3) Sadece AUTO_LDR modda otomatik kontrol
  if (mode !== "AUTO_LDR") return;

  // 4) (Opsiyonel) EMA smoothing
  const v = USE_EMA
    ? ema === null
      ? (ema = value)
      : (ema = EMA_ALPHA * value + (1 - EMA_ALPHA) * ema)
    : value;

  // 5) LED parlaklık map (0..1023 -> 0..255)
  // Senin devrende: aydınlıkta değer düşük, karanlıkta değer yüksek
  // Bu yüzden value arttıkça brightness artsın (gece lambası davranışı)
  const brightness = Math.round((v / 1023) * 255);
  setBrightness255(brightness);

  // 6) Histerezisli "karanlık" tespiti (alarm için)
  if (!inDark && value >= DARK_ON) inDark = true;
  if (inDark && value <= DARK_OFF) inDark = false;

  // 7) Alarm (3 saniyede bir bip bip)
  if (inDark && now - lastAlarm > ALARM_INTERVAL_MS) {
    lastAlarm = now;
    hw.beep(660, 120);
    hw.beep(660, 120);
    io.emit("alarm", { active: true });
  } else {
    io.emit("alarm", { active: inDark });
  }
});

// Socket connections
io.on("connection", (socket) => {
  console.log("socket connected");

  socket.on("led:on", () => hw.setOn());
  socket.on("led:off", () => hw.setOff());

  socket.emit("mode", mode);
  socket.emit("led:brightness", lastBrightness);

  socket.on("mode:set", (next) => {
    mode = next === "AUTO" ? "AUTO" : "MANUAL";
    io.emit("mode", mode);
  });

  socket.on("mode:set", (next) => {
    mode = next === "AUTO_LDR" ? "AUTO_LDR" : "MANUAL";
    io.emit("mode", mode);
  });

  socket.on("led:brightness", (value) => {
    if (mode !== "MANUAL") return;
    setBrightness255(value);
  });

  socket.on("mode:set", (next) => {
    mode = next === "AUTO_LDR" ? "AUTO_LDR" : "MANUAL";
    io.emit("mode", mode);

    // mode feedback
    if (mode === "AUTO_LDR") {
      hw.melody(); // auto'ya geçince küçük success
    } else {
      hw.beep(440, 80); // manual'a geçince tek düşük bip
    }
  });

  socket.on("disconnect", () => console.log("socket disconnected"));
});

// Start server
server.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});
