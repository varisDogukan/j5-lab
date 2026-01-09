import createBoard from "../utilities/create-board.js";
import five from "johnny-five";

await createBoard({ port: "COM5" });

const led = new five.Led(11);
const pot = new five.Sensor({
  pin: "A0",
  freq: 50, // 50ms'de bir oku
  threshold: 2, // küçük jitter'ı filtrele
});

// Basit smoothing (moving average)
const windowSize = 8;
const buf = [];
const avg = () => Math.round(buf.reduce((a, b) => a + b, 0) / buf.length);

pot.on("data", () => {
  buf.push(pot.value);

  if (buf.length > windowSize) buf.shift();

  const smooth = avg(); // 0..1023
  const brightness = Math.round((smooth / 1023) * 255); // 0..255

  led.brightness(brightness);
});
