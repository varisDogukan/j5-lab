import http from "http";
import express from "express";
import { Server } from "socket.io";
import { initHardware } from "./hardware.js";
import { getPublicDir } from "#utilities/helper";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(getPublicDir(import.meta.url)));

const PORT = process.env.PORT ?? 3000;

const hw = await initHardware({
  lcdAddress: 0x27, // çoğu modül 0x27, olmazsa 0x3F deneriz
  buttonPin: 2,
});

// ---------------- STATE ----------------

let page = 0;
const startTime = Date.now();

const PAGES = ["STATUS", "UPTIME"];

// Flicker önlemek için son yazılanları tutacağız
let lastRender = ["", ""];

function renderLCD() {
  const uptimeSec = Math.floor((Date.now() - startTime) / 1000);

  let line1 = "";
  let line2 = "";

  if (page === 0) {
    line1 = "LCD DASHBOARD";
    line2 = "Page: STATUS";
  }

  if (page === 1) {
    line1 = "Uptime:";
    line2 = `${uptimeSec}s`;
  }

  // sadece değişen satırı yaz
  if (lastRender[0] !== line1) {
    hw.printLine(0, line1);
    lastRender[0] = line1;
  }

  if (lastRender[1] !== line2) {
    hw.printLine(1, line2);
    lastRender[1] = line2;
  }

  io.emit("page", { page, name: PAGES[page], uptimeSec: `${uptimeSec}s` });
}

// ---------------- BUTTON ----------------

hw.onButtonDown(() => {
  page = (page + 1) % PAGES.length;
  renderLCD();
});

// ---------------- LOOP ----------------

// uptime sayfası için sürekli update
setInterval(() => {
  if (page === 1) renderLCD();
}, 1000);

// initial render
renderLCD();

// ---------------- SOCKET ----------------

io.on("connection", (socket) => {
  socket.emit("page", { page, name: PAGES[page] });
});

server.listen(PORT, () => {
  console.log(`✅ lcd-dashboard running: http://localhost:${PORT}`);
});
