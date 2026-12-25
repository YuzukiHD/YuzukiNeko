---
title: "YuzukiNeko Pico 开发板"
---

<p align="center">
  <img width="380" alt="YuzukiNeko 3D 渲染" src="assets/figures/yuzukineko-3d-render.webp">
</p>

YuzukiNeko 是一块基于 **Allwinner F101 系列 SoC** 的开发板，外形沿用 Raspberry Pi Pico 的 2 × 20 排针。板载 16 MiB PSRAM（F101S3；V1.5/V1.6 的 F101S4 版本为 32 MiB）和 16 MiB SPI NOR Flash（支持 XIP 就地执行），适合做 RISC-V 图形界面、显示、音视频播放和通用外设开发。硬件设计按 CC0 1.0 开源。

## 从哪里开始

| 你的目标 | 直接看这里 |
| --- | --- |
| 第一次玩开发板，从认板子、接线到刷机手把手走一遍 | [零基础入门](beginner/index.md) |
| 有嵌入式经验，几分钟把板子跑起来 | [上手指南](quickstart.md) |
| 查引脚、复用功能、版本勘误、底板或下原理图和外壳 | [硬件与资料总览](hardware/index.md) |
| 进 FEL、装 xfel/rfel、备份 Flash、RAM 启动或多系统引导 | [启动与烧录总览](boot/index.md) |
| 挑一套系统开始写代码（Zephyr / Arduino / RT-Thread / ESP-IDF / Linux / Asterinas / UEFI） | [系统选型与对比](dev/index.md) |
| 踩坑排错 | [常见问题](faq.md) |

## 板卡规格

| 项目 | 规格 |
| --- | --- |
| SoC | F101S3（V1.5/V1.6 的 32 MiB 版为 F101S4），单核玄铁 C907 RISC-V（rv32imacfdv，支持切 64 位），QFN68（7 mm × 7 mm） |
| 缓存 | 32 KB I-cache + 16 KB D-cache |
| 内存 | SiP 16 位 PSRAM：F101S3 为 16 MiB，F101S4 为 32 MiB |
| 存储 | 16 MiB 外部 SPI NOR Flash，支持 XIP |
| 扩展 | Pico 风格 2 × 20 排针 |
| USB | 1 个 USB-C 口，对应 SoC 的 USB 2.0 DRD 控制器（供电、FEL 下载与 USB 数据共用） |
| 其他 | microSD 卡座、`FEL` 按键 |
| 开源协议 | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)（硬件设计文件） |

:::caution
板载 NOR Flash 里放着引导程序和固件，动它之前先[备份整片 Flash](boot/flash-layout.md#备份整片-flash)。万一写坏启动区，板子会进不了系统（但按住 `FEL` 键上电仍能救回来）。
:::

即便板子焊的是 32 MiB PSRAM（F101S4），目前 Zephyr 默认设备树还是按 16 MiB 配的，多出来的 16 MiB 不会自动用上，需要自己改 DTS 并重新测试。

## SoC 能力

| 模块 | 能力上限 |
| --- | --- |
| 图像解码 | JPEG 最大 16384 × 16384；PNG 最大 2048 × 2048 |
| 图像/视频编码 | JPEG/MJPEG 最高 720p@30 fps，最大分辨率 8192 × 8192 |
| 显示处理 | 反交错最高 720p@60 fps；G2D 旋转与混合加速 |
| 视频输出 | RGB888 最高 1280 × 720@60 fps；单路 LVDS 最高 1366 × 768@60 fps；4 通道 MIPI DSI 最高 1280 × 800@60 fps |
| 音频 | 1 路 DAC（DACOUT）、I2S/PCM、OWA OUT |
| 安全 | 512 位 eFuse |
| 连接与外设 | USB 2.0 DRD × 1、SDIO 2.0、SPI × 2、UART × 6、TWI × 3、CAN × 2、PWM、IR_RX、GPADC、TPADC |

:::tip
上表是 F101 芯片本身的能力上限，不代表每项都引到了排针上，也不代表每套系统都做好了驱动。排针引出了什么看[引脚排布](hardware/pinout.md)，各套系统支持到哪一步看[系统选型与对比](dev/index.md)。
:::

## 相关仓库

- 开发板与固件：<https://github.com/YuzukiHD/YuzukiNeko>
- SyterKit（引导程序）：<https://github.com/YuzukiHD/SyterKit>
- 下载工具：[xfel](https://github.com/xboot/xfel) · [rfel](https://github.com/rustsbi/allwinner-hal/tree/main/rfel)
- Arduino 核心：<https://github.com/YuzukiHD/Arduino>
- EDK II 构建脚本：<https://github.com/YuzukiHD/edk2-build>
