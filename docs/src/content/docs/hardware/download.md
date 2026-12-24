---
title: "Hardware downloads"
---

All hardware design files are hosted on GitHub: <https://github.com/YuzukiHD/YuzukiNeko>. Click a file name to open it on GitHub, then use the download button (or *Raw*). To get everything at once, clone the repository or use *Code → Download ZIP*.

```bash
git clone https://github.com/YuzukiHD/YuzukiNeko.git
```

:::tip
Use files of the <strong>same revision</strong> as your board. Differences are listed in [Errata and revision differences](errata.md). Directory layout: [Hardware file layout](files.md).
:::

## Quick access

| What | Where |
| --- | --- |
| Core board design files | [V1.6](#v16) · [V1.5](#v15) · [V1.4](#v14) · [V1.3](#v13) |
| Base board design files | [YuzukiCube-M V1.0](#yuzukicube-m-base-board-v10) |
| Core board enclosure | [`YuzukiNeko_case.3mf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/03_Shell_3D/YuzukiNeko_case.3mf) |
| Base board enclosure | [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) · [bottom part STL](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl) |
| Enclosure printing notes | [3D-printed enclosures](../shell.md) |
| Firmware images | [`02_Firmware/`](https://github.com/YuzukiHD/YuzukiNeko/tree/main/02_Firmware) |

## YuzukiNeko

### V1.6

[Browse the directory](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.6)

V1.6 raises VCC-PSRAM decoupling capacitor C7 from 2.2 µF to 10 µF and C8/C9/C10/C13 from 2.2 µF to 4.7 µF; C25 stays 1 µF. The PCB layout is unchanged from V1.5; the full project, Gerber, 3D model, BOM and pick-and-place files are the refreshed 2026-12-24 exports. The standalone PCB project is the unchanged V1.5 file (see the README in `02_PCB`). See [Errata and revision differences](errata.md).

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic1_2026-12-24.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/01_SCH/SCH_Schematic1_2026-12-24.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/02_PCB/ProDoc_PCB1_2026-09-27.epro2) |
| Gerber | [`Gerber_PCB1_2026-12-24.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/03_Gerber/Gerber_PCB1_2026-12-24.zip) |
| 3D model | [`3D_PCB1_2026-12-24.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/04_3D/3D_PCB1_2026-12-24.zip) |
| BOM | [`BOM_YuzukiNeko_PCB1_2026-12-24.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/05_BOM/BOM_YuzukiNeko_PCB1_2026-12-24.xlsx) |
| Pick-and-place | [`PickAndPlace_PCB1_2026_12_24.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/06_PickAndPlace/PickAndPlace_PCB1_2026_12_24.xlsx) |
| Project | [`ProDoc_YuzukiNeko_2026-12-24.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/07_Project/ProDoc_YuzukiNeko_2026-12-24.epro2) |

### V1.5

[Browse the directory](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.5)

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic1_2026-09-27.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/01_SCH/SCH_Schematic1_2026-09-27.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/02_PCB/ProDoc_PCB1_2026-09-27.epro2) |
| Gerber | [`Gerber_PCB1_2026-09-27.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/03_Gerber/Gerber_PCB1_2026-09-27.zip) |
| 3D model | [`3D_PCB1_2026-09-27.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/04_3D/3D_PCB1_2026-09-27.zip) |
| BOM | [`BOM_Board1_PCB1_2026-09-27.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/05_BOM/BOM_Board1_PCB1_2026-09-27.xlsx) |
| Pick-and-place | [`PickAndPlace_PCB1_2026_09_27.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/06_PickAndPlace/PickAndPlace_PCB1_2026_09_27.xlsx) |
| Project | [`ProDoc_Board1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/07_Project/ProDoc_Board1_2026-09-27.epro2) |

### V1.4

[Browse the directory](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.4)

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic1_2026-09-04.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/01_SCH/SCH_Schematic1_2026-09-04.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/02_PCB/ProDoc_PCB1_2026-09-04.epro2) |
| Gerber | [`Gerber_PCB1_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/03_Gerber/Gerber_PCB1_2026-09-04.zip) |
| 3D model | [`3D_PCB1_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/04_3D/3D_PCB1_2026-09-04.zip) |
| BOM | [`BOM_Board1_PCB1_2026-09-04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/05_BOM/BOM_Board1_PCB1_2026-09-04.xlsx) |
| BOM | [`InteractiveBOM_PCB1_2026-9-4.html`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/05_BOM/InteractiveBOM_PCB1_2026-9-4.html) |
| Pick-and-place | [`PickAndPlace_PCB1_2026_09_04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/06_PickAndPlace/PickAndPlace_PCB1_2026_09_04.xlsx) |
| Project | [`ProDoc_Board1_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/07_Project/ProDoc_Board1_2026-09-04.epro2) |

### V1.3

[Browse the directory](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.3)

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic1_V1.3_2026-09-04.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/01_SCH/SCH_Schematic1_V1.3_2026-09-04.pdf) |
| PCB | [`ProDoc_PCB1_V1.3_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/02_PCB/ProDoc_PCB1_V1.3_2026-09-04.epro2) |
| Gerber | [`Gerber_PCB1_V1.3_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/03_Gerber/Gerber_PCB1_V1.3_2026-09-04.zip) |
| 3D model | [`3D_PCB1_V1.3_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/04_3D/3D_PCB1_V1.3_2026-09-04.zip) |
| BOM | [`BOM_Board1_V1.3_PCB1_2026-09-04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/05_BOM/BOM_Board1_V1.3_PCB1_2026-09-04.xlsx) |
| BOM | [`InteractiveBOM_V1.3_PCB1_2026-9-4.html`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/05_BOM/InteractiveBOM_V1.3_PCB1_2026-9-4.html) |
| Pick-and-place | [`PickAndPlace_PCB1_V1.3_2026_09_04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/06_PickAndPlace/PickAndPlace_PCB1_V1.3_2026_09_04.xlsx) |

## YuzukiCube-M base board V1.0

[Browse the directory](https://github.com/YuzukiHD/YuzukiNeko/tree/main/04_BaseBoard/V1.0)

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic2_2026-10-10.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/01_SCH/SCH_Schematic2_2026-10-10.pdf) |
| PCB | [`ProDoc_PCB2_2026-10-10.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/02_PCB/ProDoc_PCB2_2026-10-10.epro2) |
| Gerber | [`Gerber_PCB2_2026-10-10.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/03_Gerber/Gerber_PCB2_2026-10-10.zip) |
| 3D model (PCB) | [`3D_PCB2_2026-10-10.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3D_PCB2_2026-10-10.zip) |
| Enclosure (top and bottom STL) | [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) |
| Enclosure (bottom part) | [`3DShell_3DShell_PCB2_B.stl`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl) |
| BOM | [`BOM_YuzukiCube-M1_PCB2_2026-10-10.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/05_BOM/BOM_YuzukiCube-M1_PCB2_2026-10-10.xlsx) |
| Pick-and-place | [`PickAndPlace_PCB2_2026_10_10.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/06_PickAndPlace/PickAndPlace_PCB2_2026_10_10.xlsx) |
| Project | [`ProDoc_YuzukiCube-M_2026-10-09.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/07_Project/ProDoc_YuzukiCube-M_2026-10-09.epro2) |

## Enclosures

Both enclosure files are linked under [Quick access](#quick-access). For previews, print recommendations and the difference between the two, see [3D-printed enclosures](../shell.md).

## License

Released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) unless stated otherwise.
