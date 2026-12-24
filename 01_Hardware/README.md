# YuzukiNeko Hardware

Board fabrication and assembly outputs, grouped by PCB revision.

```
01_Hardware/
├── V1.3/   initial release
├── V1.4/   corrected PD silkscreen numbering
├── V1.5/   dedicated PSRAM LDO rail (32 MiB build), R11 10 kΩ → 1 kΩ
└── V1.6/   VCC-PSRAM C7 2.2 µF → 10 µF, C8/C9/C10/C13 2.2 µF → 4.7 µF (stable 252 MHz 32 MiB PSRAM)
```

Each revision directory holds the same item set:

| Directory | Contents |
| --- | --- |
| `01_SCH` | Schematic PDF |
| `02_PCB` | PCB project document (`.epro2`) |
| `03_Gerber` | Gerber fabrication archive |
| `04_3D` | 3D model archive |
| `05_BOM` | BOM spreadsheet and interactive BOM (HTML) |
| `06_PickAndPlace` | Pick-and-place / centroid file |
| `07_Project` | Full EasyEDA project archive (V1.4 and later) |

`07_Project` first appears in V1.4; V1.3 has no project archive. V1.6 changes only component values (C7 on VCC-PSRAM from 2.2 µF to 10 µF; C8/C9/C10/C13 from 2.2 µF to 4.7 µF; C25 remains 1 µF) and updates the silkscreen to V1.6. The PCB layout is unchanged from V1.5, so `02_PCB` carries the V1.5 standalone PCB project with a README explaining why; `03_Gerber`, `04_3D`, `05_BOM`, `06_PickAndPlace` and `07_Project` are refreshed 2026-12-24 exports.

Online downloads with direct links to every file: <https://yuzukihd.github.io/YuzukiNeko/hardware/download/>

Enclosures are not in this directory: the core board enclosure is [`03_Shell_3D/YuzukiNeko_case.3mf`](../03_Shell_3D/YuzukiNeko_case.3mf), and the YuzukiCube-M base board enclosure is [`04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip`](../04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip).

See the [repository README](../README.md) for the revision history, the V1.3 PD
silkscreen errata, and the V1.4-and-earlier microSD card-detect note.
