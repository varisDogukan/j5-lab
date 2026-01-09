import createBoard from "../utilities/create-board.js";
import five from "johnny-five";

const board = await createBoard({ port: "COM5" });

const led = new five.Led(11);

// 1) Test: LED sürekli yansın
led.on();

// 2 saniye sonra blink'e geç
board.wait(2000, () => {
  led.blink(500); // 0.5 sn aralıkla yan/sön
});

// 6 saniye sonra blink'e geç
board.wait(8000, () => {
  led.stop().pulse(1000); //yumuşak art/azal
});

// 14 saniye sonra blink'e geç
board.wait(14000, () => {
  led.stop().off();

  console.log("LED demo bitti ✅");
});
