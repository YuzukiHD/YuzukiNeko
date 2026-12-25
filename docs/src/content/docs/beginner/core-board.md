---
title: "Core board wiring"
---

The core board powers up, enters FEL, and flashes firmware over a single USB-C data cable—no base board or display required. Add a 3.3 V USB-to-TTL serial adapter whenever you want to read boot logs.

## Connect USB-C to your host

```mermaid
flowchart LR
    PC["Host USB port"] -->|"USB-C data cable"| Board["Core board USB-C port"]
```

The core board has one USB-C port shared across power, FEL download, and USB data. It handles flashing in FEL mode, and switches to whatever USB device or host role your firmware sets after reset—it can only do one at a time.

Keep four points in mind when plugging in:

- Use a **USB-C data cable**, not a charge-only cable (if unsure, test whether it transfers files with a phone).
- Plug directly into a host USB port (rear motherboard ports on desktops) rather than a hub or dock.
- Unplug USB before connecting or removing any jumper wires.
- In FEL mode, **no drive letter or popup appears** on the host—that is normal; `xfel` talks to it directly.

If the flash boot area is blank, the board enters FEL every time you plug it in. Once valid firmware is flashed, it boots directly and you must hold `FEL` while plugging in USB to enter download mode (see [FEL download mode and tools](../boot/fel.md)).

:::tip
If the host shows no sign of life at all, the culprit is usually a charge-only cable or an underpowered front USB port. Swap the cable and try a rear port before chasing drivers.
:::

## microSD card (optional)

You do not need a microSD card to flash firmware—skip it on your first run.

When you do insert a card, unplug USB first and push it gently until the push-push slot clicks; push again to eject. On V1.4 and earlier boards, the card-detect pull-down `R11` is too large and card detection can fail; see [Errata and revision differences](../hardware/errata.md#v14-and-earlier-microsd-card-detect-cd-pull-down-too-large).

## Serial console (optional)

Serial is for viewing boot logs and typing into the shell; FEL flashing does not need it. It is optional for your first flash, though invaluable as soon as something fails to boot.

:::caution
Use a **3.3 V** USB-to-TTL adapter only—5 V logic can damage the GPIOs. Disconnect USB before wiring.
:::

| Adapter | Logic level | Connection | Notes |
| --- | --- | --- | --- |
| Generic USB-to-TTL | 3.3 V | Jumper wires to `PB0`, `PB1`, `GND` | Most common; any 3.3 V adapter works |
| Yuzuki AvaotaUART | 3.3 V | Plugs straight into core board USB-C | Routes UART over USB-C SBU pins, no jumpers needed |
| 5 V USB-to-TTL | 5 V | **Do not use** | Can damage GPIOs |

For a generic adapter, wire three pins (board component-side up, USB-C at top):

| Core board pin | Header position | Adapter pin | Notes |
| --- | --- | --- | --- |
| `PB0` | Right row 10 | `RX` | UART1 TX (board transmits) |
| `PB1` | Right row 11 | `TX` | UART1 RX (board receives) |
| `GND` | Right row 2 | `GND` | Signal ground, required |
| Adapter `3V3` / `5V` | — | **Leave disconnected** | Board is powered over USB |

Remember two rules: **cross TX and RX** (board TX to adapter RX, board RX to adapter TX) and **never connect the adapter's power pin to the board**. With Yuzuki AvaotaUART, plug it straight into the core board USB-C port (a regular USB-C cable does not carry SBU UART).

![Core board connected to a USB-C serial adapter](figures/core-board.webp)

Open your terminal at **115200 baud, 8N1, no flow control**:

- **Windows**: Open PuTTY (or any serial terminal), choose Serial, enter the COM port from Device Manager, set speed to `115200`, and open the port before powering the board.
- **Linux**: Check `dmesg | tail` for the device name (usually `/dev/ttyUSB0` or `/dev/ttyACM0`) and open it with `picocom` (exit with `Ctrl+A`, then `Ctrl+X`):

```sh
picocom -b 115200 /dev/ttyUSB0
```

| Symptom | What to check first |
| --- | --- |
| Blank terminal | TX/RX crossed, GND wired, 115200 baud, right COM/tty port |
| Garbled output | Wrong baud rate, missing GND, or adapter not set to 3.3 V |
| Can receive, cannot type | Board `RX` (`PB1`) not connected to adapter `TX` |
| Port missing | Adapter driver or loose USB cable; replug |
| Linux permission denied | Add user to `dialout` group or add a udev rule |

## Headers and power limits

All header signal pins are 3.3 V logic; use female jumper wires. Full pin definitions are in [Pinout](../hardware/pinout.md):

- `3V3` is an onboard regulator output—do not feed power into it.
- `5V` is tied to USB VBUS—power output only, never connect 5 V logic signals or power the board through the headers.
- Always share `GND` with any external module.

## Pre-power checklist and troubleshooting

Before plugging in USB, run a quick sanity check:

- Data-capable USB-C cable plugged directly into a host USB port.
- No loose metal under the board and no jumper leads brushing neighboring pins.
- If using serial: adapter set to 3.3 V, only `TX`/`RX`/`GND` wired (`3V3`/`5V` unconnected), and `TX`/`RX` crossed.
- No 5 V signals or external power on the headers.

The board has no power switch—unplugging USB turns it off (never unplug mid-flash). Without a screen or serial adapter, seeing nothing on power-up is normal. If the board gets hot or smells burnt, unplug USB immediately and inspect your wiring.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Host shows nothing | Charge-only cable, weak front USB port, bad cable | Swap to a known data cable on a rear USB port |
| `xfel` finds no device | Not in FEL, missing driver, or charge-only cable | Hold `FEL` while plugging USB; install WinUSB via Zadig on Windows |
| No serial output | Swapped TX/RX, missing GND, wrong baud or port | Walk through the serial checklist above |
| microSD not detected | V1.4 or earlier `R11` issue, or card not seated | Skip the card while flashing; see errata later |
| Heat or burnt smell | Reversed power, short circuit, heavy external load | Unplug USB immediately and check wiring |
| Unknown USB device | Missing driver or flaky cable | Install WinUSB with Zadig on Windows; try another cable |

## Related reference

- Pinout and muxing: [Pinout](../hardware/pinout.md)
- Next step—install xfel and enter FEL: [Install xfel and enter FEL](xfel.md)
- Revisions and card detect: [Errata and revision differences](../hardware/errata.md)
- Full FEL and driver reference: [FEL download mode and tools](../boot/fel.md)
