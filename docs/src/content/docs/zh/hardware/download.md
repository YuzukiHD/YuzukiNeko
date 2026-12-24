---
title: "硬件资料下载"
---

所有硬件设计文件都托管在 GitHub：<https://github.com/YuzukiHD/YuzukiNeko>。点击文件名在 GitHub 上打开，再点下载按钮（或 *Raw*）即可。需要全部文件时，克隆仓库或使用 *Code → Download ZIP*。

```bash
git clone https://github.com/YuzukiHD/YuzukiNeko.git
```

:::tip
请使用与你手上板子<strong>同一版本</strong>的文件。版本差异见[勘误与版本差异](errata.md)，目录结构见[硬件文件结构](files.md)。
:::

## 快速下载

| 要下载 | 地址 |
| --- | --- |
| 核心板设计文件 | [V1.6](#v16) · [V1.5](#v15) · [V1.4](#v14) · [V1.3](#v13) |
| 底板设计文件 | [YuzukiCube-M V1.0](#yuzukicube-m-底板-v10) |
| 核心板外壳 | [`YuzukiNeko_case.3mf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/03_Shell_3D/YuzukiNeko_case.3mf) |
| 底板外壳 | [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) · [下壳 STL](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl) |
| 外壳打印说明 | [3D 打印外壳](../shell.md) |
| 固件镜像 | [`02_Firmware/`](https://github.com/YuzukiHD/YuzukiNeko/tree/main/02_Firmware) |

## YuzukiNeko

### V1.6

[浏览目录](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.6)

V1.6 把 VCC-PSRAM 去耦电容 C7 从 2.2 µF 增大到 10 µF，C8/C9/C10/C13 从 2.2 µF 增大到 4.7 µF；C25 保持 1 µF。PCB 布局与 V1.5 相同；完整工程、Gerber、三维模型、BOM 和贴片坐标均为重新导出的 2026-12-24 文件。单独的 PCB 工程仍是未变化的 V1.5 文件（原因见 `02_PCB` 中的 README）。说明见[勘误与版本差异](errata.md)。

| 项目 | 文件 |
| --- | --- |
| 原理图 | [`SCH_Schematic1_2026-12-24.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/01_SCH/SCH_Schematic1_2026-12-24.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/02_PCB/ProDoc_PCB1_2026-09-27.epro2) |
| Gerber | [`Gerber_PCB1_2026-12-24.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/03_Gerber/Gerber_PCB1_2026-12-24.zip) |
| 三维模型 | [`3D_PCB1_2026-12-24.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/04_3D/3D_PCB1_2026-12-24.zip) |
| 物料清单 | [`BOM_YuzukiNeko_PCB1_2026-12-24.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/05_BOM/BOM_YuzukiNeko_PCB1_2026-12-24.xlsx) |
| 贴片坐标 | [`PickAndPlace_PCB1_2026_12_24.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/06_PickAndPlace/PickAndPlace_PCB1_2026_12_24.xlsx) |
| 完整工程 | [`ProDoc_YuzukiNeko_2026-12-24.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.6/07_Project/ProDoc_YuzukiNeko_2026-12-24.epro2) |

### V1.5

[浏览目录](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.5)

| 项目 | 文件 |
| --- | --- |
| 原理图 | [`SCH_Schematic1_2026-09-27.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/01_SCH/SCH_Schematic1_2026-09-27.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/02_PCB/ProDoc_PCB1_2026-09-27.epro2) |
| Gerber | [`Gerber_PCB1_2026-09-27.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/03_Gerber/Gerber_PCB1_2026-09-27.zip) |
| 三维模型 | [`3D_PCB1_2026-09-27.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/04_3D/3D_PCB1_2026-09-27.zip) |
| 物料清单 | [`BOM_Board1_PCB1_2026-09-27.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/05_BOM/BOM_Board1_PCB1_2026-09-27.xlsx) |
| 贴片坐标 | [`PickAndPlace_PCB1_2026_09_27.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/06_PickAndPlace/PickAndPlace_PCB1_2026_09_27.xlsx) |
| 完整工程 | [`ProDoc_Board1_2026-09-27.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.5/07_Project/ProDoc_Board1_2026-09-27.epro2) |

### V1.4

[浏览目录](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.4)

| 项目 | 文件 |
| --- | --- |
| 原理图 | [`SCH_Schematic1_2026-09-04.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/01_SCH/SCH_Schematic1_2026-09-04.pdf) |
| PCB | [`ProDoc_PCB1_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/02_PCB/ProDoc_PCB1_2026-09-04.epro2) |
| Gerber | [`Gerber_PCB1_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/03_Gerber/Gerber_PCB1_2026-09-04.zip) |
| 三维模型 | [`3D_PCB1_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/04_3D/3D_PCB1_2026-09-04.zip) |
| 物料清单 | [`BOM_Board1_PCB1_2026-09-04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/05_BOM/BOM_Board1_PCB1_2026-09-04.xlsx) |
| 物料清单 | [`InteractiveBOM_PCB1_2026-9-4.html`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/05_BOM/InteractiveBOM_PCB1_2026-9-4.html) |
| 贴片坐标 | [`PickAndPlace_PCB1_2026_09_04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/06_PickAndPlace/PickAndPlace_PCB1_2026_09_04.xlsx) |
| 完整工程 | [`ProDoc_Board1_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/07_Project/ProDoc_Board1_2026-09-04.epro2) |

### V1.3

[浏览目录](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.3)

| 项目 | 文件 |
| --- | --- |
| 原理图 | [`SCH_Schematic1_V1.3_2026-09-04.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/01_SCH/SCH_Schematic1_V1.3_2026-09-04.pdf) |
| PCB | [`ProDoc_PCB1_V1.3_2026-09-04.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/02_PCB/ProDoc_PCB1_V1.3_2026-09-04.epro2) |
| Gerber | [`Gerber_PCB1_V1.3_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/03_Gerber/Gerber_PCB1_V1.3_2026-09-04.zip) |
| 三维模型 | [`3D_PCB1_V1.3_2026-09-04.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/04_3D/3D_PCB1_V1.3_2026-09-04.zip) |
| 物料清单 | [`BOM_Board1_V1.3_PCB1_2026-09-04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/05_BOM/BOM_Board1_V1.3_PCB1_2026-09-04.xlsx) |
| 物料清单 | [`InteractiveBOM_V1.3_PCB1_2026-9-4.html`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/05_BOM/InteractiveBOM_V1.3_PCB1_2026-9-4.html) |
| 贴片坐标 | [`PickAndPlace_PCB1_V1.3_2026_09_04.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/06_PickAndPlace/PickAndPlace_PCB1_V1.3_2026_09_04.xlsx) |

## YuzukiCube-M 底板 V1.0

[浏览目录](https://github.com/YuzukiHD/YuzukiNeko/tree/main/04_BaseBoard/V1.0)

| 项目 | 文件 |
| --- | --- |
| 原理图 | [`SCH_Schematic2_2026-10-10.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/01_SCH/SCH_Schematic2_2026-10-10.pdf) |
| PCB | [`ProDoc_PCB2_2026-10-10.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/02_PCB/ProDoc_PCB2_2026-10-10.epro2) |
| Gerber | [`Gerber_PCB2_2026-10-10.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/03_Gerber/Gerber_PCB2_2026-10-10.zip) |
| 三维模型（PCB） | [`3D_PCB2_2026-10-10.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3D_PCB2_2026-10-10.zip) |
| 外壳（上下壳 STL） | [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) |
| 外壳（下壳单件） | [`3DShell_3DShell_PCB2_B.stl`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl) |
| 物料清单 | [`BOM_YuzukiCube-M1_PCB2_2026-10-10.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/05_BOM/BOM_YuzukiCube-M1_PCB2_2026-10-10.xlsx) |
| 贴片坐标 | [`PickAndPlace_PCB2_2026_10_10.xlsx`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/06_PickAndPlace/PickAndPlace_PCB2_2026_10_10.xlsx) |
| 完整工程 | [`ProDoc_YuzukiCube-M_2026-10-09.epro2`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/07_Project/ProDoc_YuzukiCube-M_2026-10-09.epro2) |

## 外壳

两个外壳文件的地址都在上面的[快速下载](#快速下载)表里。预览图、打印建议和两者的区别见 [3D 打印外壳](../shell.md)。

## 协议

以 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 发布，另有说明的除外。
