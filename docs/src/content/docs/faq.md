---
title: "FAQ"
---

## Hardware and revisions

**Where can I download schematics, Gerbers, BOMs, and 3D models?**
All core board revisions, base board files, and folder explanations are in [Hardware downloads](hardware/download.md).

**Are the core board and base board enclosures interchangeable?**
No—they have completely different dimensions. Use `YuzukiNeko_case.3mf` for a standalone core board, and [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) (or the bottom [STL](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl)) from `04_BaseBoard/V1.0/04_3D/` for the base board. See [3D-printed enclosures](hardware/shell.md).

**Why don't `PD12`–`PD20` work on my V1.3 board?**
V1.3 silkscreen labels from `PD10` upward are 2 lower than the real SoC GPIOs (e.g., silkscreen `PD12` is `PD14`). Convert them using the [errata table](hardware/errata.md#v13-pd-silkscreen-numbering-error).

**My microSD card is inserted, but the system does not detect it.**
On V1.4 and earlier, card-detect pull-down `R11` (`PF6`) is 10 kΩ—too high. Swap `R11` to 1 kΩ, or set `PF6` drive strength to its lowest level in software.

**I have a V1.5 / V1.6 board with 32 MiB PSRAM, so why does software only see 16 MiB?**
Several images (such as the default Zephyr DTS and prebuilt Linux/Asterinas images) still configure 16 MiB; also, running `xfel ddr f101-s3` or an S3 PSRAM helper during RAM boot only initializes 16 MiB. Use the S4 helper (see [PSRAM initialization and RAM boot](boot/psram-init.md)) and enable 32 MiB in your software config.

**Can I connect 5 V peripherals or wire a CAN bus directly to the headers?**
All header GPIOs are 3.3 V logic (`5V` is power only—never apply 5 V signals). The core board outputs logic-level CAN only, so a real bus needs an external CAN transceiver and 120 Ω terminators (the YuzukiCube-M base board already includes a transceiver).

## Wiring and serial console

**My serial terminal is completely blank.**
Check the UART pins first: official YuzukiNeko images default to UART1 (`PB0` TX / `PB1` RX, or `CN2` on the base board), whereas F101 EVB images use UART3 (`PE8`/`PE9`). Then verify TX/RX crossover, shared GND, 115200 8N1, and a 3.3 V adapter.

**Pasting long commands into RustSBI + Asterinas drops characters or prints garbage.**
Its serial receiver is sensitive to burst input—add roughly a 20 ms per-character transmit delay in your terminal program.

**Why can't I use USB device/host mode and FEL flashing at the same time?**
There is only one USB-C port on the board, shared by power, FEL download, and firmware USB. Flash first, reset into your firmware, then attach USB peripherals.

## Flashing and booting

**`xfel version` cannot find the board.**
Usually one of three things: `FEL` was not held while plugging in, the cable is charge-only, or WinUSB was not installed for `1f3a:efe8` with Zadig on Windows. See [FEL download mode and tools](boot/fel.md).

**`xfel` or `rfel` prints `unsupported chip`.**
Your build predates F101 support—upgrade to `xfel` v1.4.0 or newer, or rebuild `rfel` from latest source.

**The board used to enter FEL automatically, but stopped after I flashed firmware.**
Expected behavior. Once a valid bootloader sits in flash, the board boots straight into it; hold `FEL` while plugging in USB whenever you want download mode again.

**The board does nothing after flashing.**
Re-enter FEL, read back the exact range you wrote, and compare SHA-256. Also make sure you flashed a full `.img` rather than loose `.bin` components (see [First NOR flash walkthrough](beginner/nor-flash.md) and [SPI NOR layout and backup](boot/flash-layout.md)).

**How do I restore the original firmware?**
Enter FEL, flash your full backup (`xfel spinor write 0x0 neko-backup.bin`), verify the readback checksum, and reset. Without a backup the original contents cannot be recovered—flash an official full image instead.

## Software ecosystems

**Which of the seven software stacks should I pick?**
Start at [Choosing a system](dev/index.md): Arduino for fast sketches, Zephyr for full drivers/multimedia/mirroring/emulators, Linux for a standard shell, or RT-Thread / ESP-IDF if you prefer those ecosystems.

**Should I use Zephyr 4.2.2 or 4.5.0?**
Both run in parallel right now: existing demos and board logs target 4.2.2 by default, while 4.5.0 is a separate newer branch. Keep kernel and `zephyr-components` branches paired and separate your Python venv and build directories—see [Zephyr 4.2.2 and 4.5.0](dev/zephyr/zephyr-4-5.md).

**Can I load NekoBox or other XIP images into RAM or convert them to `app.uf2`?**
No. XIP images link at `0x0e000000` and will not work with RAM-boot addresses or UF2 copy-to-PSRAM loading. Write them to NOR `0x80000`, verify readback, and launch `xip-boot_fel.bin` from RAM—see [Building and running](dev/zephyr/zephyr-build-run.md).

**Which Android screen-mirroring option should I use?**
Use [Miracast](dev/zephyr/apps/miracast.md) for wireless screen mirroring (exclusive to Wi-Fi—cannot run alongside STA/DLNA), [DLNA](dev/zephyr/components/dlna.md) to cast media URLs from video apps, and [ADB / scrcpy](dev/zephyr/apps/android-mirror.md) for wired mirroring with touch-back control.
