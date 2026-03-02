const socket = io();

const st = document.getElementById("st");
const pageEl = document.getElementById("page");
const uptimeSecEl = document.getElementById("uptimeSec");

socket.on("connect", () => (st.textContent = "connected ✅"));
socket.on("disconnect", () => (st.textContent = "disconnected ❌"));

socket.on("page", ({ name, uptimeSec }) => {
  pageEl.textContent = name;
  uptimeSecEl.textContent = uptimeSec;
});
