# Buzzer Feedback (Button + Mode + LDR Alarm)

## Amaç

Button ve mod değişimlerinde pasif buzzer ile sesli geri bildirim vermek. AUTO_LDR modda ortam karanlık olunca uyarı bipleri çalmak.

## Devre Şeması

![Circuit Diagram](./assets/circuit.png)

## Parçalar (BOM)

- Arduino Uno
- LED + 220Ω/330Ω direnç
- Button
- Potansiyometre
- LDR + 10K direnç
- Pasif buzzer

## Pin Mapping

| Arduino | Bileşen      | Not                        |
| ------- | ------------ | -------------------------- |
| D11     | LED          | PWM brightness             |
| D2      | Button       | isPullup: true, GND ile    |
| A0      | Pot          | UI/manuel ayar (opsiyonel) |
| A1      | LDR          | AUTO mod ışık ölçümü       |
| D8      | Pasif Buzzer | Piezo                      |

## Çalıştırma

```bash
npm run buzzer-feedback
```
