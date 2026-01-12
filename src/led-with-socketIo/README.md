# LED with Socket.IO

Control an LED from a web UI while streaming button, potentiometer, and LDR inputs.

## BOM

- Arduino Uno (or compatible)
- LED
- 220-330 ohm resistor
- Push button
- 10k potentiometer
- LDR (photoresistor)
- 10k resistor (for LDR voltage divider)
- Piezo buzzer
- Breadboard
- Jumper wires

## Pin Mapping

| Component            | Pin | Notes                       |
| -------------------- | --- | --------------------------- |
| LED (anode)          | D11 | Through resistor (PWM)      |
| LED (cathode)        | GND | Common ground               |
| Button               | D2  | Internal pullup enabled     |
| Button               | GND | Connect other leg to ground |
| Potentiometer wiper  | A0  | Analog input                |
| Potentiometer side 1 | 5V  | Power                       |
| Potentiometer side 2 | GND | Ground                      |
| LDR divider junction | A1  | LDR to 5V, 10k to GND       |
| Piezo buzzer +       | D8  | Active buzzer output        |
| Piezo buzzer -       | GND | Common ground               |

## Circuit Diagram

![Circuit Diagram](./assets/circuit.png)

## Run

`npm run socket-led`

## Expected behavior

- Server starts at http://localhost:3000 and serves the UI.
- MANUAL mode enables the slider to set LED brightness.
- AUTO_LDR mode uses the LDR value to set brightness and trigger a periodic beep in dark.
- Button down/up and pot/ldr readings stream to the UI.
- On button press, a short beep plays.

## Troubleshooting

- Upload StandardFirmata in Arduino IDE before running.
- Update the COM port in `src/utilities/create-board.js` if the board is not detected.
- If the UI does not load, confirm the server is running and port 3000 is free.
- Check the LDR voltage divider wiring (LDR to 5V, resistor to GND, junction to A1).
- Verify the piezo polarity and D8 wiring.
