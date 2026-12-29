---
title: "Linux development"
---

Linux on F101 boots along `BROM → SyterKit → OpenSBI → Linux → BusyBox` in either **RV32 (C907)** or **RV64I** mode from 16 MiB SPI NOR, using a read-only SquashFS rootfs topped with a writable JFFS2 overlay.

Both PSRAM variants are supported: the 16 MiB APS128M on **F101S3** (V1.3/V1.4) and the 32 MiB W958 on **F101S4** (V1.5/V1.6). The Buildroot external tree selects the variant with `BR2_BOARD_YUZUKINEKO_PSRAM_S3` / `..._S4`, which sets both the SyterKit PSRAM parameter table and the Linux devicetree memory size. The prebuilt images in `02_Firmware/` target F101S3 only.

Source repositories:

- **Kernel**: [`YuzukiHD/linux-mainline`](https://github.com/YuzukiHD/linux-mainline), branch `sun252i_f101_7.2` (Linux 7.2). The devicetree comes in 16 MiB (`sun252i-f101-yuzukineko{,-rv64i}.dts`) and 32 MiB (`...{,-rv64i}-s4.dts`) variants.
- **OpenSBI**: [`YuzukiHD/opensbi`](https://github.com/YuzukiHD/opensbi), branch `sun252i-f101` (`fw_jump`, loaded at `0x40f80000` by SyterKit, then jumps to the kernel at `0x40000000`)
- **Buildroot external tree**: [`YuzukiHD/buildroot-external-yuzukihd`](https://github.com/YuzukiHD/buildroot-external-yuzukihd), paired with upstream [`buildroot/buildroot`](https://github.com/buildroot/buildroot) to assemble the 16 MiB flash image for either PSRAM variant

## Ways to get started

| Page | Best for |
| --- | --- |
| [Prebuilt Linux images](linux-prebuilt.md) | Flashing a ready-made 16 MiB image (RV32 / RV64I, F101S3) or replacing a single component |
| [Linux + Buildroot](linux-buildroot.md) | One-command full image builds for F101S3 or F101S4 using the external tree (recommended for daily work) |
| [Manual build (RV32)](linux-manual.md) | Building SyterKit, OpenSBI, kernel, and BusyBox step by step |
| [Manual build (RV64I)](linux-manual-rv64.md) | Extra changes needed when building 64-bit by hand |

## Driver support status

### Enabled and working

Built into the kernel and tested on hardware:

| Peripheral | Driver | Notes | Guide |
| --- | --- | --- | --- |
| Clocks & resets | `sunxi-ng` CCU | Peripheral clocks including C907 and PSRAM PLLs | [CCU](drivers/clock.md) |
| Interrupts & timers | PLIC, CLINT | Built into C907 | |
| Pinmux & GPIO | `pinctrl-sun252i-f101` | Six ports, external interrupts, GPIO chardev | [PINCTRL](drivers/pinctrl-gpio.md) |
| Bus priority & SRAM | `sun252i-f101-mbus`, `sunxi_sram` | MBUS throttling and VE/display/USB SRAM mapping | [MBUS and SRAM](drivers/mbus-sram.md) |
| UART1 | 8250 DesignWare | Console `ttyS1` (`PB0`/`PB1`, 115200 8N1) | [UART](drivers/uart.md) |
| I2C2 | `i2c-mv64xxx` | `PB2`/`PB3`, exposed as `/dev/i2c-0` (dynamic bus number) | [I2C](drivers/i2c.md) |
| SPI0, DMA & NOR | `spi-sun6i`, `sun6i-dma`, `spi-nor`, `spi-sunxi-spif` | 16 MiB flash rootfs, 8 DMA channels, SPIF controller | [SPI and DMA](drivers/spi.md), [SPIF](drivers/spif-nor.md) |
| microSD | `sunxi-mmc` | SMHC0 4-bit 50 MHz, card detect on `PF6` | [SMHC](drivers/mmc.md) |
| Display | `sun4i-drm`, `sun6i-dsi`, D-PHY, JD9168S | 1024×768 MIPI DSI panel and fbcon | [Display](drivers/display.md) |
| G2D | `sun252i-g2d` | V4L2 mem2mem convert, scale, rotate, flip | [G2D](drivers/g2d.md) |
| Video engine | `cedrus` | JPEG and H.264 decode to linear NV12 | [VE](drivers/vdec.md) |
| USB | MUSB OTG, EHCI, OHCI, `sun4i-usb-phy` | configfs gadgets and USB host mode | [USB](drivers/usb.md) |

### Disabled or not implemented

| Peripheral | Status |
| --- | --- |
| UART0, UART2–UART5; I2C0, I2C1 | Nodes exist in SoC DTS as `disabled`; enable and wire pinctrl in `sun252i-f101-yuzukineko-common.dtsi` as needed |
| SPI1, eMMC (SMHC2) | `disabled`; shares `PC` pins with SPI0 / SPIF |
| Watchdog | Node exists in DTS, but `CONFIG_WATCHDOG` is off |
| RTC | Clock controller only; no RTC device driver |
| Audio (on-chip codec), ADC, camera (CSI) | No DTS nodes or drivers yet |
| Networking | `CONFIG_NET` is disabled (USB ECM gadgets have no stack underneath) |

## Apps, drivers, and components

- **Userspace**: [Buildroot packages](apps/buildroot-packages.md), [BusyBox](apps/busybox.md), [Common commands](apps/linux-commands.md)
- **Drivers**: [CCU](drivers/clock.md), [MBUS and SRAM](drivers/mbus-sram.md), [PINCTRL](drivers/pinctrl-gpio.md), [UART](drivers/uart.md), [I2C](drivers/i2c.md), [SPI and DMA](drivers/spi.md), [SPIF](drivers/spif-nor.md), [SMHC](drivers/mmc.md), [Display](drivers/display.md), [G2D](drivers/g2d.md), [VE](drivers/vdec.md), [USB](drivers/usb.md)
- **Boot & build components**: [OpenSBI](components/opensbi.md), [SyterKit](components/syterkit.md), [Buildroot external tree](components/buildroot-external.md)

:::tip
Read [FEL download mode and tools](../../boot/fel.md) and back up your flash via [SPI NOR layout and backup](../../boot/flash-layout.md) before writing a full 16 MiB image. Comparing stacks? See [Choosing a system](../index.md).
:::
