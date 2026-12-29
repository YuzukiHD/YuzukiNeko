---
title: "Linux + Buildroot"
---

This page builds a SPI NOR boot image with YuzukiNeko's Buildroot external tree for either PSRAM variant, producing the complete 16 MiB image with a single `make`:

| Variant | Board | PSRAM |
| --- | --- | --- |
| **F101S3** | YuzukiNeko V1.3 / V1.4 | 16 MiB APS128M |
| **F101S4** | YuzukiNeko V1.5 / V1.6 | 32 MiB W958 |

The boot chain is:

```
BROM → SyterKit → OpenSBI → Linux → BusyBox
```

Every variant has **RV32** (C907) and **RV64I** builds. The root filesystem is SquashFS, with a writable JFFS2 overlay on top. For how to flash the built image, how to connect the serial port, and how to replace a single component, see [Prebuilt images](linux-prebuilt.md); for a step-by-step manual build, see [Manual build](linux-manual.md).

## Defconfigs and source setup

All images are produced by the external tree [`YuzukiHD/buildroot-external-yuzukihd`](https://github.com/YuzukiHD/buildroot-external-yuzukihd). Buildroot itself uses the official mainline [`buildroot/buildroot`](https://github.com/buildroot/buildroot) repository; the board defconfigs, SyterKit build rules, and post-processing scripts are all in the external tree.

| defconfig | Architecture | PSRAM | Bootloader | Output image |
| --- | --- | --- | --- | --- |
| `yuzukihd_yuzukineko_nor_defconfig` | RV32 (C907 / ilp32) | F101S3 16 MiB | `spinor-boot_spi.bin` | `yuzukineko-nor.img` |
| `yuzukihd_yuzukineko_xuantie_nor_defconfig` | RV32 (C907 / ilp32) | F101S3 16 MiB | `spinor-boot_spi.bin` | `yuzukineko-nor.img` |
| `yuzukihd_yuzukineko_rv64i_nor_defconfig` | RV64I (lp64) | F101S3 16 MiB | `spinor-boot-rv64i_spi.bin` | `yuzukineko-nor.img` |
| `yuzukihd_yuzukineko_s4_nor_defconfig` | RV32 (C907 / ilp32) | F101S4 32 MiB | `spinor-boot_spi.bin` | `yuzukineko-s4-nor.img` |
| `yuzukihd_yuzukineko_xuantie_s4_nor_defconfig` | RV32 (C907 / ilp32) | F101S4 32 MiB | `spinor-boot_spi.bin` | `yuzukineko-s4-nor.img` |
| `yuzukihd_yuzukineko_rv64i_s4_nor_defconfig` | RV64I (lp64) | F101S4 32 MiB | `spinor-boot-rv64i_spi.bin` | `yuzukineko-s4-nor.img` |

Each defconfig selects SyterKit ([`YuzukiHD/SyterKit`](https://github.com/YuzukiHD/SyterKit)), OpenSBI `fw_jump` ([`YuzukiHD/opensbi`](https://github.com/YuzukiHD/opensbi), branch `sun252i-f101`), the Linux `Image` and devicetree ([`YuzukiHD/linux-mainline`](https://github.com/YuzukiHD/linux-mainline), branch `sun252i_f101_7.2`), and a SquashFS (xz) root filesystem. A post-processing script then assembles the 16 MiB image. The three `*_ramdisk_defconfig` targets build only a `rootfs.cpio` and are not affected by the PSRAM choice.

### PSRAM variant

The board has a Kconfig choice in `board/yuzukihd/yuzukineko/Config.in`:

| Symbol | Meaning |
| --- | --- |
| `BR2_BOARD_YUZUKINEKO_PSRAM_S3` | F101S3: 16 MiB APS128M at 252 MHz, type 3, ZQ `0x007bfbfb` |
| `BR2_BOARD_YUZUKINEKO_PSRAM_S4` | F101S4: 32 MiB W958 at 252 MHz with the trained UI delay table |

The S3 and S4 parts need different `dram_para` tables and different Linux memory sizes, so the choice drives both sides of the image:

- **SyterKit**: the pinned commit carries the W958 table in `boards/yuzukineko/board.dts`. When S3 is selected, `boot/syterkit` applies `board/yuzukihd/yuzukineko/patches/syterkit-psram-s3.patch` and replaces it with the APS128M table. The library still verifies the detected part type from eFuse at boot.
- **Linux devicetree**: S3 selects `allwinner/sun252i-f101-yuzukineko` (RV32) or `-rv64i` (RV64I), which declares 16 MiB of memory. S4 selects the `-s4` variants, which declare 32 MiB.
- **Post-image script**: `post-image-nor.sh` receives `--psram s3|s4`, picks the matching DTB, and writes `yuzukineko-nor.img` (S3) or `yuzukineko-s4-nor.img` (S4).

The defconfigs pass these values through two hidden helper symbols, `BR2_BOARD_YUZUKINEKO_PSRAM` (`s3`/`s4`) and `BR2_BOARD_YUZUKINEKO_DTS_NAME`. To switch variant interactively, run `menuconfig` and change **YuzukiNeko PSRAM variant**; the DTB name and post-image arguments follow automatically.

:::caution
The S3 and S4 images are not interchangeable. The S3 SyterKit table is tuned for the 16 MiB APS128M and the S4 table for the 32 MiB W958, and the kernel devicetree memory size is 16 MiB on S3 and 32 MiB on S4. Built for the wrong board, PSRAM initialization fails or runs with mismatched timing. Use the defconfig that matches the PSRAM on your board.
:::

Build outside the source tree, with output in `build/`. First clone the two repositories into your working directory:

```sh
mkdir -p ~/f101-linux/build && cd ~/f101-linux
git clone https://github.com/buildroot/buildroot.git
git clone https://github.com/YuzukiHD/buildroot-external-yuzukihd.git
```

## Building RV32 and RV64I images

RV32, F101S3:

```sh
cd buildroot
make O=../build/br-rv32 BR2_EXTERNAL=../buildroot-external-yuzukihd yuzukihd_yuzukineko_nor_defconfig
make O=../build/br-rv32 BR2_EXTERNAL=../buildroot-external-yuzukihd -j8
```

<div class="asciinema-cast" data-src="assets/casts/linux/linux-buildroot/rv32.cast" data-speed="6"></div>

Output at the end of the build (the `LIMIT` column is the reserved size of each region). The region sizes below are from a recorded build of external tree `1e250e5`; the current tree also prints the PSRAM variant in the header and builds a larger SyterKit SPL:

```text
== build/br-rv32/images/yuzukineko-nor.img : 16 MiB SPI NOR image (RV32 (C907 / ilp32), F101S3 16 MiB APS128M) ==
  REGION      OFFSET          SIZE  LIMIT    CONTENT
  bootloader  0x000000      48 KiB  <64K     spinor-boot_spi.bin
  dtb         0x010000      11 KiB  <256K    sun252i-f101-yuzukineko.dtb
  fw_jump     0x050000     261 KiB  <512K    fw_jump.bin
  Image       0x0d0000    5121 KiB  <6M      Image
  rootfs      0x6d0000    1252 KiB  <8.2M    rootfs.squashfs
  overlay     0xf00000    1024 KiB  =1M      erased; JFFS2 overlayfs upper
== done: build/br-rv32/images/yuzukineko-nor.img (16384 KiB on disk) ==
```

RV32, F101S4:

```sh
make O=../build/br-rv32-s4 BR2_EXTERNAL=../buildroot-external-yuzukihd yuzukihd_yuzukineko_s4_nor_defconfig
make O=../build/br-rv32-s4 BR2_EXTERNAL=../buildroot-external-yuzukihd -j8
```

The image is `build/br-rv32-s4/images/yuzukineko-s4-nor.img`; its DTB is `sun252i-f101-yuzukineko-s4.dtb` and declares 32 MiB of memory. The `xuantie_s4` defconfig does the same with the Xuantie musl32 rootfs toolchain.

RV64I, F101S3:

```sh
make O=../build/br-rv64i BR2_EXTERNAL=../buildroot-external-yuzukihd yuzukihd_yuzukineko_rv64i_nor_defconfig
make O=../build/br-rv64i BR2_EXTERNAL=../buildroot-external-yuzukihd -j8
```

<div class="asciinema-cast" data-src="assets/casts/linux/linux-buildroot/rv64i.cast" data-speed="6"></div>

Output at the end of the build:

```text
== build/br-rv64i/images/yuzukineko-nor.img : 16 MiB SPI NOR image (RV64I (lp64), F101S3 16 MiB APS128M) ==
  REGION      OFFSET          SIZE  LIMIT    CONTENT
  bootloader  0x000000      48 KiB  <64K     spinor-boot-rv64i_spi.bin
  dtb         0x010000      11 KiB  <256K    sun252i-f101-yuzukineko-rv64i.dtb
  fw_jump     0x050000     263 KiB  <512K    fw_jump.bin
  Image       0x0d0000    5744 KiB  <6M      Image
  rootfs      0x6d0000    1224 KiB  <8.2M    rootfs.squashfs
  overlay     0xf00000    1024 KiB  =1M      erased; JFFS2 overlayfs upper
== done: build/br-rv64i/images/yuzukineko-nor.img (16384 KiB on disk) ==
```

RV64I, F101S4:

```sh
make O=../build/br-rv64i-s4 BR2_EXTERNAL=../buildroot-external-yuzukihd yuzukihd_yuzukineko_rv64i_s4_nor_defconfig
make O=../build/br-rv64i-s4 BR2_EXTERNAL=../buildroot-external-yuzukihd -j8
```

It produces `images/yuzukineko-s4-nor.img` with `sun252i-f101-yuzukineko-rv64i-s4.dtb`.

## Build outputs and component sizes

The first build has to download the source of each component and compile Buildroot's bundled musl toolchain, so it takes a while. When it finishes, the F101S3 images are at `build/br-rv32/images/yuzukineko-nor.img` and `build/br-rv64i/images/yuzukineko-nor.img`; the F101S4 images are `images/yuzukineko-s4-nor.img`. All are 16,777,216 bytes. The same directory also holds the individual components, which can be used directly to [replace a single component](linux-prebuilt.md#replacing-a-single-component):

| File | RV32 size (bytes) | RV64I size (bytes) |
| --- | ---: | ---: |
| `spinor-boot_spi.bin` / `spinor-boot-rv64i_spi.bin` | 49,152 | 49,152 |
| `sun252i-f101-yuzukineko.dtb` / `…-rv64i.dtb` | 10,284 | 10,284 |
| `fw_jump.bin` | 266,352 | 268,744 |
| `Image` | 5,243,808 | 5,881,208 |
| `rootfs.squashfs` | 1,282,048 | 1,253,376 |

The table above comes from one build with Buildroot `2026.08-323-g45f1c387e0` (external tree `1e250e5`). The current external tree pins SyterKit `0b762b4e`, whose `spinor-boot_spi.bin` and `spinor-boot-rv64i_spi.bin` are 57,344 bytes (still below the 64 KiB slot), and the S4 DTBs are named `sun252i-f101-yuzukineko-s4.dtb` and `sun252i-f101-yuzukineko-rv64i-s4.dtb`. For the flashing method, see [Prebuilt images](linux-prebuilt.md#flashing-the-full-image).

## Toolchains and reproducibility

All NOR defconfigs build SyterKit with the x86_64 Xuantie-900 ELF/Newlib V3.2.0 toolchain, because SyterKit's C907-specific compile options require it; the root filesystem uses Buildroot's bundled musl toolchain. The `*_xuantie_nor_defconfig` and `*_xuantie_s4_nor_defconfig` variants also switch the root filesystem to the Xuantie musl32 toolchain.

The images in `02_Firmware/` were built with the Buildroot version recorded in `manifest.json`. The external tree and the kernel and OpenSBI branches keep changing, so a rebuild is unlikely to produce byte-identical files.
