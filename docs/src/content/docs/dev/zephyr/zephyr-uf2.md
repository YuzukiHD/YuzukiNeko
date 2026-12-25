---
title: "Standalone NOR and UF2 flashing"
---

This page covers the two ways to store a **standard RAM-linked Zephyr application** in SPI NOR so it boots on its own after power-up: **direct NOR writes with `xfel`** and **UF2 drag-and-drop** (the board mounts as USB drive `F101BOOT`, flashes any `.uf2` you copy onto it, and reboots automatically).

:::caution
This workflow applies only to RAM images linked at `0x40000000`—it **cannot load XIP builds** such as NekoBox, Bilibili, or Miracast. Installing `flash-boot` makes the board boot directly from NOR instead of auto-entering FEL (hold FEL at power-on whenever you need FEL again), and its layout is incompatible with Linux, Asterinas, and XIP development. Back up the whole flash via [SPI NOR layout and backup](../../boot/flash-layout.md) first.
:::

## 1. How it works and 16 MiB flash layout

| Region | NOR offset | Limit | Notes |
| --- | --- | --- | --- |
| SyterKit `flash-boot` (3 copies) | `0x000000` / `0x010000` / `0x020000` | 64 KiB each | Power-on loader: initializes PSRAM and copies app into RAM |
| Flash sampling parameters | `0x02f000` | Managed by loader | **Do not overwrite** |
| System app (UF2 downloader) | `0x030000` | `0x1CF000` bytes + 4 KiB header | Required only for Option B (UF2 drag-and-drop) |
| Application (Zephyr app) | `0x200000` | `0x9F0000` bytes + 4 KiB header | Copied to `0x40000000` at boot |

On power-up, `flash-boot` checks two conditions: if **`PD5` is not held** and the app header at `0x200000` is valid, it copies the app to PSRAM and jumps to it; otherwise it starts the UF2 downloader at `0x030000` and exposes USB drive **`F101BOOT`** (base board button `SW1` is wired to `PD5`). `mkuf2.py` adds the 4 KiB header automatically.

## 2. One-time setup: install flash-boot

Both Option A and Option B require `flash-boot` in NOR (done once). Make sure `zephyr-components` is cloned (for `mkuf2.py`, pure Python stdlib), then build `flash-boot`:

```sh
cd ~/f101-zephyr
mkdir -p out
git clone https://github.com/YuzukiHD/SyterKit.git
cd SyterKit
git checkout 6ef3f27abd547439cb2de4e455e40a2cbfbebff8
export CROSS=$HOME/f101-zephyr/toolchains/Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0/bin/riscv64-unknown-elf-
make O=../out/syterkit CROSS_COMPILE=$CROSS yuzukineko_rv32_sram_defconfig
make O=../out/syterkit CROSS_COMPILE=$CROSS olddefconfig
make -j8 O=../out/syterkit CROSS_COMPILE=$CROSS flash-boot
cd ..
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-build-run/loader.cast" data-speed="3"></div>

Enter FEL (see [FEL download mode and tools](../../boot/fel.md#entering-fel)), back up the full flash, and write all three copies of the 32 KiB `flash-boot_spi.bin`:

```sh
xfel version
xfel spinor read 0x0 0x1000000 neko-backup.bin

L=out/syterkit/build/yuzukineko/app_sram/flash-boot/flash-boot_spi.bin
xfel spinor write 0x000000 $L
xfel spinor write 0x010000 $L
xfel spinor write 0x020000 $L
```

## 3. Option A: direct NOR write with xfel (single fixed app)

Skip the UF2 downloader, prepend the 4 KiB header with `mkuf2.py --raw`, and write directly to `0x200000`:

```sh
python3 zephyr-components/uf2-downloader/tools/mkuf2.py app build/hello/zephyr/zephyr.bin --raw -o out/app.img
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-build-run/mkuf2.cast"></div>

Hold `FEL` at power-on, flash, and reset:

```sh
xfel version
xfel spinor write 0x200000 out/app.img
xfel reset
```

The console prints `flash-boot` logs before starting your app:

```text
PSRAM: … MiB initialized
SPI NOR: flash id 0x…, … KiB
SPI NOR: image  0x00201000 -> 0x40000000 (… KiB)
starting at 0x40000000 (id 0)
```

:::caution
Without the UF2 downloader installed, a broken app or invalid header halts at `flash: no valid system program`—re-enter FEL and write a valid image with `xfel`.
:::

## 4. Option B: UF2 drag-and-drop (recommended for standalone use)

### Step 1: Install the UF2 downloader (once)

Build `uf2-downloader`, wrap it as a system image, and flash to `0x030000` over FEL (leave the app slot blank so reset enters the downloader):

```sh
west build -b yuzukineko -d build/uf2 zephyr-components/uf2-downloader
python3 zephyr-components/uf2-downloader/tools/mkuf2.py system build/uf2/zephyr/zephyr.bin --raw -o out/sys.img
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-build-run/downloader.cast"></div>

```sh
xfel version
xfel spinor write 0x030000 out/sys.img
xfel reset
```

When USB drive **`F101BOOT`** mounts after reset, setup is complete.

### Step 2: Generate a .uf2 and drag-and-drop

Convert any built `zephyr.bin` to `.uf2` (roughly twice the binary size because each UF2 block carries 256 data bytes):

```sh
python3 zephyr-components/uf2-downloader/tools/mkuf2.py app build/hello/zephyr/zephyr.bin -o out/app.uf2
```

1. **Hold `PD5` (base board `SW1`) while powering on or resetting** (not needed when no valid app is installed yet).
2. Copy `out/app.uf2` onto the mounted `F101BOOT` drive.
3. The board automatically reboots into the new app—no `xfel` needed.

### mkuf2.py target types and options

| Type | Command | UF2 family | Offset | Writable range |
| --- | --- | --- | --- | --- |
| `app` | `mkuf2.py app zephyr.bin -o app.uf2` | `0x31303146` | `0x200000` | App region only |
| `system` | `mkuf2.py system zephyr.bin -o dl.uf2` | `0x31303147` | `0x030000` | Anywhere in flash |
| `loader` | `mkuf2.py loader flash-boot_spi.bin -o loader.uf2` | `0x31303147` | `0x000000` | Anywhere in flash |

Common flags: `--load <addr>` overrides the PSRAM load address (default `0x40000000`); `--raw` outputs a raw image for `xfel spinor write`.

:::caution
`system` and `loader` files can write anywhere in flash—corrupting the loader requires **FEL** recovery. Never unplug USB while copying.
:::

## 5. Common issues

- **`mkuf2.py` reports over `10420224` bytes**: the binary exceeds the `0x9F0000` app partition; trim features or switch to XIP.
- **`F101BOOT` drive does not appear**: check for a data cable and confirm `PD5` was held at power-on; if still missing, re-enter FEL and re-flash `flash-boot` and `sys.img`.
- **Silent console after reboot**: test the exact same `zephyr.bin` via RAM boot in [Building and running](zephyr-build-run.md) first to separate app bugs from flash issues.
- **Board completely unresponsive**: the loader was overwritten; hold `FEL` at power-on to re-flash the loader or restore `xfel spinor write 0x0 neko-backup.bin`.
