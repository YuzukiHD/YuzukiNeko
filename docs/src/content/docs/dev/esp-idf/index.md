---
title: "ESP-IDF development"
---

The ESP-IDF 6.1 port for YuzukiNeko lives in [`YuzukiHD/esp-idf`](https://github.com/YuzukiHD/esp-idf) on the `sun252i-f101` branch. `sun252i-f101` is registered as a preview target, so builds use `idf.py --preview`.

This port runs **from RAM only**—there is no second-stage bootloader and no standalone NOR boot. You initialize PSRAM in FEL with the matching SyterKit eFEX helper, then load and execute the image linked at `0x40000000` with `xfel`. Drivers expose standard public ESP-IDF APIs, with pins passed through each driver's config struct.

## Port summary

| Item | Configuration |
| --- | --- |
| CPU | XuanTie C907, RV32 `rv32imafc`, single core, single-precision FPU, 600 MHz default |
| Memory | 16 MiB PSRAM (32 MiB configurable on S4) from `0x40000000`; everything after the image is heap |
| Console | UART1, `PB0` TX / `PB1` RX, 115200 8N1 |
| Build & boot | `CONFIG_APP_BUILD_TYPE_RAM`; loaded via SyterKit `init_psram_efex_s3.bin` / `_s4.bin` + `xfel` |
| Storage | 16 MiB SPI NOR (`esp_flash`, `esp_partition`, NVS) |
| Display & touch | Display engine, TCON, RGB and MIPI DSI (JD9168S 1024×768) + GT967 (I2C1 `0x5d`) |
| Audio & wireless | On-chip codec, I2S0, DAC/ADC (`PD4` amp enable); AIC8800 SDIO Wi-Fi (station only) |

## Reading order

| Page | Covers |
| --- | --- |
| [Environment and source](setup.md) | Toolchain setup and cloning `sun252i-f101` |
| [Building, loading and running](build-run.md) | Building RAM images and booting over FEL + PSRAM helper |
| [Port architecture](architecture.md) | Memory map, boot sequence, interrupts, cache, and DMA |
| [Verification and known limits](testing.md) | Current test coverage and missing features |

For S3/S4 PSRAM helper details, see [PSRAM initialization and RAM boot](../../boot/psram-init.md); to compare with the other six stacks, see [Choosing a system](../index.md).

## Driver guides

- System & buses: [System, clocks and memory](drivers/system.md), [GPIO and pin multiplexing](drivers/gpio.md), [UART and console](drivers/uart.md), [I2C and GT967 touch](drivers/i2c-touch.md), [GPTimer, LEDC and GPADC](drivers/timers-adc.md)
- Storage & wireless: [SPI, NOR, partitions and NVS](drivers/spi-storage.md), [SD/MMC and SDIO](drivers/sdmmc.md), [AIC8800 Wi-Fi](drivers/wifi.md)
- Display, audio & accel: [Display and backlight](drivers/display.md), [I2S and the on-chip codec](drivers/audio.md), [DMA, PPA and JPEG](drivers/dma-accel.md)

## Known limits up front

- **RAM boot only**: `idf.py flash`, OTA, secure boot, and flash encryption are not supported.
- **Wireless and bus trade-offs**: Wi-Fi supports station mode only and AIC8800 Bluetooth is not ported; SPI, I2C, and SD/MMC use polling (DMA is used only for memcpy and I2S).
- **SoC and kernel differences**: single-core C907 with no deep sleep, dynamic frequency scaling, RVV context save, or Sv32 paging; no hardware crypto (`esp_random()` is software xorshift); pins use fixed mux functions rather than an ESP32-style GPIO matrix.
