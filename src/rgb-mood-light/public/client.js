const socket = io();

// DOM references
const st = document.getElementById("st");

const r = document.getElementById("r");
const g = document.getElementById("g");
const b = document.getElementById("b");

const rv = document.getElementById("rv");
const gv = document.getElementById("gv");
const bv = document.getElementById("bv");

const preview = document.getElementById("preview");
const offBtn = document.getElementById("off");

const hueBtn = document.getElementById("hue");
const modeEl = document.getElementById("mode");
const hueVal = document.getElementById("hueVal");
const brVal = document.getElementById("brVal");
const potVal = document.getElementById("potVal");
const ldrVal = document.getElementById("ldrVal");

const presetName = document.getElementById("presetName");

const presets = {
  red: { r: 255, g: 0, b: 0 },
  green: { r: 0, g: 255, b: 0 },
  blue: { r: 0, g: 0, b: 255 },
  white: { r: 255, g: 255, b: 255 },
  warm: { r: 255, g: 110, b: 20 },
};

// Socket status
socket.on("connect", () => (st.textContent = "connected"));
socket.on("disconnect", () => (st.textContent = "disconnected"));

// UI helpers
function setUI({ r: R, g: G, b: B }) {
  r.value = String(R);
  g.value = String(G);
  b.value = String(B);

  rv.textContent = String(R);
  gv.textContent = String(G);
  bv.textContent = String(B);

  preview.style.background = `rgb(${R}, ${G}, ${B})`;
}

function emitFromSliders() {
  const next = {
    r: Number(r.value),
    g: Number(g.value),
    b: Number(b.value),
  };
  socket.emit("rgb:set", next);
}

// Throttle slider spam with a single RAF
let raf = null;
[r, g, b].forEach((el) => {
  el.addEventListener("input", () => {
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => emitFromSliders());
  });
});

// Preset buttons
document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.getAttribute("data-preset");
    const next = presets[key];
    socket.emit("rgb:set", next);
  });
});

offBtn.addEventListener("click", () => socket.emit("rgb:off"));

// Server -> UI updates
socket.on("rgb:state", (state) => setUI(state));

hueBtn.addEventListener("click", () => socket.emit("mode:set", "AUTO_HUE"));

socket.on("mode", (m) => {
  modeEl.textContent = m;
  const isManual = m === "MANUAL";
  r.disabled = !isManual;
  g.disabled = !isManual;
  b.disabled = !isManual;
});

socket.on("pot:value", (v) => (potVal.textContent = v));
socket.on("ldr:value", (v) => (ldrVal.textContent = v));
socket.on("hue:value", (h) => (hueVal.textContent = h));
socket.on("brightness:value", (br) => (brVal.textContent = br.toFixed(2)));

socket.on("preset:change", ({ name }) => {
  presetName.textContent = name;
});
