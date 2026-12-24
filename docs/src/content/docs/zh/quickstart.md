---
title: "快速开始"
---

:::tip
第一次接触开发板？先看[零基础入门](beginner/index.md)，从认识板子和接线开始。
:::

本文带你用最短路径让板子跑起来。两条路线任选其一，<strong>都需要先能让板子进入 FEL 下载模式</strong>。

## 你需要准备

- 一块 YuzukiNeko，一根 <strong>USB 数据线</strong>（不是纯充电线）。板子只有一个 USB-C 口，它既供电，也是 FEL 下载口和 USB 设备/主机口。
- 一个 <strong>USB 转串口适配器</strong>（3.3 V 电平），用来看控制台输出。串口默认 115200 8N1，无流控。
- 一台 Windows / Linux / macOS 主机。
- 下载工具 <strong>xfel</strong> 或 <strong>rfel</strong>，见 [FEL 下载模式与工具](boot/fel.md)。

:::tip
所有外部接口都按 <strong>3.3 V 逻辑</strong>设计，`5V` 脚只是电源，不要把 5 V 信号接到 GPIO 上。
:::

## 认清你的板子版本

丝印和 PCB 上写着版本号。版本不同，引脚标号和部分元件不同，开始前先看一眼：

| 版本 | 要点 |
| --- | --- |
| V1.3 | PD 脚丝印错误（`PD10` 起比真实 GPIO 少 2），<strong>按[勘误表](hardware/errata.md)换算</strong>；microSD 检测下拉偏大 |
| V1.4 | 丝印已更正；microSD 检测下拉 `R11` 仍是 10 kΩ，换成 1 kΩ 即可 |
| V1.6 | VCC-PSRAM 的 C7 由 2.2 µF 增大到 10 µF（C8/C9/C10/C13 增大到 4.7 µF），稳定运行 252 MHz 32 MiB PSRAM |
| V1.5 | 增加 PSRAM 专用 LDO，支持 32 MiB PSRAM；`R11` 已改为 1 kΩ |

详见[勘误与版本差异](hardware/errata.md)。

## 路线 A：刷入 RustSBI + Asterinas，进入 BusyBox shell

适合想直接看到一个能交互的系统。镜像已经放在仓库的 `02_Firmware/RustSBI-Asterinas/` 中。

1. 按住 <strong>FEL</strong> 键，接上 USB 线，松开按键。
2. 检查 FEL 连接：
   ```sh
   xfel version
   xfel spinor
   ```
   应识别出 F101（chip ID `0x00193700`）和 16 MiB Flash。
3. （强烈建议）先备份原有 Flash：
   ```sh
   xfel spinor read 0x0 0x1000000 neko-backup.bin
   ```
4. 写入并回读校验：
   ```sh
   xfel spinor write 0x0 yuzukineko-rustsbi-asterinas.img
   xfel spinor read 0x0 0x6d0000 readback.img
   sha256sum yuzukineko-rustsbi-asterinas.img readback.img
   ```
   镜像大小 7,143,424 字节，正好是 `0x6d0000`，所以读回的范围与镜像等长，两个摘要应一致，并与 `SHA256SUMS` 中的记录相同。细节见[固件页](dev/asterinas/rustsbi-asterinas.md)。
5. 松开 FEL 键，复位：
   ```sh
   xfel reset
   ```
6. 串口终端 115200 8N1 打开，进入 BusyBox shell。

完整说明与单独替换各组件的方法见 [RustSBI + Asterinas](dev/asterinas/rustsbi-asterinas.md)。

:::tip
想要改动能保留（可写根文件系统，重启后仍在），或者需要 RV64I 版本，可以改用[预编译镜像](dev/linux/linux-prebuilt.md)里的 Linux 镜像。流程一样，但那个镜像覆盖整片 16 MiB，写入时会一并覆盖板上持久化的数据。
:::

## 路线 B：用 Zephyr 开发

适合需要完整 RTOS、驱动和多媒体功能的用户。Zephyr 的 `yuzukineko` 板级支持在 F101 工作区内，见 [Zephyr](dev/zephyr/index.md)。

Zephyr 4.2.2 与 4.5.0 同时保留，先按[版本指南](dev/zephyr/zephyr-4-5.md)选择配套分支。开发优先用 RAM 下载或保留空启动区的 XIP loader 流程。独立启动镜像和 UF2 安装会改变自动 FEL 行为。应用入口见 [NekoBox](dev/zephyr/apps/nekobox.md)、[Miracast](dev/zephyr/apps/miracast.md) 与 [DLNA](dev/zephyr/components/dlna.md)。

## 下一步

- 想接外设 → [引脚排布](hardware/pinout.md)
- 想要原理图或外壳 → [硬件资料下载](hardware/download.md)、[3D 打印外壳](shell.md)
- 想拖放 `.uf2` 烧录 → [UF2 拖放烧录](dev/zephyr/zephyr-uf2.md)
- 遇到问题 → [常见问题](faq.md)
