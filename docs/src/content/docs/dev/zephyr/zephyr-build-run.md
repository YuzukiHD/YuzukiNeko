---
title: "Building and running"
---

This page covers the two day-to-day Zephyr development workflows: **RAM boot** (touches no flash, fast edit-test loops) and **XIP development boot** (keeps large apps like NekoBox, Bilibili, and Miracast in NOR while preserving automatic FEL entry).

To install a standalone NOR bootloader or drag-and-drop `.uf2` files onto the `F101BOOT` USB drive, see the next page: [Standalone NOR & UF2 flashing](zephyr-uf2.md).

## 1. Choose a boot workflow

| Image type | Workflow | Typical apps | After power cycle |
| --- | --- | --- | --- |
| Standard RAM image (`0x40000000`) | **Method 1: RAM boot** (PSRAM helper + `xfel`) | `hello_world`, driver samples, MicroPython, emulators | RAM cleared; flash untouched |
| XIP image (`0x0e000000`) | **Method 2: XIP dev boot** (NOR `0x80000` + RAM `xip-boot`) | NekoBox, Bilibili, Miracast XIP builds | App stays in NOR; empty boot sector returns to FEL |
| Standalone RAM image | [Standalone NOR & UF2 flashing](zephyr-uf2.md) | Fixed standalone firmware | Boots automatically from NOR (no auto-FEL) |

:::caution
RAM and XIP images **cannot share a download workflow**, and XIP `zephyr.bin` builds cannot be wrapped as `app.uf2`. Keeping NOR `0x000000` blank during development lets the board drop straight into FEL on every power-up.
:::

## 2. Build and serial console

Source the matching `env.sh` and run `west build` (use a separate build dir such as `-d build/zephyr-4.5.0/hello` on 4.5.0):

```sh
. ~/f101-zephyr/env.sh
cd ~/f101-zephyr
west build -b yuzukineko -d build/hello zephyr/samples/hello_world
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-build-run/build.cast"></div>

- `-b yuzukineko`: YuzukiNeko board target (use `f101_evb` for the EVB).
- `-d build/hello`: keep separate build dirs per app; rerun `west build -d build/hello` for incremental rebuilds, or add `-p always` when switching boards.
- Outputs live in `build/hello/zephyr/`: `zephyr.bin` is the raw binary to load, and `zephyr.elf` carries symbols and load addresses.

Serial console: YuzukiNeko uses **UART1 (`PB00` TX / `PB01` RX) at 115200 8N1** (adapter RX to `PB00`, TX to `PB01`, plus shared GND):

```sh
picocom -b 115200 /dev/ttyUSB0
```

## 3. Method 1: Boot from RAM (recommended for development)

Load `zephyr.bin` straight into PSRAM over USB without touching SPI NOR. Build the SyterKit PSRAM helper once (do not rely on `xfel ddr f101-s3`, which only supports S3):

```sh
make -C SyterKit O=../out/syterkit-efex sun252iw2_rv32_efex_defconfig
make -C SyterKit O=../out/syterkit-efex CROSS_COMPILE="$CROSS_COMPILE" -j8
cp ../out/syterkit-efex/build/soc/sun252iw2/app_efex/init_psram/init_psram_efex.bin .
```

The default build targets 32 MiB (F101S4). For F101S3 (16 MiB), follow [PSRAM initialization and RAM boot](../../boot/psram-init.md) to build or patch with `efex-param.py`.

Enter FEL (see [FEL download mode and tools](../../boot/fel.md#entering-fel)), verify F101, then run the helper and your image:

```sh
xfel version
xfel write 0x20000 init_psram_efex.bin
xfel exec 0x20000
xfel write 0x40000000 build/hello/zephyr/zephyr.bin
xfel exec 0x40000000
```

| Command | Action |
| --- | --- |
| `xfel write 0x20000 init_psram_efex.bin` + `xfel exec 0x20000` | Initializes PSRAM and returns to FEL (skipping this leaves the console silent) |
| `xfel write 0x40000000 ...` | Writes the binary to its PSRAM link address |
| `xfel exec 0x40000000` | Jumps to entry; `hello_world` prints `Hello World! yuzukineko/sun252i_f101` |

Key points:
- After `exec`, the CPU leaves BROM and FEL ends—**power-cycle back into FEL before the next run**.
- Do not call `xfel read32` after `exec`; a `usb bulk send/recv error` right after `exec` usually just means the ROM USB dropped on jump—verify from serial logs.

## 4. Method 2: XIP development boot (app in NOR, loader in RAM)

Large apps such as NekoBox, Bilibili, and Miracast run XIP from `0x0e000000`. Build a current `xip-boot` loader from `SyterKit` rather than reusing stale binaries:

```sh
make -C SyterKit O=../out/syterkit CROSS_COMPILE="$CROSS_COMPILE" yuzukineko_rv32_sram_defconfig
make -C SyterKit O=../out/syterkit CROSS_COMPILE="$CROSS_COMPILE" -j8 xip-boot
```

1. In FEL, confirm chip ID `0x00193700` and scratchpad `0x00020000`, write the XIP binary to NOR `0x80000`, and verify an equal-length readback (NekoBox example):

```sh
mkdir -p out
xfel version
xfel spinor write 0x80000 build/nekobox/zephyr/zephyr.bin
xfel spinor read 0x80000 "$(wc -c < build/nekobox/zephyr/zephyr.bin)" out/nekobox-readback.bin
sha256sum build/nekobox/zephyr/zephyr.bin out/nekobox-readback.bin
```

2. Once both SHA-256 digests match, load `xip-boot_fel.bin` into SRAM `0x20000` and execute it (**do not flash `xip-boot_spi.bin` to NOR `0x000000`** so power-on keeps entering FEL):

```sh
xfel write 0x20000 out/syterkit/build/yuzukineko/app_sram/xip-boot/xip-boot_fel.bin
xfel exec 0x20000
```

:::tip
NOR `0x20000` stores flash sampling parameters while SRAM `0x20000` holds `xip-boot_fel.bin`—they are separate address spaces. Full flash map: [SPI NOR layout and backup](../../boot/flash-layout.md).
:::

## 5. Common issues

- **Method 1 produces no serial output**: check UART wiring (`PB00`/`PB01` crossed, GND, 115200), verify the right PSRAM helper (S3 vs. S4) ran first, and confirm `zephyr.elf` links at `0x40000000` (not XIP `0x0e000000`).
- **XIP image fails to boot**: verify the `xfel spinor read` SHA-256 matches, use a freshly built `xip-boot`, and make sure NOR `0x20000` sampling parameters were not overwritten.
- **Need standalone boot or UF2 drag-and-drop**: continue to [Standalone NOR & UF2 flashing](zephyr-uf2.md).
