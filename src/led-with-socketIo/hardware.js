import five from "johnny-five";
import createBoard from "../utilities/create-board.js";
import { clamp } from "../utilities/helper.js";

// Module state
let board;
let led;

export async function initHardware({
  ledPin = 11,
  buttonPin = 2,
  potPin = "A0",
} = {}) {
  board = await createBoard({ repl: false });

  return new Promise((resolve, reject) => {
    // Hardware instances
    led = new five.Led(ledPin);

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
      pin: "A1",
      freq: 50,
      threshold: 3,
    });

    const piezo = new five.Piezo(8);

    led.off();

    board.on("error", reject);

    // Public API
    resolve({
      setOn: () => led.on(),
      setOff: () => led.off(),
      setBrightness: (value) => {
        const n = Number(value);
        const clamped = clamp(n, 0, 255);
        led.brightness(clamped);
      },

      onButtonDown: (fn) => button.on("down", fn),
      onButtonUp: (fn) => button.on("up", fn),

      onPotData: (fn) => pot.on("data", () => fn(pot.value)),

      onLdrData: (fn) => ldr.on("data", () => fn(ldr.value)),

      beep: (freq = 880, ms = 80) => {
        piezo.frequency(freq, ms);
      },
      melody: () => {
        // küçük "success" melodisi
        piezo.play({
          song: [
            ["C5", 1 / 8],
            ["E5", 1 / 8],
            ["G5", 1 / 8],
            ["C6", 1 / 4],
          ],
          tempo: 120,
        });
      },
    });
  });
}
