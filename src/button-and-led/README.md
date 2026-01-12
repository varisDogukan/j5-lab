# Button and LED

Toggle an LED with a push button using the board's internal pullup.

## BOM

- Arduino Uno (or compatible)
- LED
- 220-330 ohm resistor
- Push button
- Breadboard
- Jumper wires

## Pin Mapping

| Component     | Pin | Notes                       |
| ------------- | --- | --------------------------- |
| LED (anode)   | D11 | Through resistor            |
| LED (cathode) | GND | Common ground               |
| Button        | D2  | Internal pullup enabled     |
| Button        | GND | Connect other leg to ground |

## Circuit Diagram

![Circuit Diagram](./assets/circuit.png)

## Run

`npm run button-led`

## Expected behavior

- Pressing the button toggles the LED state.
- Console logs "LED ON" and "LED OFF" on each press.
- Button input uses internal pullup, so idle state is HIGH.

## Troubleshooting

- Upload StandardFirmata in Arduino IDE before running.
- Update the COM port in `src/utilities/create-board.js` if the board is not detected.
- Verify the button is wired between D2 and GND (no external resistor needed).
- Check LED polarity and resistor value.
