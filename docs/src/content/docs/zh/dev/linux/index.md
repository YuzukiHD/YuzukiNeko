---
title: "Linux 开发"
---

F101 上的 Linux 启动链是 `BROM → SyterKit → OpenSBI → Linux → BusyBox`，同时提供 **RV32（C907）** 和 **RV64I** 两套配置，从 16 MiB SPI NOR 启动，根文件系统为只读 SquashFS 叠一层可写 JFFS2 overlay。

S3 和 S4 两种 PSRAM 都支持：**F101S3**（V1.3/V1.4）是 16 MiB APS128M，**F101S4**（V1.5/V1.6）是 32 MiB W958。Buildroot 外部树用 `BR2_BOARD_YUZUKINEKO_PSRAM_S3` / `..._S4` 选择变体，同时决定 SyterKit 的 PSRAM 参数表和 Linux 设备树的内存大小。`02_Firmware/` 里的预编译镜像只面向 F101S3。

三块核心源码位置：

- **内核**：[`YuzukiHD/linux-mainline`](https://github.com/YuzukiHD/linux-mainline) 的 `sun252i_f101_7.2` 分支（Linux 7.2）。设备树分 16 MiB（`sun252i-f101-yuzukineko{,-rv64i}.dts`）和 32 MiB（`...{,-rv64i}-s4.dts`）两套。
- **OpenSBI**：[`YuzukiHD/opensbi`](https://github.com/YuzukiHD/opensbi) 的 `sun252i-f101` 分支（`fw_jump`，由 SyterKit 载入 `0x40f80000` 后跳到 `0x40000000` 内核）
- **Buildroot 外部树**：[`YuzukiHD/buildroot-external-yuzukihd`](https://github.com/YuzukiHD/buildroot-external-yuzukihd)，配合官方主线 [`buildroot/buildroot`](https://github.com/buildroot/buildroot) 按所选 PSRAM 变体打包整片 16 MiB 镜像

## 四种上手方式

| 页面 | 适合谁 |
| --- | --- |
| [Linux 预编译镜像](linux-prebuilt.md) | 直接下载现成的 16 MiB 镜像（RV32 / RV64I，F101S3）刷入体验，支持单组件替换 |
| [Linux + Buildroot](linux-buildroot.md) | 用 Buildroot 外部树为 F101S3 或 F101S4 一条命令编出完整镜像（推荐日常构建） |
| [手动构建 (RV32)](linux-manual.md) | 逐个编译 SyterKit、OpenSBI、内核和 BusyBox 并手动拼镜像 |
| [手动构建 (RV64I)](linux-manual-rv64.md) | 手动构建 64 位版本时的改动要点 |

## 驱动支持现状

### 已支持并验证

下面这些驱动已经编进内核并在板子上跑通过：

| 外设 | 驱动 | 说明 | 文档 |
| --- | --- | --- | --- |
| 时钟与复位 | `sunxi-ng` CCU | 全外设时钟源，含 C907 与 PSRAM 的 PLL | [CCU](drivers/clock.md) |
| 中断与定时器 | PLIC、CLINT | C907 自带 | |
| 引脚复用与 GPIO | `pinctrl-sun252i-f101` | 6 组端口、外部中断、GPIO 字符设备 | [PINCTRL](drivers/pinctrl-gpio.md) |
| 总线优先级与片上 SRAM | `sun252i-f101-mbus`、`sunxi_sram` | MBUS 带宽限流与 VE/显示/USB SRAM 分区 | [MBUS 与 SRAM](drivers/mbus-sram.md) |
| UART1 | 8250 DesignWare | 控制台 `ttyS1`（`PB0`/`PB1`，115200 8N1） | [UART](drivers/uart.md) |
| I2C2 | `i2c-mv64xxx` | `PB2`/`PB3`，用户态走 `/dev/i2c-0`（动态编号） | [I2C](drivers/i2c.md) |
| SPI0、DMA 与 NOR | `spi-sun6i`、`sun6i-dma`、`spi-nor`、`spi-sunxi-spif` | 16 MiB Flash 根文件系统、8 通道 DMA、SPIF 控制器 | [SPI 与 DMA](drivers/spi.md)、[SPIF](drivers/spif-nor.md) |
| microSD | `sunxi-mmc` | SMHC0 4 位 50 MHz，卡检测 `PF6` | [SMHC](drivers/mmc.md) |
| 显示 | `sun4i-drm`、`sun6i-dsi`、D-PHY、JD9168S | 1024×768 MIPI DSI 屏与 framebuffer 控制台 | [显示](drivers/display.md) |
| G2D | `sun252i-g2d` | V4L2 mem2mem 格式转换、缩放、旋转、翻转 | [G2D](drivers/g2d.md) |
| 视频引擎 | `cedrus` | JPEG 与 H.264 硬解，输出线性 NV12 | [VE](drivers/vdec.md) |
| USB | MUSB OTG、EHCI、OHCI、`sun4i-usb-phy` | configfs gadget 设备模式与主机模式 | [USB](drivers/usb.md) |

### 当前未启用或未实现

| 外设 | 现状 |
| --- | --- |
| UART0、UART2–UART5；I2C0、I2C1 | SoC DTS 已有节点但默认 `disabled`，按需在 `sun252i-f101-yuzukineko-common.dtsi` 打开并配引脚即可 |
| SPI1、eMMC（SMHC2） | `disabled`，与 SPI0 / SPIF 共用 `PC` 引脚 |
| 看门狗 | DTS 有节点，但内核未开 `CONFIG_WATCHDOG` |
| RTC | 仅有 RTC 时钟控制器，无 RTC 设备驱动 |
| 音频（片上 codec）、ADC、摄像头（CSI） | 暂无 DTS 节点和驱动 |
| 网络 | 内核未开 `CONFIG_NET`（USB gadget 即使配出 ECM 也无协议栈） |

## 应用、驱动与组件手册

- **用户态与应用**：[Buildroot 软件包](apps/buildroot-packages.md)、[BusyBox](apps/busybox.md)、[常用命令](apps/linux-commands.md)
- **驱动参考**：[CCU](drivers/clock.md)、[MBUS 与 SRAM](drivers/mbus-sram.md)、[PINCTRL](drivers/pinctrl-gpio.md)、[UART](drivers/uart.md)、[I2C](drivers/i2c.md)、[SPI 与 DMA](drivers/spi.md)、[SPIF](drivers/spif-nor.md)、[SMHC](drivers/mmc.md)、[显示](drivers/display.md)、[G2D](drivers/g2d.md)、[VE](drivers/vdec.md)、[USB](drivers/usb.md)
- **底层组件**：[OpenSBI](components/opensbi.md)、[SyterKit](components/syterkit.md)、[Buildroot 外部树](components/buildroot-external.md)

:::tip
刷写整片 16 MiB 镜像前请先看 [FEL 下载模式与工具](../../boot/fel.md)并按 [SPI NOR 布局与备份](../../boot/flash-layout.md)做好备份。想对比其他系统见[系统选型与对比](../index.md)。
:::
