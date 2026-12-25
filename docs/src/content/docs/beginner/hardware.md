---
title: "Meet the boards"
---

YuzukiNeko comes in two pieces: the **core board** (the YuzukiNeko module itself) and the optional **base board** (the YuzukiCube-M carrier). The core board powers up, enters FEL, and runs firmware over a single USB-C cable on its own. The base board has the core board surface-mounted onto it and breaks out display, Wi-Fi/Bluetooth, audio amplifier, CAN, and serial connectors.

:::caution
On an assembled base board, the core board is surface-soldered across 49 pads and **cannot be removed**. Assembling bare kits requires reflow or a hot-air station—a regular soldering iron is not practical. Buy an assembled board if you do not want to solder it.
:::

## Core board components

![Front and back of the core board showing USB-C, FEL, NOR, F101, CARD and headers](figures/board-render.webp)

| Part | Location | How to spot it | Purpose |
| --- | --- | --- | --- |
| USB-C port | One end of the board | Oval connector | Shared for power, USB data, and FEL download |
| `FEL` button | Between the NOR chip and microSD slot | Small round tactile switch labeled `FEL` | Hold while powering on to enter FEL download mode |
| F101 SoC | Center of the board | 7 mm × 7 mm QFN68 package | CPU, memory controller, and peripheral controllers |
| NOR flash | Next to the SoC | Small black IC labeled `NOR` | 16 MiB SPI NOR holding the bootloader and firmware |
| PSRAM | Inside the SoC package (SiP) | Not visible as a separate chip | System RAM: 16 MiB on F101S3, 32 MiB on F101S4 |
| microSD slot | Opposite end from USB-C | Metal card slot labeled `CARD` | TF card slot (not needed for flashing) |
| 2 × 20 headers | Both long edges | 20 pins per side | GPIO, `3V3`, `5V`, and `GND` |

## Core board header basics

The headers follow the Pico 2 × 20 layout. Holding the board component-side up with USB-C at the top: row 1 left is `3V3`, row 1 right is `5V`, and row 2 right is `GND`. See [Pinout](../hardware/pinout.md) for all 40 pins.

| Pin | Position | Function | Notes |
| --- | --- | --- | --- |
| `3V3` | Left row 1 | Onboard 3.3 V regulator output | Output only—do not back-feed external power into it |
| `5V` | Right row 1 | Direct USB VBUS 5 V | Power only—never connect 5 V logic signals |
| `GND` | Right row 2 | Signal ground | Must be shared with serial adapters and peripherals |
| Other GPIOs | `PDx`, `PBx`, `PEx` | 3.3 V logic I/O | Never apply 5 V signals or power the board via headers |

## YuzukiCube-M base board

| Base board photo | Base board schematic |
| --- | --- |
| <img src="assets/figures/base-board.webp" loading="eager" alt="Assembled YuzukiCube-M base board with the core board installed"> | <img src="assets/figures/base-board-sch.webp" loading="eager" alt="YuzukiCube-M base board schematic"> |

The base board has no battery or charging circuit—power still enters through the core board's USB-C port. Designators, power rails, and pin conflicts are documented in [YuzukiCube-M base board](../hardware/baseboard.md).

![Bare base board showing the 49 U1 pads in the center](figures/base-board-bare.webp)

## Identify your board revision

Check the PCB edge for `V1.3`, `V1.4`, `V1.5`, or `V1.6`. USB power and FEL flashing work identically on all revisions, but watch three hardware differences when wiring pins or using 32 MiB RAM:

- **V1.3**: Silkscreen labels from `PD10` upward are 2 lower than the real SoC GPIOs (e.g., silkscreen `PD12` is `PD14`). Check the [errata conversion table](../hardware/errata.md#v13-pd-silkscreen-numbering-error) before wiring headers.
- **V1.4 and earlier**: microSD card-detect pull-down `R11` is 10 kΩ and can be unreliable; leave the card out while learning to flash.
- **V1.5 / V1.6**: Adds a dedicated PSRAM LDO for 32 MiB PSRAM (F101S4); V1.6 increases VCC-PSRAM decoupling capacitors for stable 252 MHz operation.

Full revision history and fixes are in [Errata and revision differences](../hardware/errata.md).

## Power and wiring ground rules

- **Wire first, plug in USB last**: attach the display FPC, antenna, speaker, and serial leads with USB disconnected. Never hot-plug FPC ribbons or 1.25 mm connectors.
- **Do not unplug mid-flash**: losing power during a NOR write leaves a partial image. The board is not permanently bricked—hold `FEL` at power-on to re-flash.
- **3.3 V logic only**: never feed 5 V logic into any GPIO. On the base board, `H1` is a 5 V power output only—do not power the board through `H1` or hang motors/relays off it.
- **Pins reserved by the base board**: `PE0`–`PE5` are used by Wi-Fi, `PD0`–`PD3` by touch, `PD5` by the button, and `PD6`–`PD9` by UART4 and resets, so I2S0 is unavailable on the base board. See [Pins used by the base board](../hardware/baseboard.md#pins-used-by-the-base-board).

## Related reference

- Pinout and muxing: [Pinout](../hardware/pinout.md), [Common peripheral groups](../hardware/groups.md)
- Schematics, BOM, and enclosures: [Hardware downloads](../hardware/download.md), [3D-printed enclosures](../hardware/shell.md)
- Base board hardware reference: [YuzukiCube-M base board](../hardware/baseboard.md)
- Revisions and errata: [Errata and revision differences](../hardware/errata.md)
