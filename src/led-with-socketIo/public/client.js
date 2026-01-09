const socket = io();

// DOM references
const st = document.getElementById("st");
const onBtn = document.getElementById("on");
const offBtn = document.getElementById("off");
const range = document.getElementById("b");
const val = document.getElementById("val");
const btn = document.getElementById("btn");
const potEl = document.getElementById("pot");
const modeEl = document.getElementById("mode");
const ledbEl = document.getElementById("ledb");
const autoBtn = document.getElementById("auto");
const manualBtn = document.getElementById("manual");
const ldrEl = document.getElementById("ldr");

// State
let rafId = null;

// Socket -> UI
socket.on("connect", () => (st.textContent = "connected"));
socket.on("disconnect", () => (st.textContent = "disconnected"));

socket.on("button:down", () => (btn.textContent = "DOWN"));
socket.on("button:up", () => (btn.textContent = "UP"));

socket.on("pot:value", (value) => {
  potEl.textContent = value;
});

socket.on("mode", (mode) => {
  modeEl.textContent = mode;

  const isManual = mode === "MANUAL";
  range.disabled = !isManual;
  range.title = isManual
    ? ""
    : "Slider disabled in AUTO (pot controls brightness)";
});

socket.on("led:brightness", (brightness) => {
  const value = String(brightness);
  ledbEl.textContent = value;
  range.value = value;
  val.textContent = value;
});

socket.on("ldr:value", (v) => {
  ldrEl.textContent = v;
});

// UI -> socket
onBtn.addEventListener("click", () => socket.emit("led:on"));
offBtn.addEventListener("click", () => socket.emit("led:off"));
autoBtn.addEventListener("click", () => socket.emit("mode:set", "AUTO"));
manualBtn.addEventListener("click", () => socket.emit("mode:set", "MANUAL"));
autoBtn.addEventListener("click", () => socket.emit("mode:set", "AUTO_LDR"));

range.addEventListener("input", () => {
  val.textContent = range.value;
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    socket.emit("led:brightness", range.value);
    rafId = null;
  });
});
