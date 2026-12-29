---
title: "系统选型与对比"
---

YuzukiNeko 目前适配了七套软件生态。先看你要拿板子干什么，再选一套往下看，不必把七章全翻一遍。

## 一眼选系统

| 你想做什么 | 建议选 | 为什么 |
| --- | --- | --- |
| 几分钟跑起外设，用熟悉的 `setup()` / `loop()` | [Arduino](arduino/index.md) | 装完 Boards Manager 就能写 sketch，不用折腾编译整套 RTOS |
| 玩屏幕、投屏、视频硬解、模拟器、Wi-Fi/蓝牙或 RVV | [Zephyr](zephyr/index.md) | 驱动和应用最全，NekoBox、Miracast、LVGL、MicroPython 都在这里 |
| 习惯 RT-Thread 设备模型和 SCons | [RT-Thread](rt-thread/index.md) | 常用外设和显示、音频、VDEC、USB 副屏基本齐备 |
| 习惯 ESP-IDF API 和 `idf.py` | [ESP-IDF](esp-idf/index.md) | 标准 ESP-IDF 驱动接口，带 AIC8800 Wi-Fi（仅 RAM 启动） |
| 需要标准 Linux Shell 和掉电不丢的根文件系统 | [Linux](linux/index.md) | 提供开箱即刷的 16 MiB 预编译镜像（F101S3），也支持用 Buildroot 一条命令为 F101S3 / F101S4 构建 |
| 体验纯 Rust 内核和 RustSBI 启动链 | [Asterinas (RustSBI)](asterinas/rustsbi-asterinas.md) | 有现成的 7 MiB 预编译镜像，刷进去就能进 BusyBox |
| 折腾 RV64 OpenSBI + UEFI 启动菜单（F101 EVB） | [UEFI (EDK II)](uefi/index.md) | 演示 C907 切 RV64 跑 EDK II 与 GOP 显示，目前仅适配 EVB |

## 七套生态横向对比

| 系统 | CPU 模式 | 启动与存储 | 主要外设支持 | 板型与内存基线 |
| --- | --- | --- | --- | --- |
| [Zephyr](zephyr/index.md) | RV32（支持 RVV） | RAM、XIP、UF2、NOR | 最全：显示、触摸、G2D、VDEC、音频、USB、Wi-Fi、蓝牙、SD | YuzukiNeko / F101 EVB；默认 DTS 按 16 MiB RAM 配 |
| [Arduino](arduino/index.md) | RV32 | 写 SPI NOR（加载器 + 核心 + sketch） | GPIO、总线、显示/DBI/G2D、音频、SD、USB、视频解码 | YuzukiNeko / F101 EVB；支持 S3（16 MiB）和 S4（32 MiB） |
| [RT-Thread](rt-thread/index.md) | RV32 | FEL RAM 启动 | GPIO、总线、触摸、SPIF NOR/XIP、显示、G2D、VDEC、音频、USB | YuzukiNeko；16 MiB PSRAM 基线 |
| [ESP-IDF](esp-idf/index.md) | RV32 | 仅 FEL RAM 启动（无 NOR 引导） | GPIO、总线、触摸、NOR/NVS、显示、音频、DMA/PPA/JPEG、Wi-Fi（仅 STA） | YuzukiNeko；支持配置 16 MiB 或 32 MiB PSRAM |
| [Linux](linux/index.md) | RV32 / RV64I | 整片 16 MiB NOR（SquashFS + JFFS2）或 FEL | UART、I2C、SPI、NOR、SD、DSI 显示、G2D、VDEC、USB（无音频与网络） | YuzukiNeko；从源码支持 F101S3（16 MiB）和 F101S4（32 MiB）；预编译镜像面向 F101S3 |
| [Asterinas](asterinas/rustsbi-asterinas.md) | RV32 | NOR 前 7 MiB（带 BusyBox initramfs） | UART 控制台与基础内核示例 | YuzukiNeko F101S3（16 MiB） |
| [UEFI (EDK II)](uefi/index.md) | RV64 | FEL RAM 启动 | RGB 屏 GOP、SBI 串口控制台、UiApp、UEFI Shell | **仅 F101 EVB**（UART3 + RGB 屏 + 16 MiB）；YuzukiNeko 需另加变体 |

:::tip
上面几套系统的设备树、Kconfig 和 API 各用各的，不能混着抄配置；但它们共用同一套底层硬件和 FEL 下载机制。
:::

## 动手前先看这几页

不管选哪套系统，下面四页都是通用的基础，遇到烧录或启动问题先查这里：

- **进入下载模式与装工具**：[FEL 下载模式与工具](../boot/fel.md)（xfel / rfel、Zadig、udev）
- **写 Flash 前先备份**：[SPI NOR 布局与备份](../boot/flash-layout.md)（各套系统的 NOR 分区互不兼容）
- **把镜像载入内存跑（不擦 Flash）**：[PSRAM 初始化与 RAM 启动](../boot/psram-init.md)（S3 和 S4 的 helper 不同）
- **多系统启动链与引导切换**：[引导程序配置与多系统启动](../boot/bootloader.md)

还没接好线或没用过 FEL 的话，直接从[零基础入门](../beginner/index.md)开始。
