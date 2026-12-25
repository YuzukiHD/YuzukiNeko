---
title: "板卡概览"
---

这一页汇总 YuzukiNeko 核心板的硬件构成、板上已经被占用的引脚、现有软件的常用引脚约定以及供电边界。具体 40 脚排布和复用表看[引脚排布](pinout.md)和[引脚复用 (MUX)](mux.md)，底板规格看 [YuzukiCube-M 底板](baseboard.md)。

## 主要器件

| 部件 | 规格与说明 |
| --- | --- |
| SoC | F101S3（V1.5/V1.6 的 32 MiB 版为 F101S4），QFN68（7 mm × 7 mm），单核玄铁 C907 RISC-V（rv32imacfdv，支持切 64 位，带 MMU；Zephyr 可选机器态 Sv32 与按需分页） |
| 缓存 | 32 KB I-cache + 16 KB D-cache（缓存行 64 字节） |
| PSRAM | SiP 16 位 PSRAM：F101S3 为 16 MiB，V1.5/V1.6 的 F101S4 版本为 32 MiB |
| NOR Flash | 16 MiB 外部 SPI NOR，支持 XIP，存放启动加载器和系统固件 |
| USB | 1 个 USB-C 口，对应 1 路 USB 2.0 DRD，同时作为 FEL 下载口 |
| microSD | 板载 TF 卡座，接 SMHC0（`PF0`–`PF5`），卡检测为 `PF6` |
| 按键 | `FEL` 按键：上电或复位时按住进入下载模式 |
| 排针 | 2 × 20 排针，Pico 外形，详见[引脚排布](pinout.md) |

## 板上已被占用的引脚

下面这些引脚核心板自己已经用掉了，画扩展板或接外设时别撞车：

| 引脚 | 板上用途 | 注意事项 |
| --- | --- | --- |
| `PF0`–`PF5` | microSD（SMHC0） | 与 JTAG（`PF0/1/3/5` mux 4）复用，用 JTAG 调试时 TF 卡不能同时用 |
| `PF6` | microSD 卡检测（CD） | V1.4 及更早板子的下拉电阻偏大，需要换电阻或降驱动强度，见[勘误](errata.md) |
| `PC0`–`PC5` | SPI NOR Flash | 未引出到排针，属于系统存储资源 |
| `FEL` 键 | 进入下载模式 | 板载独立按键，未引出到排针 |

## 软件常见的引脚约定

下面这组是各套软件默认使用的排针分配，不是核心板焊死的连接；如果你直接刷官方镜像，就按这个接：

| 引脚 | 默认用途 | 说明 |
| --- | --- | --- |
| `PB0` / `PB1` | UART1 TX / RX（控制台串口） | YuzukiNeko 的 Zephyr、Linux、RT-Thread、ESP-IDF、Arduino、Asterinas 均默认走这里 |
| `PD4` / `PE10` | 底板音频功放使能 / Wi-Fi 电源使能 | YuzukiCube-M 底板布线；注意 F101 EVB 的功放脚不同（在 `PE10`），不能直接互换 |
| `PE2` | 底板 Wi-Fi SDIO 时钟 | 在底板配置里给 Wi-Fi 用，不作 USB VBUS 开关 |
| `PD5` | UF2 下载器按键（接地有效，内部上拉） | 上电按住进入 `F101BOOT`，底板 `SW1` 接的就是这脚，见 [UF2 拖放烧录](../dev/zephyr/zephyr-uf2.md) |
| `PD0`–`PD22` | 显示接口（RGB / MIPI DSI） | RGB 屏会占整组，MIPI DSI 只用其中一部分，具体看对应板级 DTS |

:::caution
虽然 YuzukiNeko 官方移植统一把控制台放在 UART1（`PB0`/`PB1`），但面向 **F101 EVB** 的固件（如当前 UEFI 仓库）控制台在 UART3（`PE8`/`PE9`）。接线前先看清楚自己刷的是哪块板子的固件。
:::

另外有两处软件现状提前留意一下：一是即便板子焊了 32 MiB PSRAM（F101S4），目前 Zephyr 默认设备树仍按 16 MiB 配，要用满 32 MiB 需自行调整 DTS 并验证；二是 `PF6` 虽然接了硬件卡检测，但当前 Zephyr DTS 没启用 `cd-gpios`，NekoBox 是靠直接挂载/读卡来探测 TF 卡的。

## 电源

- `5V`（排针第 1 行右侧）：连到 USB-C 的 VBUS。
- `3V3`（排针第 1 行左侧）：板载 3.3 V 稳压输出，不要从外部灌电。
- 所有 GPIO 都是 3.3 V 逻辑，具体电气极限、ADC 量程和基准电压以 F101 数据手册和对应版本原理图为准。

## 硬件版本

最新硬件版本是 **V1.6**。V1.3 丝印偏移、V1.4 `R11` 下拉、V1.5 专用 PSRAM LDO 以及 V1.6 的 252 MHz 去耦电容改进，详见[勘误与版本差异](errata.md)；常用外设接法见[常用外设引脚组合](groups.md)。
