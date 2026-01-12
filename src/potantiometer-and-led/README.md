# Potentiometer and LED

Adjust LED brightness with a potentiometer read on A0.

## BOM

- Arduino Uno (or compatible)
- LED
- 220-330 ohm resistor
- 10k potentiometer
- Breadboard
- Jumper wires

## Pin Mapping

| Component            | Pin | Notes                  |
| -------------------- | --- | ---------------------- |
| LED (anode)          | D11 | Through resistor (PWM) |
| LED (cathode)        | GND | Common ground          |
| Potentiometer wiper  | A0  | Analog input           |
| Potentiometer side 1 | 5V  | Power                  |
| Potentiometer side 2 | GND | Ground                 |

## Circuit Diagram

![Circuit Diagram](./assets/circuit.png)

## Run

`npm run pot-led`

## Expected behavior

- Turning the potentiometer smoothly changes LED brightness.
- Readings are smoothed before mapping to PWM.

## Troubleshooting

- Upload StandardFirmata in Arduino IDE before running.
- Update the COM port in `src/utilities/create-board.js` if the board is not detected.
- Confirm the potentiometer wiper is connected to A0.
- Check LED polarity and resistor value.
