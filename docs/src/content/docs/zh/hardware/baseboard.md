---
title: "YuzukiCube-M 底板"
---

`04_BaseBoard/V1.0/` 是 YuzukiNeko 的扩展底板（载板）。底板上没有独立 SoC，而是把 YuzukiNeko 核心板作为 `U1`（BOM 里叫 `YuzukiNeko-SMT`，49 个焊盘）贴片焊上去，再把 MIPI DSI、SDIO、UART、TWI、CAN 和音频功放接到各个插座和器件上。

:::tip
工程文件叫 `YuzukiCube-M`，原理图标题栏写的还是 `YuzukiNeko`（`REV: V1.0`，2026-10-09），两者是同一块底板。
:::

:::tip
底板外壳用的是 [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip)，和核心板外壳 `YuzukiNeko_case.3mf` 不能互换。打印说明见 [3D 打印外壳](shell.md#底板外壳)。
:::

:::caution
下表引脚对应按底板原理图 [`SCH_Schematic2_2026-10-10.pdf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/01_SCH/SCH_Schematic2_2026-10-10.pdf) 整理，网络名用的是**核心板实际 GPIO 编号**。如果你焊的是 V1.3 核心板，丝印请按[勘误](errata.md#v13pd-丝印编号错误)换算。
:::

| 底板实物图 | 底板原理图 |
| --- | --- |
| <img src="assets/figures/base-board.webp" loading="eager" alt="已安装核心板的 YuzukiCube-M 底板整板照片"> | <img src="assets/figures/base-board-sch.webp" loading="eager" alt="YuzukiCube-M 底板原理图"> |

## 板载器件

| 位号 | 器件 | 作用 |
| --- | --- | --- |
| `U1` | YuzukiNeko-SMT | 核心板本体，49 个焊盘，底板其余电路都挂在它上面 |
| `U3` | AIC8800D80 | Wi-Fi / 蓝牙模块（LGA-44），天线走 `RF1` |
| `U5` | TJA1051T/3/1J | CAN 收发器，接 CAN0，差分线 `CANH` / `CANL` 引到 `CN1` |
| `U2` | LPA4890MSF | 音频功放，输入来自板内 `HPOUT`，输出 `SPKR+` / `SPKR-` |
| `U4` | RY3730 | 背光升压（`L1` 4.7 µH、`D1` B5819WS），输出 `VLED-A` / `VLED-K` |
| `U10` | MT3520B | DC-DC 降压，`VSYS-5V` → `VCC-3V3`（`L2` 2.2 µH） |
| `FPC1` | FPC-05F-40PH20 | 40 脚 0.5 mm FPC：MIPI DSI + 背光 + 电容触摸 |
| `CN1` | HC-1.25-2PLT | 2 脚 1.25 mm，`CANH` / `CANL` |
| `CN2` | 1.25-5P WT | 5 脚 1.25 mm，引出 `UART1-RX/TX` 与 `UART4-RX/TX` |
| `CN3` | HC-1.25-2PLT | 2 脚 1.25 mm，`SPKR+` / `SPKR-` 喇叭输出 |
| `RF1` | BWIPX-1-001E | IPEX / u.FL 天线座（Wi-Fi / 蓝牙） |
| `H1` | 2.54 mm 2 脚排针 | 引出 `VSYS-5V` 与 `GND` |
| `SW1` | TC-6615-5-260G | 轻触开关，接 `PD5`（`DOWN` 网络） |

## 占用的模块引脚

| 模块引脚 | 底板网络 | 用途 |
| --- | --- | --- |
| `PD0` / `PD1` | `CTP-SCK` / `CTP-SDA` | 电容触摸 TWI1（F4） |
| `PD2` / `PD3` | `CTP-INT` / `CTP-RST` | 触摸中断与复位 |
| `PD4` | `PA-SHDN` | 音频功放使能 |
| `PD5` | `DOWN` | 按键 `SW1`，与 UF2 下载器按键共用同一引脚 |
| `PD6` / `PD7` | `UART4-TX` / `UART4-RX` | 串口，引到 `CN2`（F5） |
| `PD8` | `BT-RST-N` | 蓝牙复位 |
| `PD9` | `DSI-RST` | 显示复位 |
| `PD12`–`PD21` | `DSI-D0P/N`、`DSI-D1P/N`、`DSI-CKP/N`、`DSI-D2P/N`、`DSI-D3P/N` | MIPI DSI，4 条数据通道加时钟（F4） |
| `PD22` | `DSI-PWM` | 背光调光（F4 PWM0-2） |
| `PB0` / `PB1` | `UART1-TX` / `UART1-RX` | 串口，引到 `CN2`（F4） |
| `PB2` / `PB3` | `CAN-TX` / `CAN-RX` | CAN0，接 `U5`（F6） |
| `PE0`–`PE5` | `SDC2-D1`、`SDC2-D0`、`SDC2-CLK`、`SDC2-CMD`、`SDC2-D3`、`SDC2-D2` | Wi-Fi SDIO（F9） |
| `PE6`–`PE9` | `UART2-TX`、`UART2-RX`、`UART2-RTS`、`UART2-CTS` | 蓝牙 HCI 串口（F3） |
| `PE10` | `WL-REG-ON` | Wi-Fi 模块上电使能 |

:::tip
`PB0` / `PB1` 正好是 YuzukiNeko 官方固件默认的控制台串口，所以焊上底板后直接接 `CN2` 就能看日志。物理插拔顺序和新手排错见[底板接线](../beginner/base-board.md)。
:::

## 对外接口

### 串口：CN2

5 脚 1.25 mm 插座，引出 UART1（控制台）和 UART4：

| 针 | 信号 | 说明 |
| --- | --- | --- |
| 1 | `UART1-RX` | 板子接收 |
| 2 | `UART1-TX` | 板子发送 |
| 3 | `UART4-RX` | 第二组串口 |
| 4 | `UART4-TX` | 第二组串口 |
| 5 | `GND` | 信号地 |

| CN2 实物图 | CN2 原理图 |
| --- | --- |
| <img src="assets/figures/cn2.webp" loading="eager" alt="CN2 5 针串口插座"> | <img src="assets/figures/cn2-sch.webp" loading="eager" alt="CN2 UART1 和 UART4 原理图"> |

### CAN：CN1

CAN 收发器 `U5` 输出端（`U5` 由 `VSYS-5V` 供电，`VIO` 接 `VSYS-3V3`）：

| 针 | 信号 | 说明 |
| --- | --- | --- |
| 1 | `CANH` | CAN 高 |
| 2 | `CANL` | CAN 低 |
| 3/4 | `GND` | 屏蔽/地 |

| CN1 实物图 | CN1 原理图 |
| --- | --- |
| <img src="assets/figures/cn1.webp" loading="eager" alt="CN1 CAN 插座"> | <img src="assets/figures/cn1-sch.webp" loading="eager" alt="CN1 与 U5 CAN 收发器原理图"> |

### 喇叭：CN3

接在功放 `U2` 输出端。`HPOUT` 是板内网络，经 `C10` 送到 `U2` 的 `+IN`，没有外部音频输入座：

| 针 | 信号 | 说明 |
| --- | --- | --- |
| 1 | `SPKR-` | 喇叭负端 |
| 2 | `SPKR+` | 喇叭正端 |
| 3/4 | `GND` | 屏蔽/地 |

| CN3 实物图 | CN3 原理图 |
| --- | --- |
| <img src="assets/figures/cn3.webp" loading="eager" alt="CN3 喇叭插座"> | <img src="assets/figures/cn3-sch.webp" loading="eager" alt="CN3 与 U2 音频功放原理图"> |

### 按键和 5 V 排针：SW1 / H1

`SW1` 接 `PD5`（`DOWN`），和 UF2 下载器按键是同一脚。`H1` 引出 `VSYS-5V` 与 `GND`，只作供电输出，不要从这里反过来给底板供电。

<img src="assets/figures/sw1-h1.webp" loading="eager" alt="SW1 按键与 H1 5V 排针">

## 显示与触摸

`FPC1` 用一根 40 脚排线同时带走三组信号：

- **MIPI DSI**：`DSI-D0P/N`、`DSI-D1P/N`、`DSI-CKP/N`、`DSI-D2P/N`、`DSI-D3P/N`，复位走 `PD9`（`DSI-RST`）。
- **背光**：`VLED-A` 来自 `U4` 升压输出，回路为 `VLED-K`，亮度由 `PD22`（`DSI-PWM`）调光。
- **电容触摸**：`CTP-SCK` / `CTP-SDA` 走 TWI1，中断和复位分别是 `CTP-INT` / `CTP-RST`。

| FPC1 实物图 | FPC1 原理图 |
| --- | --- |
| <img src="assets/figures/fpc1.webp" loading="eager" alt="FPC1 屏幕排线座，已插入排线"> | <img src="assets/figures/fpc1-sch.webp" loading="eager" alt="FPC1 屏幕排线和背光、触摸原理图"> |

## 电源轨

底板没有电池和充电电路，所有电源都来自核心板的 USB-C：

- `VSYS-5V`：取自核心板 `5V` 脚（USB-C VBUS），供降压 `U10`、CAN 收发器 `U5`、功放 `U2` 和 `H1` 使用。
- `VCC-3V3`：`U10` 从 `VSYS-5V` 降压输出。
- `VSYS-3V3`：取自核心板的 `3V3` 输出。
- `VLED-A` / `VLED-K`：`U4` 升压输出，专供屏幕背光。

## 装上底板后的引脚冲突

- `PE0`–`PE5` 给了 Wi-Fi SDIO（而 I2S0 需要 `PE4`），`PD6`–`PD9` 也给了 `UART4`、`BT-RST-N`、`DSI-RST`，所以**底板上 I2S0 不能用**。
- YuzukiNeko 的板级配置用 `PD4`（`PA-SHDN`）开功放、`PE10` 开 `WL-REG-ON`，与这块底板一致；F101 EVB 的功放脚不同，不要照搬 EVB 配置。
- `PD0`–`PD3` 在裸核心板上可作普通 GPIO 或 SPI1，装上底板后固定给电容触摸使用。

## 设计文件

- [原理图（PDF）](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/01_SCH/SCH_Schematic2_2026-10-10.pdf)
- [PCB 三维模型（ZIP）](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3D_PCB2_2026-10-10.zip)
- [底板外壳上下壳（ZIP）](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) · [下壳单件（STL）](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl)
- [浏览 `04_BaseBoard/V1.0` 目录](https://github.com/YuzukiHD/YuzukiNeko/tree/main/04_BaseBoard/V1.0)

完整文件列表和目录说明见[硬件资料下载](download.md#目录结构与用法)，外壳说明见 [3D 打印外壳](shell.md)，协议见[许可证](../license.md)。
