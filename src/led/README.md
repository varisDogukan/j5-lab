# LED

Simple LED demo using Johnny-Five and PWM.

## BOM

- Arduino Uno (or compatible)
- LED
- 220-330 ohm resistor
- Breadboard
- Jumper wires

## Pin Mapping

| Component     | Pin | Notes                  |
| ------------- | --- | ---------------------- |
| LED (anode)   | D11 | Through resistor (PWM) |
| LED (cathode) | GND | Common ground          |

## Circuit Diagram

![Circuit Diagram](./assets/circuit.png)

## Run

`npm run led`

## Expected behavior

- LED turns on immediately.
- After ~2s it starts blinking every 500ms.
- After ~8s it switches to a pulse/fade.
- After ~14s it turns off and logs completion.

## Troubleshooting

- Upload StandardFirmata in Arduino IDE before running.
- Update the COM port in `src/utilities/create-board.js` if the board is not detected.
- Check LED polarity and resistor value.
- Make sure GND is shared between the board and the breadboard.
