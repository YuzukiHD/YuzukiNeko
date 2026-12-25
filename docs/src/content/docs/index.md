---
title: "YuzukiNeko Pico development board"
---

<p align="center">
  <img width="380" alt="YuzukiNeko 3D render" src="assets/figures/yuzukineko-3d-render.webp">
</p>

YuzukiNeko is an **Allwinner F101** development board in the Raspberry Pi Pico 2 × 20 header form factor. It carries 16 MiB of PSRAM (F101S3; 32 MiB on F101S4 V1.5/V1.6 builds) and 16 MiB of SPI NOR flash with XIP, aimed at RISC-V graphics, display, audio/video, and general I/O projects. Hardware design files are released under CC0 1.0.

## Where to start

| Goal | Go to |
| --- | --- |
| First time using a dev board—step-by-step wiring and flashing | [Beginner's guide](beginner/index.md) |
| Experienced with embedded boards—get running in a few minutes | [Quickstart](quickstart.md) |
| Pinout, muxing, board revisions, base board, schematics, and enclosures | [Hardware overview](hardware/index.md) |
| Enter FEL, install xfel/rfel, back up flash, RAM boot, or bootloaders | [Boot and flashing overview](boot/index.md) |
| Pick a software stack (Zephyr / Arduino / RT-Thread / ESP-IDF / Linux / Asterinas / UEFI) | [Choosing a system](dev/index.md) |
| Troubleshooting | [FAQ](faq.md) |

## Board specifications

| Item | Specification |
| --- | --- |
| SoC | F101S3 (F101S4 on 32 MiB V1.5/V1.6 builds), single-core XuanTie C907 RISC-V (rv32imacfdv, also supports 64-bit), QFN68 (7 mm × 7 mm) |
| Cache | 32 KB I-cache + 16 KB D-cache |
| Memory | SiP 16-bit PSRAM: 16 MiB on F101S3, 32 MiB on F101S4 |
| Storage | 16 MiB external SPI NOR flash with XIP |
| Expansion | Pico-style 2 × 20 pin headers |
| USB | Single USB-C port on the SoC USB 2.0 DRD controller (shared for power, FEL download, and USB data) |
| Other | microSD slot, `FEL` button |
| License | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (hardware design files) |

:::caution
The onboard NOR flash holds the bootloader and firmware. [Back up the full flash](boot/flash-layout.md#back-up-the-whole-flash) before writing to it. A broken boot area stops the board from booting on its own, though holding `FEL` at power-on still lets you recover it.
:::

Even on a 32 MiB PSRAM board (F101S4), the default Zephyr board devicetree currently configures 16 MiB of RAM; using the full 32 MiB requires editing the DTS and validating it yourself.

## SoC capabilities

| Block | Maximum capability |
| --- | --- |
| Image decoding | JPEG up to 16384 × 16384; PNG up to 2048 × 2048 |
| Image/video encoding | JPEG/MJPEG up to 720p@30 fps, max resolution 8192 × 8192 |
| Display processing | Deinterlacing up to 720p@60 fps; G2D rotation and blending accelerator |
| Video output | RGB888 up to 1280 × 720@60 fps; single-channel LVDS up to 1366 × 768@60 fps; 4-lane MIPI DSI up to 1280 × 800@60 fps |
| Audio | 1 × DAC (DACOUT), I2S/PCM, OWA OUT |
| Security | 512-bit eFuse |
| Connectivity and peripherals | 1 × USB 2.0 DRD, SDIO 2.0, 2 × SPI, 6 × UART, 3 × TWI, 2 × CAN, PWM, IR_RX, GPADC, TPADC |

:::tip
These are F101 SoC limits—not every feature is pinned out on the headers or supported in every OS port. Check [Pinout](hardware/pinout.md) for what is wired out and [Choosing a system](dev/index.md) for software coverage.
:::

## Related repositories

- Board files and firmware: <https://github.com/YuzukiHD/YuzukiNeko>
- SyterKit (bootloader): <https://github.com/YuzukiHD/SyterKit>
- Flashing tools: [xfel](https://github.com/xboot/xfel) · [rfel](https://github.com/rustsbi/allwinner-hal/tree/main/rfel)
- Arduino core: <https://github.com/YuzukiHD/Arduino>
- EDK II build scripts: <https://github.com/YuzukiHD/edk2-build>
