---
title: "Hardware downloads"
---

All hardware design files are hosted at <https://github.com/YuzukiHD/YuzukiNeko>. Click any filename below to open it on GitHub and click Download (or *Raw*); to grab everything at once, clone the repo or use *Code → Download ZIP*:

```bash
git clone https://github.com/YuzukiHD/YuzukiNeko.git
```

:::tip
Match the files to the revision printed on your board—**only use schematics and project files from the same revision**. See [Errata and revision differences](errata.md) for what changed.
:::

## Quick access

| Looking for | Link |
| --- | --- |
| Core board design files | [V1.6](#v16) · [V1.5](#v15) · [V1.4](#v14) · [V1.3](#v13) |
| Base board design files | [YuzukiCube-M base board V1.0](#yuzukicube-m-base-board-v10) (specs in [Base board](baseboard.md)) |
| Core board enclosure | [`YuzukiNeko_case.3mf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/03_Shell_3D/YuzukiNeko_case.3mf) |
| Base board enclosure | [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) · [Bottom STL](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl) |
| Enclosure previews & print notes | [3D-printed enclosures](shell.md) |
| Prebuilt firmware images | [`02_Firmware/`](https://github.com/YuzukiHD/YuzukiNeko/tree/main/02_Firmware) |

## Directory layout and usage

Core board revisions live in `01_Hardware/V1.3`–`V1.6` and the base board in `04_BaseBoard/V1.0`, each using the same seven subfolders:

| Folder | Contents | How to use |
| --- | --- | --- |
| `01_SCH/` | Schematic (PDF) | Check pins, GPADC channels, and onboard parts before wiring |
| `02_PCB/` | PCB file (EasyEDA Pro `.epro2`) | Inspect routing and footprints |
| `03_Gerber/` | Manufacturing Gerbers (ZIP) | Upload directly to a PCB fab |
| `04_3D/` | 3D PCB model (ZIP; base board folder also has enclosure STLs) | Verify dimensions or design custom cases |
| `05_BOM/` | Bill of materials (XLSX; V1.3/V1.4 also include interactive HTML BOM) | Parts sourcing and assembly checks |
| `06_PickAndPlace/` | Pick-and-place coordinates (XLSX) | SMT assembly |
| `07_Project/` | Full project (`.epro2`, V1.4 onward) | Open in EasyEDA Pro to edit the design |

## Core board (YuzukiNeko)

### V1.6

[Browse folder](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.6)

V1.6 increases VCC-PSRAM decoupling capacitor C7 from 2.2 µF to 10 µF and C8/C9/C10/C13 from 2.2 µF to 4.7 µF (C25 stays 1 µF) to stabilize 252 MHz 32 MiB PSRAM. The PCB layout matches V1.5, so the standalone `02_PCB` file remains V1.5 (see its README); the schematic, Gerbers, 3D model, BOM, pick-and-place, and full project were re-exported on 2026-12-24.

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic1_2026-12-24.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/01_SCH/SCH_Schematic1_2026-12-24.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/02_PCB/ProDoc_PCB1_2026-09-27.epro2) |
| Gerbers | [`Gerber_PCB1_2026-12-24.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/03_Gerber/Gerber_PCB1_2026-12-24.zip) |
| 3D model | [`3D_PCB1_2026-12-24.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/04_3D/3D_PCB1_2026-12-24.zip) |
| BOM | [`BOM_YuzukiNeko_PCB1_2026-12-24.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/05_BOM/BOM_YuzukiNeko_PCB1_2026-12-24.xlsx) |
| Pick & place | [`PickAndPlace_PCB1_2026_12_24.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/06_PickAndPlace/PickAndPlace_PCB1_2026_12_24.xlsx) |
| Full project | [`ProDoc_YuzukiNeko_2026-12-24.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/07_Project/ProDoc_YuzukiNeko_2026-12-24.epro2) |

### V1.5

[Browse folder](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.5)

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic1_2026-09-27.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/01_SCH/SCH_Schematic1_2026-09-27.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/02_PCB/ProDoc_PCB1_2026-09-27.epro2) |
| Gerbers | [`Gerber_PCB1_2026-09-27.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/03_Gerber/Gerber_PCB1_2026-09-27.zip) |
| 3D model | [`3D_PCB1_2026-09-27.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/04_3D/3D_PCB1_2026-09-27.zip) |
| BOM | [`BOM_Board1_PCB1_2026-09-27.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/05_BOM/BOM_Board1_PCB1_2026-09-27.xlsx) |
| Pick & place | [`PickAndPlace_PCB1_2026_09_27.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/06_PickAndPlace/PickAndPlace_PCB1_2026_09_27.xlsx) |
| Full project | [`ProDoc_Board1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/07_Project/ProDoc_Board1_2026-09-27.epro2) |

### V1.4

[Browse folder](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.4)

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic1_2026-09-04.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/01_SCH/SCH_Schematic1_2026-09-04.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/02_PCB/ProDoc_PCB1_2026-09-04.epro2) |
| Gerbers | [`Gerber_PCB1_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/03_Gerber/Gerber_PCB1_2026-09-04.zip) |
| 3D model | [`3D_PCB1_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/04_3D/3D_PCB1_2026-09-04.zip) |
| BOM | [`BOM_Board1_PCB1_2026-09-04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/05_BOM/BOM_Board1_PCB1_2026-09-04.xlsx) |
| Interactive BOM | [`InteractiveBOM_PCB1_2026-9-4.html`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/05_BOM/InteractiveBOM_PCB1_2026-9-4.html) |
| Pick & place | [`PickAndPlace_PCB1_2026_09_04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/06_PickAndPlace/PickAndPlace_PCB1_2026_09_04.xlsx) |
| Full project | [`ProDoc_Board1_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/07_Project/ProDoc_Board1_2026-09-04.epro2) |

### V1.3

[Browse folder](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.3)

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic1_V1.3_2026-09-04.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/01_SCH/SCH_Schematic1_V1.3_2026-09-04.pdf) |
| PCB | [`ProDoc_PCB1_V1.3_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/02_PCB/ProDoc_PCB1_V1.3_2026-09-04.epro2) |
| Gerbers | [`Gerber_PCB1_V1.3_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/03_Gerber/Gerber_PCB1_V1.3_2026-09-04.zip) |
| 3D model | [`3D_PCB1_V1.3_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/04_3D/3D_PCB1_V1.3_2026-09-04.zip) |
| BOM | [`BOM_Board1_V1.3_PCB1_2026-09-04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/05_BOM/BOM_Board1_V1.3_PCB1_2026-09-04.xlsx) |
| Interactive BOM | [`InteractiveBOM_V1.3_PCB1_2026-9-4.html`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/05_BOM/InteractiveBOM_V1.3_PCB1_2026-9-4.html) |
| Pick & place | [`PickAndPlace_PCB1_V1.3_2026_09_04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/06_PickAndPlace/PickAndPlace_PCB1_V1.3_2026_09_04.xlsx) |

## YuzukiCube-M base board V1.0

[Browse folder](https://github.com/YuzukiHD/YuzukiNeko/tree/main/04_BaseBoard/V1.0)

| Item | File |
| --- | --- |
| Schematic | [`SCH_Schematic2_2026-10-10.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/01_SCH/SCH_Schematic2_2026-10-10.pdf) |
| PCB | [`ProDoc_PCB2_2026-10-10.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/02_PCB/ProDoc_PCB2_2026-10-10.epro2) |
| Gerbers | [`Gerber_PCB2_2026-10-10.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/03_Gerber/Gerber_PCB2_2026-10-10.zip) |
| 3D model (PCB) | [`3D_PCB2_2026-10-10.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3D_PCB2_2026-10-10.zip) |
| Enclosure (top + bottom STL) | [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) |
| Enclosure (bottom STL) | [`3DShell_3DShell_PCB2_B.stl`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl) |
| BOM | [`BOM_YuzukiCube-M1_PCB2_2026-10-10.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/05_BOM/BOM_YuzukiCube-M1_PCB2_2026-10-10.xlsx) |
| Pick & place | [`PickAndPlace_PCB2_2026_10_10.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/06_PickAndPlace/PickAndPlace_PCB2_2026_10_10.xlsx) |
| Full project | [`ProDoc_YuzukiCube-M_2026-10-09.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/07_Project/ProDoc_YuzukiCube-M_2026-10-09.epro2) |

## License

Hardware design files are released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) unless noted otherwise (the core board enclosure uses CC BY-NC-SA; see [3D-printed enclosures](shell.md)).
