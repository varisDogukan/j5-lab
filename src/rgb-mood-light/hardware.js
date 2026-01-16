import five from "johnny-five";
import createBoard from "../utilities/create-board.js";

// Hardware facade for server.js
export async function initHardware({
  rgbPins = { red: 9, green: 10, blue: 11 },
  potPin = "A0",
  ldrPin = "A1",
  buttonPin = 2,
} = {}) {
  const board = await createBoard({ repl: false });

  return new Promise((resolve, reject) => {
    // Output devices
    const rgb = new five.Led.RGB({ pins: rgbPins });
    rgb.on();
    rgb.color({ red: 0, green: 0, blue: 0 });

    const piezo = new five.Piezo(8);

    // Input devices
    const pot = new five.Sensor({ pin: potPin, freq: 50, threshold: 3 });
    const ldr = new five.Sensor({ pin: ldrPin, freq: 50, threshold: 3 });

    const button = new five.Button({
      pin: buttonPin,
      isPullup: true,
    });

    const clamp255 = (n) => Math.max(0, Math.min(255, Number(n) || 0));

    resolve({
      setColor: ({ r, g, b }) => {
        rgb.color({ red: clamp255(r), green: clamp255(g), blue: clamp255(b) });
      },
      off: () => rgb.off(),
      on: () => rgb.on(),

      onPotData: (fn) => pot.on("data", () => fn(pot.value)),
      onLdrData: (fn) => ldr.on("data", () => fn(ldr.value)),

      onButtonDown: (fn) => button.on("down", fn),
      beep: (freq = 880, ms = 80) => {
        piezo.frequency(freq, ms);
      },
    });

    board.on("error", reject);
  });
}
