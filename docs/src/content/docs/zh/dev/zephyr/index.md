---
title: "Zephyr 开发"
---

:::note[双版本并行]
F101 的 Zephyr 移植维护在 [`YuzukiHD/zephyr`](https://github.com/YuzukiHD/zephyr)，应用与扩展组件在 [`YuzukiHD/zephyr-components`](https://github.com/YuzukiHD/zephyr-components)。目前 **4.2.2**（`zephyr-v4.2.2-f101`）与 **4.5.0**（`zephyr-v4.5.0-f101`）并行：本章既有示例默认基于 4.2.2，两版差异与迁移见 [Zephyr 4.2.2 与 4.5.0](zephyr-4-5.md)。
:::

## 架构与阅读路线

```mermaid
flowchart LR
    START["1. 入门与构建<br/>环境 · 源码 · RAM/XIP · UF2"] --> APPS["2. 应用手册（17 篇）<br/>NekoBox · 投屏 · 模拟器 · 脚本/AI"]
    START --> DRV["3. 驱动手册（12 篇）<br/>总线 · 显示/G2D/VDEC · 音频 · SD/USB"]
    START --> COMP["4. 组件与协议栈（8 篇）<br/>CherryUSB · Wi-Fi/BT · FAT · MP4/AAC"]
    START --> RVV["5. 向量扩展 (RVV)<br/>RVV 指南 · FFT 实测"]
```

- **第一次配环境并跑通 `hello_world`**：按顺序读 [1. 配置开发环境](zephyr-setup-env.md) → [2. 获取 Zephyr 代码](zephyr-get-source.md) → [3. 编译与运行](zephyr-build-run.md)。
- **需要脱机掉电自启或 U 盘拖放 `.uf2`**：看 [4. 独立启动与 UF2 烧录](zephyr-uf2.md)。
- **想直接跑现成应用（媒体盒、投屏、模拟器、MicroPython 等）**：看 [应用总览](apps/index.md)（含全部 17 个应用的 RAM/XIP 模式与硬件需求表）。
- **要写自己的外设驱动或业务代码**：看 [驱动总览](drivers/index.md) 与 [组件与协议栈总览](components/index.md)。
- **想榨干玄铁 C907 向量指令**：看 [RVV 开发指南](zephyr-riscv-vector.md) 与 [RVV FFT 示例](zephyr-rvv-fft.md)。

## 平台与板级规格

| 项目 | 说明 |
| --- | --- |
| SoC | `sun252i_f101`（玄铁 C907 `rv32imafdcv`，支持 RVV 与可选机器态 Sv32 MMU，默认 DTS 配 16 MiB PSRAM） |
| 支持板级 | `yuzukineko`（控制台 UART1 `PB00`/`PB01`）、`f101_evb`（控制台 UART3 `PE08`/`PE09`） |
| 工具链与构建 | 玄铁 900 elf-newlib GCC（`cross-compile`，免装 Zephyr SDK）+ `west build` |
| 核心外设支持 | 时钟/DMA/WDT/hwinfo、GPIO/UART/I2C/SPI/PWM、SPIF NOR (XIP)、显示 (RGB/DSI/LVDS)/G2D/VDEC、音频、CherryUSB、SDHC/FAT、GT967 触摸、AIC8800 Wi-Fi/蓝牙 |

:::tip
动 Flash 前先看 [FEL 下载模式与工具](../../boot/fel.md)和 [SPI NOR 布局与备份](../../boot/flash-layout.md)。还在对比其他系统请看[系统选型与对比](../index.md)。
:::
