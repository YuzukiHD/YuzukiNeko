---
title: "Board overview"
---

This page summarizes the YuzukiNeko core board's main components, onboard reserved pins, default software pin conventions, and power rails. For the full 40-pin header table and alternate functions see [Pinout](pinout.md) and [Pin multiplexing (MUX)](mux.md); for the carrier board see [YuzukiCube-M base board](baseboard.md).

## Main components

| Part | Specification and notes |
| --- | --- |
| SoC | F101S3 (F101S4 on 32 MiB V1.5/V1.6 builds), QFN68 (7 mm × 7 mm), single-core XuanTie C907 RISC-V (rv32imacfdv, 64-bit capable, with MMU; Zephyr supports optional M-mode Sv32 and demand paging) |
| Cache | 32 KB I-cache + 16 KB D-cache (64-byte line size) |
| PSRAM | SiP 16-bit PSRAM: 16 MiB on F101S3, 32 MiB on V1.5/V1.6 F101S4 builds |
| NOR flash | 16 MiB external SPI NOR with XIP, holding the bootloader and firmware |
| USB | Single USB-C port on 1 × USB 2.0 DRD controller, also used for FEL download |
| microSD | Onboard TF slot on SMHC0 (`PF0`–`PF5`), card detect on `PF6` |
| Button | `FEL` button: hold at power-on or reset to enter download mode |
| Headers | 2 × 20 Pico-style headers, see [Pinout](pinout.md) |

## Pins already used on the board

These pins are already wired to onboard hardware; avoid reusing them on expansion boards:

| Pins | Onboard role | Notes |
| --- | --- | --- |
| `PF0`–`PF5` | microSD (SMHC0) | Muxed with JTAG (`PF0/1/3/5` mux 4); JTAG debugging disables the SD slot |
| `PF6` | microSD card detect (CD) | Pull-down resistor is too large on V1.4 and earlier—see [Errata](errata.md) |
| `PC0`–`PC5` | SPI NOR flash | Not routed to headers; system storage resource |
| `FEL` key | Enter download mode | Onboard tactile button, not on headers |

## Common software pin conventions

These header assignments are software conventions rather than hardwired core-board connections. Official images expect this wiring out of the box:

| Pins | Default role | Notes |
| --- | --- | --- |
| `PB0` / `PB1` | UART1 TX / RX (serial console) | Default console for YuzukiNeko across Zephyr, Linux, RT-Thread, ESP-IDF, Arduino, and Asterinas |
| `PD4` / `PE10` | Base board amp enable / Wi-Fi power enable | Matches YuzukiCube-M wiring; F101 EVB puts amp enable on `PE10`, so do not mix the two |
| `PE2` | Base board Wi-Fi SDIO clock | Used by Wi-Fi on the base board, not as a USB VBUS switch |
| `PD5` | UF2 bootloader button (active low, internal pull-up) | Hold at power-on to enter `F101BOOT`; wired to `SW1` on the base board—see [UF2 drag-and-drop flashing](../dev/zephyr/zephyr-uf2.md) |
| `PD0`–`PD22` | Display bus (RGB / MIPI DSI) | RGB panels use the full group; MIPI DSI uses a subset—check your board DTS |

:::caution
All official YuzukiNeko ports use UART1 (`PB0`/`PB1`) for the console, while **F101 EVB** images (such as the current UEFI build) use UART3 (`PE8`/`PE9`). Double-check which board target you flashed before wiring serial.
:::

Two software notes to keep in mind: first, even on 32 MiB PSRAM hardware (F101S4), the default Zephyr board DTS still configures 16 MiB—using all 32 MiB requires updating the DTS and validating it yourself; second, `PF6` is wired for card detect in hardware, but the current Zephyr DTS leaves `cd-gpios` off and NekoBox detects cards by mounting/reading directly.

## Power

- `5V` (header row 1 right): tied to USB-C VBUS.
- `3V3` (header row 1 left): onboard 3.3 V regulator output—do not back-feed power into it.
- All GPIOs are 3.3 V logic. Refer to the F101 datasheet and your board revision's schematic for exact electrical ratings, ADC range, and reference voltages.

## Hardware revisions

The current hardware revision is **V1.6**. For V1.3 silkscreen offsets, V1.4 `R11` pull-down, V1.5 dedicated PSRAM LDO, and V1.6 252 MHz decoupling updates, see [Errata and revision differences](errata.md); for peripheral pin layouts see [Common peripheral groups](groups.md).
