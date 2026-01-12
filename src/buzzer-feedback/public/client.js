const socket = io();

const st = document.getElementById("st");

const onBtn = document.getElementById("on");
const offBtn = document.getElementById("off");

const range = document.getElementById("b");
const bval = document.getElementById("bval");
const ledb = document.getElementById("ledb");
const bmode = document.getElementById("bmode");

const modeEl = document.getElementById("mode");
const manualBtn = document.getElementById("manual");
const autoBtn = document.getElementById("auto");

const btn = document.getElementById("btn");
const potEl = document.getElementById("pot");
const ldrEl = document.getElementById("ldr");

const alarmToggle = document.getElementById("alarmToggle");
const alarmEnabled = document.getElementById("alarmEnabled");
const inDark = document.getElementById("inDark");

socket.on("connect", () => (st.textContent = "connected ✅"));
socket.on("disconnect", () => (st.textContent = "disconnected ❌"));

onBtn.addEventListener("click", () => socket.emit("led:on"));
offBtn.addEventListener("click", () => socket.emit("led:off"));

manualBtn.addEventListener("click", () => socket.emit("mode:set", "MANUAL"));
autoBtn.addEventListener("click", () => socket.emit("mode:set", "AUTO_LDR"));

alarmToggle.addEventListener("click", () => socket.emit("alarm:toggle"));

// slider spam'i azalt
let raf = null;
range.addEventListener("input", () => {
  bval.textContent = range.value;

  if (raf) cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => {
    socket.emit("led:brightness", range.value);
  });
});

socket.on("mode", (m) => {
  modeEl.textContent = m;
  const isManual = m === "MANUAL";
  range.disabled = !isManual;
  bmode.textContent = isManual ? "" : "AUTO mode: slider locked";
});

socket.on("led:brightness", (b) => {
  ledb.textContent = b;
  range.value = String(b);
  bval.textContent = String(b);
});

socket.on("button:down", () => (btn.textContent = "DOWN"));
socket.on("button:up", () => (btn.textContent = "UP"));

socket.on("pot:value", (v) => (potEl.textContent = v));
socket.on("ldr:value", (v) => (ldrEl.textContent = v));

socket.on("alarm:state", ({ enabled, inDark: dark }) => {
  alarmEnabled.textContent = enabled ? "ON" : "OFF";
  inDark.textContent = dark ? "YES" : "NO";
});
