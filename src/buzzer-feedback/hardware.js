import five from "johnny-five";
import createBoard from "../utilities/create-board.js";

export async function initHardware({
  ledPin = 11,
  buttonPin = 2,
  potPin = "A0",
  ldrPin = "A1",
  piezoPin = 8,
} = {}) {
  const board = await createBoard({ repl: false });

  return new Promise((resolve, reject) => {
    // Hardware instances
    const led = new five.Led(ledPin);

    const button = new five.Button({
      pin: buttonPin,
      isPullup: true,
    });

    const pot = new five.Sensor({
      pin: potPin,
      freq: 50,
      threshold: 3,
    });

    const ldr = new five.Sensor({
      pin: ldrPin,
      freq: 50,
      threshold: 3,
    });

    const piezo = new five.Piezo(piezoPin);

    resolve({
      // LED
      setOn: () => led.on(),
      setOff: () => led.off(),
      setBrightness: (v) => {
        const n = Number(v);
        const clamped = Math.max(0, Math.min(255, n));
        led.brightness(clamped);
      },

      // Button
      onButtonDown: (fn) => button.on("down", fn),
      onButtonUp: (fn) => button.on("up", fn),

      // Sensors
      onPotData: (fn) => pot.on("data", () => fn(pot.value)),
      onLdrData: (fn) => ldr.on("data", () => fn(ldr.value)),

      // Sound
      beep: (freq = 880, ms = 80) => piezo.frequency(freq, ms),
      melodyAuto: () =>
        piezo.play({
          song: [
            ["C5", 1 / 8],
            ["E5", 1 / 8],
            ["G5", 1 / 8],
            ["C6", 1 / 4],
          ],
          tempo: 120,
        }),
    });

    board.on("error", reject);
  });
}
