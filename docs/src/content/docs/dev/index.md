---
title: "Choosing a system"
---

YuzukiNeko supports seven software ecosystems. Pick the one that matches what you want to build instead of reading all seven chapters front to back.

## Quick pick

| Goal | Recommended | Why |
| --- | --- | --- |
| Blink an LED and drive peripherals with `setup()` / `loop()` | [Arduino](arduino/index.md) | Install via Boards Manager and upload sketches without building an RTOS |
| Display, screen mirroring, video decode, emulators, Wi-Fi/BT, or RVV | [Zephyr](zephyr/index.md) | Broadest driver and app support: NekoBox, Miracast, LVGL, MicroPython |
| Familiar with RT-Thread's device model and SCons | [RT-Thread](rt-thread/index.md) | Covers core buses plus display, audio, VDEC, and USB secondary display |
| Familiar with ESP-IDF APIs and `idf.py` | [ESP-IDF](esp-idf/index.md) | Standard ESP-IDF driver APIs with AIC8800 Wi-Fi (RAM boot only) |
| Standard Linux shell with a writable root filesystem | [Linux](linux/index.md) | Ready-to-flash 16 MiB images (F101S3) plus one-command Buildroot builds for F101S3 and F101S4 |
| Try a Rust kernel on RustSBI | [Asterinas (RustSBI)](asterinas/rustsbi-asterinas.md) | Ready-to-flash 7 MiB image that boots straight to BusyBox |
| Explore RV64 OpenSBI + UEFI boot menu (F101 EVB) | [UEFI (EDK II)](uefi/index.md) | Shows C907 switching to RV64 with EDK II and GOP display; EVB only for now |

## Comparison

| System | CPU mode | Boot and storage | Main peripherals | Board and memory baseline |
| --- | --- | --- | --- | --- |
| [Zephyr](zephyr/index.md) | RV32 (with RVV) | RAM, XIP, UF2, NOR | Most complete: display, touch, G2D, VDEC, audio, USB, Wi-Fi, BT, SD | YuzukiNeko / F101 EVB; default DTS configures 16 MiB RAM |
| [Arduino](arduino/index.md) | RV32 | SPI NOR (loader + core + sketch) | GPIO, buses, display/DBI/G2D, audio, SD, USB, video decode | YuzukiNeko / F101 EVB; supports S3 (16 MiB) and S4 (32 MiB) |
| [RT-Thread](rt-thread/index.md) | RV32 | FEL RAM boot | GPIO, buses, touch, SPIF NOR/XIP, display, G2D, VDEC, audio, USB | YuzukiNeko; 16 MiB PSRAM baseline |
| [ESP-IDF](esp-idf/index.md) | RV32 | FEL RAM boot only (no NOR bootloader) | GPIO, buses, touch, NOR/NVS, display, audio, DMA/PPA/JPEG, Wi-Fi (STA only) | YuzukiNeko; configurable 16 MiB or 32 MiB PSRAM |
| [Linux](linux/index.md) | RV32 / RV64I | Full 16 MiB NOR (SquashFS + JFFS2) or FEL | UART, I2C, SPI, NOR, SD, DSI display, G2D, VDEC, USB (no audio or networking) | YuzukiNeko; F101S3 (16 MiB) and F101S4 (32 MiB) from source; prebuilt images target F101S3 |
| [Asterinas](asterinas/rustsbi-asterinas.md) | RV32 | First 7 MiB of NOR (BusyBox initramfs) | UART console and kernel examples | YuzukiNeko F101S3 (16 MiB) |
| [UEFI (EDK II)](uefi/index.md) | RV64 | FEL RAM boot | RGB GOP display, SBI serial console, UiApp, UEFI Shell | **F101 EVB only** (UART3 + RGB + 16 MiB); YuzukiNeko needs a board variant |

:::tip
Each ecosystem uses its own devicetree, Kconfig, and driver APIs—do not mix configurations across them. They all share the same underlying hardware and FEL download workflow.
:::

## Shared foundations

Whichever system you pick, these four pages cover the shared flashing and boot mechanics:

- **Download mode and host tools**: [FEL download mode and tools](../boot/fel.md) (xfel / rfel, Zadig, udev)
- **Back up before writing flash**: [SPI NOR layout and backup](../boot/flash-layout.md) (system layouts overwrite each other)
- **Run from RAM without touching flash**: [PSRAM initialization and RAM boot](../boot/psram-init.md) (S3 and S4 need different helpers)
- **Boot chain across systems**: [Bootloader configuration and systems](../boot/bootloader.md)

If you have not wired the board or used FEL yet, start with the [Beginner's guide](../beginner/index.md).
