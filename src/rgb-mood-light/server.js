import http from "http";
import express from "express";
import { Server } from "socket.io";
import { initHardware } from "./hardware.js";
import { getPublicDir, clamp, hsvToRgb } from "../utilities/helper.js";

// Server + Socket.IO setup
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(getPublicDir(import.meta.url)));

const PORT = process.env.PORT ?? 3000;

// State + presets
let mode = "MANUAL"; // MANUAL | AUTO_LDR | AUTO_HUE

let lastPot = 0; // 0..1023
let lastLdr = 0; // 0..1023
let hue = 0; // 0..360
let brightness01 = 0.5; // 0..1

const PRESETS = [
  { name: "Warm", h: 30, s: 1 },
  { name: "Cool", h: 200, s: 1 },
  { name: "Night", h: 240, s: 0.6 },
  { name: "Party", h: 300, s: 1 },
];

let presetIndex = 0;

// Hardware init
const hw = await initHardware({
  // HW-479 icin onerilen PWM pinleri:
  // R -> D9, G -> D10, B -> D11, "-" -> GND
  rgbPins: { red: 9, green: 10, blue: 11 },
});

let color = { r: 0, g: 0, b: 0 };

// Clamp + broadcast RGB color
function setColor(next) {
  color = {
    r: clamp(next.r, 0, 255),
    g: clamp(next.g, 0, 255),
    b: clamp(next.b, 0, 255),
  };

  hw.on();
  hw.setColor(color);
  io.emit("rgb:state", color);
}

// Hardware events
hw.onButtonDown(() => {
  presetIndex = (presetIndex + 1) % PRESETS.length;
  const preset = PRESETS[presetIndex];

  hue = preset.h;

  // Mevcut brightness ile yeni rengi uygula.
  const rgb = hsvToRgb(hue, preset.s, brightness01);
  hw.on();
  hw.setColor(rgb);

  io.emit("preset:change", {
    index: presetIndex,
    name: preset.name,
    hue,
  });

  // Sesli feedback.
  hw.beep(880, 70);
});

hw.onPotData((value) => {
  lastPot = value;
  hue = Math.round((value / 1023) * 360);

  io.emit("pot:value", value);
  io.emit("hue:value", hue);

  if (mode !== "AUTO_HUE") return;

  const rgb = hsvToRgb(hue, 1, brightness01);
  hw.on();
  hw.setColor(rgb);
  io.emit("rgb:state", rgb);
});

hw.onLdrData((value) => {
  if (mode === "AUTO_LDR") {
    // Aydinlik: ~300 | Karanlik: ~900+
    const brightness = Math.max(0.1, Math.min(1, value / 1023));

    const scaled = {
      r: Math.round(color.r * brightness),
      g: Math.round(color.g * brightness),
      b: Math.round(color.b * brightness),
    };

    hw.setColor(scaled);
    io.emit("rgb:auto", { brightness });

    return;
  }

  if (mode !== "AUTO_HUE") return;

  lastLdr = value;
  io.emit("ldr:value", value);

  // Min brightness: tamamen sonmesin.
  const minB = 0.08;
  const maxB = 1;

  // Karanlikta (yuksek deger) => daha parlak.
  brightness01 = minB + (value / 1023) * (maxB - minB);

  io.emit("brightness:value", brightness01);

  const rgb = hsvToRgb(hue, 1, brightness01);

  hw.on();
  hw.setColor(rgb);
  io.emit("rgb:state", rgb);
});

// Socket events
io.on("connection", (socket) => {
  console.log("socket connected");
  socket.emit("rgb:state", color);

  socket.on("rgb:set", (next) => {
    setColor(next);
  });

  socket.on("rgb:off", () => {
    color = { r: 0, g: 0, b: 0 };
    hw.setColor(color);
    hw.off();
    io.emit("rgb:state", color);
  });

  socket.on("mode:set", (next) => {
    if (next === "AUTO_HUE") mode = "AUTO_HUE";
    else if (next === "AUTO_LDR") mode = "AUTO_LDR";
    else mode = "MANUAL";

    io.emit("mode", mode);
  });

  socket.on("disconnect", () => console.log("socket disconnected"));
});

// Start server
server.listen(PORT, () => {
  console.log(`rgb-mood-light running: http://localhost:${PORT}`);
});
