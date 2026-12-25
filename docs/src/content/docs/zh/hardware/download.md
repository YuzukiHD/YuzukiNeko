---
title: "硬件资料下载"
---

所有硬件设计文件都放在 GitHub 仓库 <https://github.com/YuzukiHD/YuzukiNeko>。点下面表格里的文件名跳到 GitHub 后点下载（或 *Raw*）即可；要一次拉全套文件，直接克隆仓库或点 *Code → Download ZIP*：

```bash
git clone https://github.com/YuzukiHD/YuzukiNeko.git
```

:::tip
下载前先核对你手上板子的丝印版本号，**只用同版本的原理图和工程文件**。各版本差异见[勘误与版本差异](errata.md)。
:::

## 快速入口

| 要找什么 | 直达链接 |
| --- | --- |
| 核心板设计文件 | [V1.6](#v16) · [V1.5](#v15) · [V1.4](#v14) · [V1.3](#v13) |
| 底板设计文件 | [YuzukiCube-M 底板 V1.0](#yuzukicube-m-底板-v10)（硬件规格见[底板说明](baseboard.md)） |
| 核心板外壳 | [`YuzukiNeko_case.3mf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/03_Shell_3D/YuzukiNeko_case.3mf) |
| 底板外壳 | [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) · [下壳 STL](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl) |
| 外壳预览与打印建议 | [3D 打印外壳](shell.md) |
| 预编译固件镜像 | [`02_Firmware/`](https://github.com/YuzukiHD/YuzukiNeko/tree/main/02_Firmware) |

## 目录结构与用法

核心板文件按版本分在 `01_Hardware/V1.3`–`V1.6`，底板文件在 `04_BaseBoard/V1.0`，每个版本下面都是同一套七级目录：

| 目录 | 放什么 | 怎么用 |
| --- | --- | --- |
| `01_SCH/` | 原理图（PDF） | 查引脚、GPADC 通道和板载器件，接线以它为准 |
| `02_PCB/` | PCB 文件（嘉立创 EDA Pro `.epro2`） | 查看走线与封装 |
| `03_Gerber/` | 生产用 Gerber（ZIP） | 直接提交板厂打样 |
| `04_3D/` | PCB 三维模型（ZIP，底板目录另含外壳 STL） | 核对结构尺寸或自制外壳 |
| `05_BOM/` | 物料清单（XLSX；V1.3/V1.4 另带交互式 HTML BOM） | 配料、贴片核对 |
| `06_PickAndPlace/` | 贴片坐标（XLSX） | SMT 贴片加工 |
| `07_Project/` | 完整工程（`.epro2`，V1.4 及以后提供） | 用嘉立创 EDA Pro 修改设计 |

## 核心板（YuzukiNeko）

### V1.6

[浏览目录](https://github.com/YuzukiHD/YuzukiNeko/tree/main/01_Hardware/V1.6)

V1.6 将 VCC-PSRAM 去耦电容 C7 由 2.2 µF 增至 10 µF，C8/C9/C10/C13 由 2.2 µF 增至 4.7 µF（C25 保持 1 µF），用于稳定 252 MHz 32 MiB PSRAM。PCB 布局与 V1.5 相同，因此单独的 `02_PCB` 仍是 V1.5 文件（见该目录 README），其余原理图、Gerber、3D、BOM、贴片坐标和完整工程均为 2026-12-24 重新导出。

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
| 交互式 BOM | [`InteractiveBOM_PCB1_2026-9-4.html`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.4/05_BOM/InteractiveBOM_PCB1_2026-9-4.html) |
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
| 交互式 BOM | [`InteractiveBOM_V1.3_PCB1_2026-9-4.html`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/01_Hardware/V1.3/05_BOM/InteractiveBOM_V1.3_PCB1_2026-9-4.html) |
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

## 协议

硬件设计文件以 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 发布，另有说明的除外（核心板外壳采用 CC BY-NC-SA，见 [3D 打印外壳](shell.md)）。
