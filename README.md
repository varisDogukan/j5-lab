# j5-lab

Johnny-Five + Arduino examples for basic IO and a Socket.IO web UI.

## Gereksinimler

- Node.js 18+ (LTS)
- Arduino IDE (2.x)
- StandardFirmata firmware (Arduino IDE > File > Examples > Firmata > StandardFirmata)
- Arduino board (Uno/Nano) + USB cable

## Kurulum

1. `npm install`
2. Arduino IDE ile StandardFirmata yukle.
3. Gerekirse port ayarini guncelle: `src/utilities/create-board.js` (varsayilan `COM5`).
4. Ornekleri asagidan calistir.

## Examples

| Example                                                      | Aciklama                                            | Run                  | Devre (Fritzing)                                                   | Not                         |
| ------------------------------------------------------------ | --------------------------------------------------- | -------------------- | ------------------------------------------------------------------ | --------------------------- |
| [led](src/led/README.md)                                     | Basit LED demo: on -> blink -> pulse.               | `npm run led`        | ![Circuit Diagram](./src/led/assets/circuit.png)                   | PWM pin D11 kullanir.       |
| [button-and-led](src/button-and-led/README.md)               | Buton ile LED toggle.                               | `npm run button-led` | ![Circuit Diagram](./src/button-and-led/assets/circuit.png)        | Buton internal pullup (D2). |
| [potantiometer-and-led](src/potantiometer-and-led/README.md) | Pot ile LED brightness kontrolu.                    | `npm run pot-led`    | ![Circuit Diagram](./src/potantiometer-and-led/assets/circuit.png) | Pot A0, LED D11.            |
| [led-with-socketIo](src/led-with-socketIo/README.md)         | Web UI + Socket.IO ile LED kontrolu, pot/LDR input. | `npm run socket-led` | ![Circuit Diagram](./src/led-with-socketIo/assets/circuit.png)     | UI: http://localhost:3000   |
| [rgb-mood-light](src/rgb-mood-light/README.md)               | RGB mood light: manuel + auto LDR/HUE.              | `npm run rgb-mood-light` | ![Circuit Diagram](./src/rgb-mood-light/assets/circuit.png)        | UI: http://localhost:3000   |
| [lcd-dashboard](src/lcd-dashboard/README.md)                 | I2C LCD uzerinde sayfa degisen mini dashboard.       | `npm run lcd-dashboard` | ![Circuit Diagram](./src/lcd-dashboard/assets/circuit.png)       | UI: http://localhost:3000   |

## Yeni ornek ekleme checklist'i

1. `src/<example-name>/` olustur
2. `./assets/circuit.png` koy (tercihen)
3. `README.md` olustur
4. Root `README.md` Examples tablosuna ekle
5. `package.json` scripts'e ekle

## Push workflow

- Remote: https://github.com/varisDogukan/j5-lab.git
- Ornek commit mesaj formatlari: `feat(example): ...`, `docs(example): ...`
- Ornek: `docs(led-with-socketio): add README and circuit diagram`
