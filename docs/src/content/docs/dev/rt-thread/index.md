---
title: "RT-Thread development"
---

The RT-Thread 5.3 port for YuzukiNeko lives in [`YuzukiHD/rt-thread`](https://github.com/YuzukiHD/rt-thread) on the `rtt-5.3.0-f101` branch (`bsp/allwinner-hal/sun252iw2`). Upstream RT-Thread does not include this board.

## BSP summary

| Item | Configuration |
| --- | --- |
| CPU | XuanTie C907, RV32 M-mode, `ilp32d`, FPU and caches enabled |
| Memory | 16 MiB PSRAM from `0x40000000` (default heap `0x40200000`–`0x40e00000`) |
| Console | UART1, `PB0` TX / `PB1` RX (mux 4), 115200 8N1 |
| Display & touch | JD9168S MIPI DSI (1024×768, 4-lane RGB888) + Goodix GT967 (I2C1 400 kHz, addr `0x5d`) |
| Build system | SCons + Kconfig + preprocessed DTS compiled into an embedded DTB via `dtc` |
| Boot method | Returning PSRAM helper + FEL RAM load |
| Logging | Native `rtdbg.h` / `LOG_E/W/I/D`, optional ulog backend |

## Reading order

| Page | Covers |
| --- | --- |
| [Environment and source](setup.md) | Toolchain setup and cloning `rtt-5.3.0-f101` |
| [Building and RAM boot](build-run.md) | Building `rtt.bin` with SCons and booting via FEL + PSRAM helper |
| [Device model and integration](architecture.md) | Device registration, embedded DTB, and adding your own apps |
| [Regression and known limits](testing.md) | What has been tested and known gaps |

## Driver guides

- Core & buses: [System drivers](drivers/system.md), [GPIO and pinctrl](drivers/gpio.md), [UART](drivers/uart.md), [I2C](drivers/i2c.md), [SPI](drivers/spi.md)
- Analog, timing & storage: [PWM and backlight](drivers/pwm.md), [GPADC](drivers/adc.md), [RTC](drivers/rtc.md), [SPIF NOR and XIP](drivers/spif-nor.md), [SD/MMC and FAT](drivers/sdmmc.md)
- Display, media & USB: [Display](drivers/display.md), [GT967 touch](drivers/touch.md), [G2D acceleration](drivers/g2d.md), [Video decoding](drivers/vdec.md), [Audio](drivers/audio.md), [USB and USB display](drivers/usb.md)

:::tip
RT-Thread uses its own runtime device model and driver APIs—do not copy Zephyr's `DEVICE_DT_GET`, overlays, or Kconfig names here. Still deciding which stack fits best? See [Choosing a system](../index.md).
:::
