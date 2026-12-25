---
title: "First NOR flash walkthrough"
---

This page walks through your first full flash from start to finish: back up all 16 MiB of NOR flash, write the prebuilt `RustSBI + Asterinas` image, verify it with SHA-256 readback, reset into the system, and learn how to restore your backup. Make sure both commands in [Install xfel and enter FEL](xfel.md) already pass before starting.

## Download the image and prepare

We use the prebuilt `RustSBI + Asterinas` image for this walkthrough. It writes only the first 7 MiB of NOR flash (`0x000000`–`0x6d0000`, 7,143,424 bytes) and leaves the rest untouched. For the full partition map and other systems' layouts (Linux, Zephyr XIP/UF2, Arduino), see [SPI NOR layout and backup](../boot/flash-layout.md)—layouts across systems are not compatible, so do not mix them.

Before running commands:

- Open [yuzukineko-rustsbi-asterinas.img](https://github.com/YuzukiHD/YuzukiNeko/blob/main/02_Firmware/RustSBI-Asterinas/yuzukineko-rustsbi-asterinas.img) and click **Download raw file**.
- Check that the file is exactly **7,143,424 bytes** (File Properties on Windows, `stat -c %s` on Linux). Do not rename, extract, or convert it.
- Place the image alongside `xfel.exe` (and its DLLs) in a folder with no spaces or non-ASCII characters, such as `D:\neko` or `~/neko`.
- Keep your host on steady power and plug the board straight into a host USB port (skip hubs/docks).

| File | Exact size | Role |
| --- | --- | --- |
| `yuzukineko-rustsbi-asterinas.img` | 7,143,424 bytes | System image to flash |
| `neko-backup.bin` | 16,777,216 bytes | Full original flash backup taken before writing |
| `readback.img` | 7,143,424 bytes | Data read back after flashing for verification |

## Step 1: Enter FEL and confirm connection

Unplug USB, hold `FEL`, plug USB back in, release `FEL`, and run (replace `xfel` with `.\xfel.exe` on Windows if not in `PATH`):

```sh
xfel version
xfel spinor
```

Confirm both `ID=0x00193700(F101)` and `16777216 bytes` appear before continuing. If either is wrong, stop and check your cable and driver.

## Step 2: Back up the full NOR flash (do not skip)

```sh
xfel spinor read 0x0 0x1000000 neko-backup.bin
```

`0x0` is the start offset and `0x1000000` is the full 16 MiB. Wait for 100%, confirm `neko-backup.bin` is exactly **16,777,216 bytes**, record its SHA-256, and copy it to a second folder (dated, never overwritten).

Windows PowerShell:

```powershell
Get-FileHash -Algorithm SHA256 .\neko-backup.bin
```

Linux:

```sh
sha256sum neko-backup.bin
```

## Step 3: Write the image

Once the backup is safely copied, write the image:

```sh
xfel spinor write 0x0 yuzukineko-rustsbi-asterinas.img
```

`xfel spinor write` erases sectors automatically. Brief pauses in the progress output are normal—wait until it reaches 100% and your prompt returns.

:::caution
Do not bump the cable, unplug USB, or let the host sleep or lose power while writing.
:::

## Step 4: Read back and verify SHA-256

Before resetting, read back the exact same `0x6d0000` bytes (7,143,424 bytes):

```sh
xfel spinor read 0x0 0x6d0000 readback.img
```

Compare the SHA-256 of the source image and `readback.img`. Windows PowerShell:

```powershell
Get-FileHash -Algorithm SHA256 .\yuzukineko-rustsbi-asterinas.img
Get-FileHash -Algorithm SHA256 .\readback.img
```

Linux:

```sh
sha256sum yuzukineko-rustsbi-asterinas.img readback.img
```

Both hashes must match each other and the official digest (case-insensitive):

```text
368b658f93cb921a66c690a1ae26def95fbb500d0098b955695cebb977228cc5
```

![Expected output for xfel write, readback, and SHA-256 verification](figures/xfel-write.webp)

:::caution
Some `xfel` errors still exit with status 0. Never trust a finished command on its own—always confirm the readback SHA-256. If it mismatches, do not reset; re-flash and check again.
:::

## Step 5: Reset and boot

Once the checksum matches, reset the board:

```sh
xfel reset
```

The FEL USB device drops off as the board boots from NOR. With a serial console attached (UART1 `PB0`/`PB1`, 115200 8N1), you will see the `neko:~#` prompt:

![BusyBox prompt after booting RustSBI + Asterinas](figures/boot-success.webp)

If you skipped the serial adapter, a matching SHA-256 in Step 4 already confirms a clean write.

## Restoring your backup and troubleshooting

To put the flash back to its original contents, re-enter FEL, write `neko-backup.bin`, and verify the readback:

```sh
xfel spinor write 0x0 neko-backup.bin
xfel spinor read 0x0 0x1000000 backup-readback.bin
```

After confirming the SHA-256 of `neko-backup.bin` and `backup-readback.bin` match, run `xfel reset`.

| Problem | Cause | Fix |
| --- | --- | --- |
| Write fails or drops mid-way | Loose cable, weak USB port, or bumped `FEL` button | Not bricked—hold `FEL`, replug on a steady cable/port, and write again |
| Readback SHA-256 mismatch | Transfer glitch, wrong length, or corrupt source file | Do not reset; check file size and `0x6d0000`, re-flash, and re-verify |
| `unsupported chip` | Outdated `xfel` | Upgrade to v1.4.0 or newer |
| Drops back into FEL after reset | Blank boot area or wrong write offset | Confirm offset `0x0` and re-flash |
| No serial output after reset | Serial wiring error or incomplete image | Recheck TX/RX crossover and 115200 baud, or re-enter FEL and verify readback |
| Backup file lost | No extra copy kept | Original contents cannot be recovered; flash any official full image instead |

## Where to go next

- Ready to build your own software? Pick an ecosystem in [Choosing a system](../dev/index.md) (Zephyr, Arduino, Linux, RT-Thread, ESP-IDF, and more).
- Want a Linux image with a writable root filesystem? See [Prebuilt Linux images](../dev/linux/linux-prebuilt.md).
- Want to see every system's flash layout? See [SPI NOR layout and backup](../boot/flash-layout.md).
- Other issues: [FAQ](../faq.md).
