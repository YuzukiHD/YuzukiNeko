---
title: "Hardware overview"
---

This section gathers all hardware specifications, pin references, revision errata, carrier board details, enclosures, and downloadable CAD files in three layers:

```mermaid
flowchart LR
    HW["Hardware & downloads"] --> CORE["1. Core board reference<br/>Overview · Pinout · MUX · Groups · Errata"]
    HW --> EXT["2. Base board & enclosures<br/>YuzukiCube-M · 3D-printed shells"]
    HW --> DL["3. Downloads<br/>Schematics · PCB · Gerbers · BOM · 3D"]
```

## 1. Core board reference

Use these pages when wiring peripherals, editing devicetrees, or checking revision differences:

| Page | Covers |
| --- | --- |
| [Board overview](overview.md) | Main parts, onboard reserved pins, default software pin conventions, and power rails |
| [Pinout](pinout.md) | Full 2 × 20 header map (with V1.3 silkscreen conversion) and function lookup |
| [Pin multiplexing (MUX)](mux.md) | Complete alternate functions (Function 0–14) for every header pin |
| [Common peripheral groups](groups.md) | Recommended pin groups for UART, I²C, SPI, CAN, PWM, and display plus conflict checks |
| [Errata and revision differences](errata.md) | V1.3–V1.6 changes: V1.3 silkscreen offset, V1.4 `R11`, and V1.5/V1.6 32 MiB PSRAM decoupling |

## 2. Base board and enclosures

| Page | Covers |
| --- | --- |
| [YuzukiCube-M base board](baseboard.md) | Carrier parts, consumed module pins, FPC1/CN1/CN2/CN3/RF1/SW1/H1 connectors, power rails, and pin conflicts |
| [3D-printed enclosures](shell.md) | Core board (`.3mf`) and base board (STL) enclosures, print notes, and licensing |

## 3. Hardware design downloads

- [Hardware downloads](download.md): Schematics (PDF), EasyEDA projects, Gerbers, BOMs, pick-and-place, 3D models, and folder layout for V1.3–V1.6 core boards and V1.0 base board.

Looking for step-by-step first-time wiring instructions? Start with the [Beginner's guide](../beginner/index.md).
