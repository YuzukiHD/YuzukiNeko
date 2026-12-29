---
title: "Quickstart"
---

:::tip
New to development boards, serial adapters, or FEL flashing? Start with the [Beginner's guide](beginner/index.md) for a step-by-step walkthrough from wiring to your first flash.
:::

The shortest path for experienced embedded developers: check your board revision, enter FEL, and pick a stack to boot.

## What you need

- A YuzukiNeko board and a **USB-C data cable** (charge-only cables cannot enumerate FEL; the single USB-C port handles power, FEL download, and USB data).
- A **3.3 V USB-to-UART adapter** (115200 8N1, no flow control, wired to UART1 `PB0` TX / `PB1` RX and `GND`). All header GPIOs are 3.3 V logic—do not connect 5 V signals.
- **xfel** (v1.4.0 or newer) or **rfel** installed on your host. Setup and drivers are in [FEL download mode and tools](boot/fel.md).

## Check your board revision first

Look for `V1.3`, `V1.4`, `V1.5`, or `V1.6` on the PCB silkscreen before wiring anything:

- **V1.3**: Silkscreen labels from `PD10` upward are off by −2 compared to the real SoC GPIOs. Use the [errata conversion table](hardware/errata.md#v13-pd-silkscreen-numbering-error) when configuring pinmux.
- **V1.4 and earlier**: microSD card-detect pull-down `R11` is 10 kΩ and can miss card insertion (swap to 1 kΩ or lower `PF6` drive strength in software).
- **V1.5 / V1.6**: Adds a dedicated PSRAM LDO for 32 MiB PSRAM (F101S4); V1.6 increases VCC-PSRAM decoupling capacitors for stable 252 MHz operation.

Full details are in [Errata and revision differences](hardware/errata.md).

## Enter FEL and back up flash

Before writing anything to NOR flash (prebuilt systems or Arduino), run these three steps:

1. Hold **FEL**, plug in the USB-C cable, and release the button.
2. Verify that the F101 (`0x00193700`) and its 16 MiB flash show up:
   ```sh
   xfel version
   xfel spinor
   ```
3. Back up the entire 16 MiB flash and keep the file safe:
   ```sh
   xfel spinor read 0x0 0x1000000 neko-backup.bin
   ```

:::caution
Once a valid bootloader is in NOR flash, the board boots straight into it and stops entering FEL automatically. Hold **FEL** while powering on whenever you need download mode again.
:::

## Pick a route

### Route 1: Flash a prebuilt system image

If you just want a working shell without setting up a toolchain, `02_Firmware/` includes two ready-made images (both built for F101S3 16 MiB; for F101S4, build from source with one of the `*_s4_nor_defconfig` targets in [Linux + Buildroot](dev/linux/linux-buildroot.md#psram-variant)):

- **Linux + Buildroot (RV32 / RV64I)**: Includes a writable JFFS2 overlay so changes survive reboot; writes the entire 16 MiB flash. See [Prebuilt Linux images](dev/linux/linux-prebuilt.md).
- **RustSBI + Asterinas (RV32)**: Rust kernel + BusyBox initramfs; writes only the first 7 MiB (`0x000000`–`0x6d0000`). See [Run prebuilt image](dev/asterinas/rustsbi-asterinas.md).

### Route 2: Write sketches in Arduino IDE

Install via Boards Manager to drive GPIO, display, audio, USB, and video decoding with `setup()` / `loop()`, without building an RTOS from source. Follow [Install and upload sketches](dev/arduino/install.md).

### Route 3: Develop on Zephyr, RT-Thread, or ESP-IDF

For fast edit-compile-test loops, load images into RAM over FEL with a PSRAM helper so NOR flash stays untouched:

- Broadest drivers, NekoBox, screen mirroring, emulators, and RVV → [Zephyr](dev/zephyr/index.md) (4.2.2 and 4.5.0 run in parallel; see [version notes](dev/zephyr/zephyr-4-5.md))
- Familiar with RT-Thread or ESP-IDF → [RT-Thread](dev/rt-thread/index.md) · [ESP-IDF](dev/esp-idf/index.md)
- Compare all seven stacks first → [Choosing a system](dev/index.md)

## Next steps

- Pin reference: [Pinout](hardware/pinout.md), [Pin multiplexing (MUX)](hardware/mux.md), [Common peripheral groups](hardware/groups.md)
- Schematics, Gerbers, and enclosures: [Hardware downloads](hardware/download.md), [3D-printed enclosures](hardware/shell.md)
- RAM boot and multi-OS bootloaders: [PSRAM initialization and RAM boot](boot/psram-init.md), [Bootloader configuration and systems](boot/bootloader.md)
- Something broke: [FAQ](faq.md)
