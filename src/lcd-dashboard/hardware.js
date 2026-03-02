import five from "johnny-five";
import createBoard from "#utilities/create-board";

// Module state
let board;

export async function initHardware({ lcdAddress = 0x27, buttonPin = 2 } = {}) {
  board = await createBoard({ repl: false });

  return new Promise((resolve, reject) => {
    const lcd = new five.LCD({
      controller: "PCF8574",
      address: lcdAddress,
      rows: 2,
      cols: 16,
    });

    const button = new five.Button({
      pin: buttonPin,
      isPullup: true,
    });

    board.on("error", reject);

    resolve({
      lcd,

      onButtonDown: (fn) => button.on("down", fn),

      clear: () => lcd.clear(),

      printLine: (row, text) => {
        lcd.cursor(row, 0).print(text.padEnd(16, " ").slice(0, 16));
      },
    });
  });
}
