import createBoard from "../utilities/create-board.js";
import five from "johnny-five";

await createBoard({ port: "COM5" });

const led = new five.Led(11);
const button = new five.Button({
  pin: 2,
  isPullup: true,
});

let isLedOn = false;

button.on("press", () => {
  isLedOn = !isLedOn;

  if (isLedOn) {
    led.on();

    console.log("LED ON");
  } else {
    led.off();

    console.log("LED OFF");
  }
});
