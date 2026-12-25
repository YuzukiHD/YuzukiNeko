---
title: "RT-Thread 开发"
---

YuzukiNeko 的 RT-Thread 5.3 移植维护在 [`YuzukiHD/rt-thread`](https://github.com/YuzukiHD/rt-thread) 的 `rtt-5.3.0-f101` 分支（BSP 路径为 `bsp/allwinner-hal/sun252iw2`），上游 RT-Thread 主线不包含该板支持。

## 当前 BSP 规格

| 项目 | 配置 |
| --- | --- |
| CPU | 玄铁 C907，RV32 机器态，`ilp32d`，带浮点与缓存 |
| 内存 | 16 MiB PSRAM（起点 `0x40000000`，默认堆 `0x40200000`–`0x40e00000`） |
| 控制台 | UART1，`PB0` TX / `PB1` RX（复用 4），115200 8N1 |
| 屏幕与触摸 | JD9168S MIPI DSI（1024×768，4 通道 RGB888）+ Goodix GT967（I2C1 400 kHz，地址 `0x5d`） |
| 构建系统 | SCons + Kconfig + 预处理后由 `dtc` 编译的内嵌 DTB |
| 启动方式 | 通过可返回的 PSRAM helper 初始化内存，再经 FEL 下载到 RAM 运行 |
| 日志 | 原生 `rtdbg.h` / `LOG_E/W/I/D`，可选 ulog 后端 |

## 阅读顺序

| 页面 | 内容 |
| --- | --- |
| [环境与源码](setup.md) | 准备工具链、拉取 `rtt-5.3.0-f101` 分支 |
| [构建与 RAM 启动](build-run.md) | SCons 编译生成 `rtt.bin`，配合 PSRAM helper 从 FEL 加载运行 |
| [设备模型与应用接入](architecture.md) | 写业务代码前先看清设备注册、内嵌 DTB 与驱动接入方式 |
| [回归与已知限制](testing.md) | 查看测试覆盖范围和已知坑 |

## 驱动手册

- 基础与总线：[系统驱动](drivers/system.md)、[GPIO 与引脚复用](drivers/gpio.md)、[UART](drivers/uart.md)、[I2C](drivers/i2c.md)、[SPI](drivers/spi.md)
- 模拟、定时与存储：[PWM 与背光](drivers/pwm.md)、[GPADC](drivers/adc.md)、[RTC](drivers/rtc.md)、[SPIF NOR 与 XIP](drivers/spif-nor.md)、[SD/MMC 与 FAT](drivers/sdmmc.md)
- 显示、音视频与 USB：[显示](drivers/display.md)、[GT967 触摸](drivers/touch.md)、[G2D 加速](drivers/g2d.md)、[视频解码](drivers/vdec.md)、[音频](drivers/audio.md)、[USB 与 USB 副屏](drivers/usb.md)

:::tip
RT-Thread 走自己的运行时设备模型和标准设备/输入/音频/SPI/RTC 接口，不能把 Zephyr 的 `DEVICE_DT_GET`、overlay 或 Kconfig 名字照搬过来。还在评估该选哪套系统，看[系统选型与对比](../index.md)。
:::
