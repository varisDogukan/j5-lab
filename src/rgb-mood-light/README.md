# RGB Mood Light

Control an RGB LED from the web UI, with AUTO_HUE and AUTO_LDR modes.

## BOM

- Arduino Uno (or compatible)
- RGB LED module (HW-479) or common-cathode RGB LED
- 3x 220-330 ohm resistors (if using a bare RGB LED)
- Push button
- 10k potentiometer
- LDR (photoresistor)
- 10k resistor (for LDR voltage divider)
- Piezo buzzer
- Breadboard
- Jumper wires

## Pin Mapping

| Component            | Pin | Notes                             |
| -------------------- | --- | --------------------------------- |
| RGB LED R            | D9  | PWM                               |
| RGB LED G            | D10 | PWM                               |
| RGB LED B            | D11 | PWM                               |
| RGB LED common (-)   | GND | Common ground (cathode)           |
| Button               | D2  | Internal pullup enabled           |
| Button               | GND | Connect other leg to ground       |
| Potentiometer wiper  | A0  | Analog input                      |
| Potentiometer side 1 | 5V  | Power                             |
| Potentiometer side 2 | GND | Ground                            |
| LDR divider junction | A1  | LDR to 5V, 10k to GND             |
| Piezo buzzer +       | D8  | Active buzzer output              |
| Piezo buzzer -       | GND | Common ground                     |

## Circuit Diagram

![Circuit Diagram](./assets/circuit.png)

## Project Structure

```
src/rgb-mood-light/
  assets/
    circuit.png
  public/
    client.js
    index.html
    style.css
  hardware.js
  server.js
  README.md
```

## Run

`npm run rgb-mood-light`

## Modes

- MANUAL: UI sliders and preset buttons set RGB directly.
- AUTO_LDR: LDR scales brightness based on ambient light.
- AUTO_HUE: Potentiometer sets hue, LDR sets brightness.

## Expected behavior

- Server starts at http://localhost:3000 and serves the UI.
- MANUAL enables the RGB sliders and preset buttons.
- AUTO_LDR keeps the current color but adjusts brightness from the LDR.
- AUTO_HUE uses the pot for hue and LDR for brightness.
- The hardware button cycles presets and plays a short beep.

## Troubleshooting

- Upload StandardFirmata in Arduino IDE before running.
- Update the COM port in `src/utilities/create-board.js` if the board is not detected.
- Confirm the RGB LED common pin is tied to GND and resistors are in place.
- Check the LDR divider wiring (LDR to 5V, resistor to GND, junction to A1).
