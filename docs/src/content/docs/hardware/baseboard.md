---
title: "YuzukiCube-M base board"
---

`04_BaseBoard/V1.0/` is the carrier board for YuzukiNeko. It has no SoC of its own: the YuzukiNeko module solders down as `U1` (`YuzukiNeko-SMT` in the BOM, 49 pads), and the carrier breaks out MIPI DSI, SDIO, UART, TWI, CAN, and an audio amplifier to real connectors and components.

:::tip
The project file is named `YuzukiCube-M`, while the schematic title block still reads `YuzukiNeko` (`REV: V1.0`, 2026-10-09)—both refer to this same base board.
:::

:::tip
The base board uses [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip), which is not interchangeable with the core board's `YuzukiNeko_case.3mf`. See [3D-printed enclosures](shell.md#base-board-enclosure).
:::

:::caution
The pin mappings below are derived from [`SCH_Schematic2_2026-10-10.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/01_SCH/SCH_Schematic2_2026-10-10.pdf) using **actual module GPIO numbers**. If your module is V1.3, convert its silkscreen labels with the [errata table](errata.md#v13-pd-silkscreen-numbering-error).
:::

| Base board photo | Base board schematic |
| --- | --- |
| <img src="assets/figures/base-board.webp" loading="eager" alt="Assembled YuzukiCube-M base board with the core board installed"> | <img src="assets/figures/base-board-sch.webp" loading="eager" alt="YuzukiCube-M base board schematic"> |

## Onboard components

| Designator | Part | Role |
| --- | --- | --- |
| `U1` | YuzukiNeko-SMT | Core module (49 pads); all other circuits hang off it |
| `U3` | AIC8800D80 | Wi-Fi / Bluetooth module (LGA-44), antenna on `RF1` |
| `U5` | TJA1051T/3/1J | CAN transceiver on CAN0, driving `CANH` / `CANL` at `CN1` |
| `U2` | LPA4890MSF | Audio amplifier fed by onboard `HPOUT`, outputting `SPKR+` / `SPKR-` |
| `U4` | RY3730 | Backlight boost (`L1` 4.7 µH, `D1` B5819WS), driving `VLED-A` / `VLED-K` |
| `U10` | MT3520B | Buck converter, `VSYS-5V` → `VCC-3V3` (`L2` 2.2 µH) |
| `FPC1` | FPC-05F-40PH20 | 40-pin 0.5 mm FPC: MIPI DSI + backlight + capacitive touch |
| `CN1` | HC-1.25-2PLT | 2-pin 1.25 mm, `CANH` / `CANL` |
| `CN2` | 1.25-5P WT | 5-pin 1.25 mm, `UART1-RX/TX` and `UART4-RX/TX` |
| `CN3` | HC-1.25-2PLT | 2-pin 1.25 mm, `SPKR+` / `SPKR-` speaker output |
| `RF1` | BWIPX-1-001E | IPEX / u.FL antenna socket (Wi-Fi / Bluetooth) |
| `H1` | 2.54 mm 2-pin header | Breaks out `VSYS-5V` and `GND` |
| `SW1` | TC-6615-5-260G | Tactile button wired to `PD5` (`DOWN` net) |

## Pins used by the base board

| Module pin | Base board net | Function |
| --- | --- | --- |
| `PD0` / `PD1` | `CTP-SCK` / `CTP-SDA` | Capacitive touch TWI1 (F4) |
| `PD2` / `PD3` | `CTP-INT` / `CTP-RST` | Touch interrupt and reset |
| `PD4` | `PA-SHDN` | Audio amplifier enable |
| `PD5` | `DOWN` | Button `SW1`, shared with the UF2 bootloader trigger |
| `PD6` / `PD7` | `UART4-TX` / `UART4-RX` | Serial port routed to `CN2` (F5) |
| `PD8` | `BT-RST-N` | Bluetooth reset |
| `PD9` | `DSI-RST` | Display reset |
| `PD12`–`PD21` | `DSI-D0P/N`, `DSI-D1P/N`, `DSI-CKP/N`, `DSI-D2P/N`, `DSI-D3P/N` | MIPI DSI, 4 data lanes + clock (F4) |
| `PD22` | `DSI-PWM` | Backlight dimming (F4 PWM0-2) |
| `PB0` / `PB1` | `UART1-TX` / `UART1-RX` | Serial port routed to `CN2` (F4) |
| `PB2` / `PB3` | `CAN-TX` / `CAN-RX` | CAN0 to `U5` (F6) |
| `PE0`–`PE5` | `SDC2-D1`, `SDC2-D0`, `SDC2-CLK`, `SDC2-CMD`, `SDC2-D3`, `SDC2-D2` | Wi-Fi SDIO (F9) |
| `PE6`–`PE9` | `UART2-TX`, `UART2-RX`, `UART2-RTS`, `UART2-CTS` | Bluetooth HCI UART (F3) |
| `PE10` | `WL-REG-ON` | Wi-Fi module power enable |

:::tip
`PB0` / `PB1` is also the default console UART across official YuzukiNeko images, so connecting to `CN2` gives you boot logs directly. For step-by-step physical connection order and troubleshooting, see [Base board wiring](../beginner/base-board.md).
:::

## External connectors

### Serial: CN2

5-pin 1.25 mm socket carrying UART1 (console) and UART4:

| Pin | Signal | Notes |
| --- | --- | --- |
| 1 | `UART1-RX` | Board receive |
| 2 | `UART1-TX` | Board transmit |
| 3 | `UART4-RX` | Second UART |
| 4 | `UART4-TX` | Second UART |
| 5 | `GND` | Signal ground |

| CN2 photo | CN2 schematic |
| --- | --- |
| <img src="assets/figures/cn2.webp" loading="eager" alt="CN2 5-pin serial socket"> | <img src="assets/figures/cn2-sch.webp" loading="eager" alt="CN2 UART1 and UART4 schematic"> |

### CAN: CN1

Output of CAN transceiver `U5` (`U5` powered by `VSYS-5V`, `VIO` tied to `VSYS-3V3`):

| Pin | Signal | Notes |
| --- | --- | --- |
| 1 | `CANH` | CAN high |
| 2 | `CANL` | CAN low |
| 3/4 | `GND` | Shield / ground |

| CN1 photo | CN1 schematic |
| --- | --- |
| <img src="assets/figures/cn1.webp" loading="eager" alt="CN1 CAN socket"> | <img src="assets/figures/cn1-sch.webp" loading="eager" alt="CN1 and U5 CAN transceiver schematic"> |

### Speaker: CN3

Driven by audio amplifier `U2`. `HPOUT` is an internal net coupled through `C10` into `U2` `+IN` with no external line-in connector:

| Pin | Signal | Notes |
| --- | --- | --- |
| 1 | `SPKR-` | Speaker negative |
| 2 | `SPKR+` | Speaker positive |
| 3/4 | `GND` | Shield / ground |

| CN3 photo | CN3 schematic |
| --- | --- |
| <img src="assets/figures/cn3.webp" loading="eager" alt="CN3 speaker socket"> | <img src="assets/figures/cn3-sch.webp" loading="eager" alt="CN3 and U2 audio amplifier schematic"> |

### Button and 5 V header: SW1 / H1

`SW1` connects to `PD5` (`DOWN`), the same pin as the UF2 trigger. `H1` breaks out `VSYS-5V` and `GND` as a power output only—do not back-power the carrier through it.

<img src="assets/figures/sw1-h1.webp" loading="eager" alt="SW1 button and H1 5V header">

## Display and touch

`FPC1` carries three signal groups over a single 40-pin ribbon:

- **MIPI DSI**: `DSI-D0P/N`, `DSI-D1P/N`, `DSI-CKP/N`, `DSI-D2P/N`, `DSI-D3P/N`, reset on `PD9` (`DSI-RST`).
- **Backlight**: `VLED-A` from boost converter `U4`, return on `VLED-K`, dimmed by `PD22` (`DSI-PWM`).
- **Capacitive touch**: `CTP-SCK` / `CTP-SDA` on TWI1, with `CTP-INT` / `CTP-RST`.

| FPC1 photo | FPC1 schematic |
| --- | --- |
| <img src="assets/figures/fpc1.webp" loading="eager" alt="FPC1 display socket with ribbon seated"> | <img src="assets/figures/fpc1-sch.webp" loading="eager" alt="FPC1 display, backlight and touch schematic"> |

## Power rails

There is no battery or charger on the base board—all power comes through the core board's USB-C port:

- `VSYS-5V`: from the module's `5V` pin (USB-C VBUS), feeding buck `U10`, CAN transceiver `U5`, amplifier `U2`, and `H1`.
- `VCC-3V3`: stepped down from `VSYS-5V` by `U10`.
- `VSYS-3V3`: from the module's `3V3` output.
- `VLED-A` / `VLED-K`: boosted by `U4` for the display backlight.

## Pin conflicts with the base board installed

- `PE0`–`PE5` are dedicated to Wi-Fi SDIO (blocking `PE4` needed by I2S0), and `PD6`–`PD9` are used by `UART4`, `BT-RST-N`, and `DSI-RST`, so **I2S0 is unavailable on the base board**.
- YuzukiNeko board configs use `PD4` (`PA-SHDN`) for the amplifier and `PE10` for `WL-REG-ON`, matching this carrier; F101 EVB wiring differs and should not be copied over.
- `PD0`–`PD3` are general GPIO or SPI1 on the standalone module, but reserved for capacitive touch here.

## Design files

- [Schematic (PDF)](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/01_SCH/SCH_Schematic2_2026-10-10.pdf)
- [PCB 3D model (ZIP)](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3D_PCB2_2026-10-10.zip)
- [Base board enclosure top + bottom (ZIP)](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) · [Bottom only (STL)](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl)
- [Browse `04_BaseBoard/V1.0`](https://github.com/YuzukiHD/YuzukiNeko/tree/main/04_BaseBoard/V1.0)

See [Hardware downloads](download.md#directory-layout-and-usage) for the complete file list and folder layout, [3D-printed enclosures](shell.md) for printing notes, and [License](../license.md) for terms.
