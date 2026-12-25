---
title: "Zephyr 驱动总览"
---

F101 的 Zephyr 驱动全部遵循标准 Zephyr 设备树与子系统 API。写自己的外设代码前，先理清三层设备树结构和 12 个驱动的覆盖范围。

## 1. 设备树三层结构与 pinctrl

```mermaid
flowchart LR
    SOC["SoC DTSI<br/>sun252i_f101.dtsi<br/>声明全部外设节点（多为 disabled）"] --> BOARD["板级 DTS<br/>yuzukineko.dts<br/>启用板上外设与控制台"]
    BOARD --> APP["应用 Overlay<br/>app.overlay<br/>按项目打开所需总线与引脚"]
```

- **引脚复用（pinctrl）**：外设在启用前必须绑定对应的 `pinctrl-0`，F101 的引脚组和复用号见 [引脚复用 (MUX)](../../../hardware/mux.md) 与 [GPIO 驱动](gpio.md#引脚复用pinctrl)。
- **4.5.0 驱动 API 变化**：4.5.0 中 GPIO compatible 独立为 `allwinner,sun252i-f101-gpio`，AUDIO / SDHC / VDEC 迁至 `DEVICE_API`，`uart_irq_update()` 改为 `void`；明细见 [Zephyr 4.2.2 与 4.5.0](../zephyr-4-5.md)。

## 2. 驱动手册索引

每篇驱动页都包含设备树写法、Kconfig 开关、API 示例与完整可运行演示程序（对应 `zephyr-components/examples/*_api`）：

### 基础总线

| 驱动 | 典型节点 | 核心能力 |
| --- | --- | --- |
| [GPIO](gpio.md) | `gpioa`–`gpiof` | 6 组端口、输入输出、上下拉、外部中断、pinctrl 说明 |
| [UART](uart.md) | `uart0`–`uart5` | 轮询、中断收发、运行时波特率/格式配置 |
| [I2C](i2c.md) | `i2c0`–`i2c2` | 读写、重复起始、总线设备扫描 |
| [SPI](spi.md) | `spi0`–`spi1` | 全双工、命令+数据、DMA、多片选与时钟模式 |
| [PWM](pwm.md) | `pwm0` | 周期/占空比设置、极性反转、设备树引用 |

### 显示与多媒体

| 驱动 | 典型节点 | 核心能力 |
| --- | --- | --- |
| [显示控制器](display.md) | DE / TCON / RGB / MIPI DSI | 显示管线、并口 RGB 与 MIPI DSI 屏适配指南、图层接口 |
| [模拟背光 (PWM-BL)](pwm-bl.md) | `pwm_bl` | 专用灌电流模拟背光模块调光 |
| [G2D 2D 加速](g2d.md) | `g2d` | 硬件填充、格式转换、缩放、旋转、Alpha 混合 |
| [音频 (Codec / I2S / S/PDIF)](audio.md) | `codec` / `i2s0` / `spdif` | 片上 DAC/ADC、I2S0、S/PDIF 与内部回环 |
| [视频解码 (VDEC)](vdec.md) | `vdec` | JPEG、PNG、MJPEG、H.264 硬件解码 |

### 存储与 USB

| 驱动 | 典型节点 | 核心能力 |
| --- | --- | --- |
| [SDHC 卡控制器](sdhc.md) | `smhc0` / `smhc2` | 底层 SD/MMC 命令与卡槽控制（文件系统挂载见 [SD 协议栈](../components/sd.md)） |
| [USB 设备](usb.md) | `usbotg` | CherryUSB 设备模式基础与 CDC ACM 回显（完整主从栈见 [CherryUSB](../components/cherryusb.md)） |

此外，时钟/复位、DMA、看门狗、hwinfo（SID 熔丝）、SPIF NOR（XIP 与采样调谐）、GT967 电容触摸均已内置于板级支持中。
