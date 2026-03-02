# LCD Dashboard

Button ile sayfa degistiren, I2C LCD uzerinde durum ve uptime gosteren bir Johnny-Five + Socket.IO ornegidir.

## BOM
- Arduino Uno (veya uyumlu kart)
- 16x2 I2C LCD (PCF8574 backpack, tipik adres: `0x27`)
- Push button
- Breadboard
- Jumper kablolar

## Pin Mapping
| Component | Pin | Notes |
| --- | --- | --- |
| I2C LCD SDA | A4 (Uno) | I2C data |
| I2C LCD SCL | A5 (Uno) | I2C clock |
| I2C LCD VCC | 5V | LCD guc |
| I2C LCD GND | GND | Ortak toprak |
| Button | D2 | `isPullup: true` (internal pullup) |
| Button | GND | Butonun diger baci |

## Circuit Diagram
![Circuit Diagram](./assets/circuit.png)

## Run
`npm run lcd-dashboard`

## Expected behavior
- Sunucu `http://localhost:3000` adresinde calisir.
- LCD acilista `LCD DASHBOARD` ve `Page: STATUS` satirlarini gosterir.
- Butona her basista sayfa degisir (`STATUS` <-> `UPTIME`).
- `UPTIME` sayfasinda ikinci satir her saniye guncellenir.
- Web arayuzunde aktif sayfa ve baglanti durumu gorunur.

## Troubleshooting
- Arduino'ya once `StandardFirmata` yukleyin.
- Port algilanmiyorsa `src/utilities/create-board.js` icindeki COM portu guncelleyin.
- LCD bos gorunuyorsa I2C adresini `server.js` icinde `0x27` yerine `0x3F` deneyin.
- I2C baglantilarini (SDA/SCL) kart modelinize gore kontrol edin.
- Butonun D2 ile GND arasinda oldugundan emin olun (harici resistor gerektirmez).
