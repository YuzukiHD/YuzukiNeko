---
title: "SPI NOR layout and backup"
---

The onboard SPI NOR flash is **16 MiB** (`0x000000`–`0xFFFFFF`) and holds bootloaders, firmware, apps, and filesystems. Before writing to it, do two things: verify what sits in the range you are overwriting, and back up the entire chip first.

## Back up the whole flash

In FEL mode, dump all 16 MiB:

```sh
xfel spinor read 0x0 0x1000000 neko-backup.bin
# or
rfel spinor read 0x0 0x1000000 neko-backup.bin
```

Store `neko-backup.bin` along with its SHA-256 and **never overwrite your original backup**. To restore later, write it back, verify with a readback, and then reset:

```sh
xfel spinor write 0x0 neko-backup.bin
```

## Verifying files

Check SHA-256 both on downloaded files before writing and on the readback afterward:

| Platform | Command |
| --- | --- |
| Windows PowerShell | `Get-FileHash -Algorithm SHA256 <file>` |
| Linux | `sha256sum <file>`; check a manifest: `sha256sum -c SHA256SUMS` |
| macOS | `shasum -a 256 <file>`; check a manifest: `shasum -a 256 -c SHA256SUMS` |

## Layouts by system

Each software stack partitions the 16 MiB flash differently—**layouts are mutually incompatible and cannot be mixed on one chip**. Standalone systems need their matching bootloader at `0x000000`, whereas Zephyr XIP development intentionally keeps the boot area blank so every power-up drops into FEL.

### RustSBI + Asterinas

| Component | NOR offset | Reserved | Load RAM address |
| --- | --- | --- | --- |
| SyterKit | `0x000000` | 64 KiB | `0x00020000` |
| Devicetree | `0x010000` | 256 KiB | `0x40f40000` |
| RustSBI | `0x050000` | 512 KiB | `0x40f80000` |
| Asterinas | `0x0d0000` | 5 MiB (up to initramfs) | `0x40000000` |
| initramfs | `0x5d0000` | 1 MiB | `0x40500000` |

The full image writes `0x000000..0x6d0000` and leaves `0x6d0000..0x1000000` untouched. See [Run prebuilt image](../dev/asterinas/rustsbi-asterinas.md).

### Linux + Buildroot

| Component | NOR offset | Reserved | Load RAM address |
| --- | --- | --- | --- |
| SyterKit | `0x000000` | 64 KiB | `0x00020000` |
| Devicetree | `0x010000` | 256 KiB | `0x40f40000` |
| OpenSBI `fw_jump` | `0x050000` | 512 KiB | `0x40f80000` |
| Linux Image | `0x0d0000` | 6 MiB | `0x40000000` |
| SquashFS rootfs | `0x6d0000` | up to `0xf00000` (~8.2 MiB) | Mounted from MTD |
| JFFS2 overlay | `0xf00000` | 1 MiB | Mounted from MTD |

The full image spans **all 16 MiB**, including the writable overlay partition, so reflashing erases persisted board changes. See [Prebuilt Linux images](../dev/linux/linux-prebuilt.md).

### Zephyr XIP development (4.2.2 and 4.5.0)

| Region | NOR offset | Notes |
| --- | --- | --- |
| Boot area | from `0x000000` | Keep without a valid boot header so power-on enters FEL |
| Sampling parameters | `0x020000` | Reserved for flash tuning; do not overwrite with apps or old UF2 loaders |
| XIP application | `0x080000` | Verify with equal-length readback; mapped at `0x0e000000` at runtime |

During development, `xip-boot_fel.bin` runs from RAM `0x20000` instead of being flashed to NOR. See [Zephyr build and run](../dev/zephyr/zephyr-build-run.md).

### Zephyr UF2 drag-and-drop

| Region | NOR offset |
| --- | --- |
| SyterKit loader (three copies) | `0x000000` / `0x010000` / `0x020000` |
| Saved flash sampling parameters | `0x02f000` |
| System header page (UF2 downloader) | `0x030000` |
| App header page (Zephyr app) | `0x200000` (max payload `0x9F0000` bytes + 4 KiB header) |

System payload limit is `0x1CF000` bytes. UF2 copies standard RAM images into PSRAM and cannot run XIP images. See [UF2 drag-and-drop flashing](../dev/zephyr/zephyr-uf2.md).

### Arduino (prebuilt core + sketch)

| Region | NOR offset | Notes |
| --- | --- | --- |
| SyterKit `flash-boot` (three copies) | from `0x000000`, 64 KiB apart | Power-on loader |
| UF2 downloader (system app) | `0x030000` | Triggered by holding `PD5` or invalid core header |
| Prebuilt Zephyr core | `0x200000` | Core header page and core image |
| User sketch | `0x400000` | Compiled sketch binary |

Uploading from Arduino IDE overwrites these NOR regions. See [Arduino overview](../dev/arduino/index.md) and [Prebuilt core and sketch ABI](../dev/arduino/core.md).

:::tip
All five layouts overlap at `0x000000` or in the payload area. Pick your boot strategy before switching: leave the boot sector empty for fast FEL development, or flash the matching bootloader for standalone boot, and always verify with `xfel spinor read`.
:::

## Pre-write checklist

1. Full flash is backed up and its SHA-256 is recorded.
2. Target offset and length do not stomp on data or tuning parameters you need.
3. Read back the same length after writing and confirm SHA-256 matches before resetting.
4. On any error or checksum mismatch, fix it and re-flash rather than forcing a reset.
