---
title: "Base board wiring"
---

If your core board is mounted on the YuzukiCube-M base board, connect the display, serial console, speaker, Wi-Fi antenna, and CAN bus through the carrier connectors below. Skip this page if you only have a standalone core board.

| Base board photo | Base board schematic |
| --- | --- |
| <img src="assets/figures/base-board.webp" loading="eager" alt="Assembled YuzukiCube-M base board with the core board installed"> | <img src="assets/figures/base-board-sch.webp" loading="eager" alt="YuzukiCube-M base board schematic"> |

Locate the connectors on the photo: `FPC1` (display) at top center, `CN1` (CAN) at top left, `CN3` (speaker) at top right, `CN2` (serial) on the right, `H1` (5 V header) at bottom right, and `SW1` (button) at bottom left. Full component designators, power rails, and pin conflicts are in [YuzukiCube-M base board](../hardware/baseboard.md).

## Four ground rules before plugging anything

- Always **unplug USB first**—never hot-plug FPC ribbons or small 1.25 mm connectors.
- Match the connector key and gold contacts before pushing; if it resists, stop and check orientation instead of forcing it.
- FPC ribbons and 1.25 mm housings are fragile—pull by the connector body or open the latch rather than tugging wires.
- When unsure about pin order, verify against the base board schematic in [Hardware downloads](../hardware/download.md).

## Connector wiring

### Display: FPC1

`FPC1` is a 40-pin, 0.5 mm FPC socket carrying MIPI DSI video, backlight, and capacitive touch on one ribbon.

1. Unplug USB and gently lift the `FPC1` latch.
2. Slide the ribbon straight in until it bottoms out with gold contacts facing the socket pins (avoid creasing the ribbon or touching the contacts).
3. Close the latch and give a light tug to make sure it sits square.
4. Power on only after finishing the rest of your wiring.

| FPC1 photo | FPC1 schematic |
| --- | --- |
| <img src="assets/figures/fpc1.webp" loading="eager" alt="FPC1 display socket with ribbon seated"> | <img src="assets/figures/fpc1-sch.webp" loading="eager" alt="FPC1 display, backlight and touch schematic"> |

If the screen stays blank after power-on, check in order:

| Check | What to look for |
| --- | --- |
| Orientation | Gold contacts facing the socket pins, not upside down |
| Latch | Fully closed, ribbon straight and seated |
| Backlight vs. image | Backlight on with a black screen usually means poor DSI contact or wrong firmware panel config |
| Firmware | Confirm the flashed image enables display output for this panel |
| Power | Verify 5 V, 3.3 V, and backlight boost rails |

### Serial console: CN2

`CN2` is a 5-pin, 1.25 mm socket carrying UART1 and UART4. For the console, connect only the three UART1 wires (115200 8N1, no flow control, 3.3 V adapter with power pins left unconnected):

| Pin | Signal | Adapter pin | Notes |
| --- | --- | --- | --- |
| 1 | `UART1-RX` | Adapter `TX` | Board receives |
| 2 | `UART1-TX` | Adapter `RX` | Board transmits |
| 3 | `UART4-RX` | Leave empty | Second UART |
| 4 | `UART4-TX` | Leave empty | Second UART |
| 5 | `GND` | Adapter `GND` | Signal ground |

| CN2 photo | CN2 schematic |
| --- | --- |
| <img src="assets/figures/cn2.webp" loading="eager" alt="CN2 5-pin serial socket"> | <img src="assets/figures/cn2-sch.webp" loading="eager" alt="CN2 UART1 and UART4 schematic"> |

### CAN: CN1

`CN1` comes straight off the onboard `U5` (TJA1051T/3) transceiver with differential `CANH` / `CANL`. A real CAN bus still needs 120 Ω termination at both ends—never short `CANH` or `CANL` to power or ground.

| Pin | Signal | Notes |
| --- | --- | --- |
| 1 | `CANH` | CAN high |
| 2 | `CANL` | CAN low |
| 3/4 | `GND` | Shield / ground |

| CN1 photo | CN1 schematic |
| --- | --- |
| <img src="assets/figures/cn1.webp" loading="eager" alt="CN1 CAN socket"> | <img src="assets/figures/cn1-sch.webp" loading="eager" alt="CN1 and U5 CAN transceiver schematic"> |

### Speaker: CN3

`CN3` connects to the onboard `U2` audio amplifier (`SPKR+` / `SPKR-`). Plug the speaker in while powered off with matching polarity; after boot, software must assert `PD4` to enable the amplifier before you hear sound.

| CN3 photo | CN3 schematic |
| --- | --- |
| <img src="assets/figures/cn3.webp" loading="eager" alt="CN3 speaker socket"> | <img src="assets/figures/cn3-sch.webp" loading="eager" alt="CN3 and U2 audio amplifier schematic"> |

### Antenna, button, and 5 V header

- **`RF1` (Wi-Fi/Bluetooth antenna)**: IPEX / u.FL socket. Align the plug straight over the socket and press until it clicks; when removing, hold the socket down and pry up by the plug body, not the coax. Attach the antenna before turning Wi-Fi on.
- **`SW1` (user / UF2 button)**: Wired to `PD5`, the same pin as the UF2 bootloader trigger—**not a reset button**. Holding it at power-on enters UF2 mode when compatible firmware is installed.
- **`H1` (2.54 mm 2-pin header)**: Outputs USB 5 V and GND for light accessories only. Never feed power into `H1` or drive motors/relays from it.

![SW1 button and H1 5V header](figures/sw1-h1.webp)

## Power-on and power-off sequence

**Powering on**: with USB unplugged, attach the display FPC → antenna → speaker → serial (optional) → double-check the latch, 3.3 V serial leads, and clear workspace → **plug in USB last**.

**Powering off**: unplug USB first and wait for the board to stop, then disconnect 1.25 mm serial/speaker leads, and remove the FPC ribbon and antenna last.

| What you see | Meaning and next step |
| --- | --- |
| Screen lights up or draws UI | Ribbon and backlight are good; check touch and orientation |
| Serial logs appear | `CN2` wiring is good; follow the boot messages |
| Backlight only, no image | Reseat the ribbon while powered off and verify firmware panel support |
| No display and no serial | Firmware may not support display, board is in FEL, or USB/serial is wrong—recheck [Core board wiring](core-board.md) |
| Heat or burnt smell | Unplug USB immediately and check for shorts or reversed power |

## Peripheral troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| No display | Reversed ribbon, open latch, or unsupported firmware | Unplug USB, reseat the ribbon, verify firmware and panel |
| No touch response | Loose ribbon or wrong I2C/touch config | Check `FPC1` seating and firmware touch driver |
| No serial output | Swapped TX/RX, missing GND, or wrong baud rate | Recheck the three `CN2` wires |
| No sound | Loose plug, `PD4` amp disabled, or volume muted | Check `CN3` and verify `PD4` amplifier enable in software |
| No Wi-Fi signal | Antenna missing, driver not loaded, or `PE10` off | Confirm `RF1` is clicked in and check firmware config |
| No CAN traffic | Missing termination or swapped bus lines | Check `CANH`/`CANL` at `CN1` and 120 Ω bus terminators |

## Related reference

- Base board hardware reference and pin conflicts: [YuzukiCube-M base board](../hardware/baseboard.md)
- Peripheral pin combinations: [Common peripheral groups](../hardware/groups.md)
- Schematics and base board enclosure: [Hardware downloads](../hardware/download.md), [3D-printed enclosures](../hardware/shell.md)
- Revisions and errata: [Errata and revision differences](../hardware/errata.md)
