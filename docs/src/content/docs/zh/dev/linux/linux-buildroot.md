---
title: "Linux + Buildroot"
---

这一页用 YuzukiNeko 的 Buildroot 外部树为两种 PSRAM 变体构建 SPI NOR 启动镜像，一条 `make` 出完整的 16 MiB 镜像：

| 变体 | 板卡 | PSRAM |
| --- | --- | --- |
| **F101S3** | YuzukiNeko V1.3 / V1.4 | 16 MiB APS128M |
| **F101S4** | YuzukiNeko V1.5 / V1.6 | 32 MiB W958 |

启动链为：

```
BROM → SyterKit → OpenSBI → Linux → BusyBox
```

每种变体都有 **RV32**（C907）和 **RV64I** 两种构建。根文件系统是 SquashFS，上面叠一层可写的 JFFS2 overlay。构建好的镜像怎么烧录、串口怎么接、怎么替换单个组件，见 [预编译镜像](linux-prebuilt.md)。从源码构建见 [手动构建](linux-manual.md)。

## defconfig 与源码准备

所有镜像都由 [`YuzukiHD/buildroot-external-yuzukihd`](https://github.com/YuzukiHD/buildroot-external-yuzukihd) 这个外部树产出。Buildroot 本体直接用官方主线的 [`buildroot/buildroot`](https://github.com/buildroot/buildroot) 仓库。板级 defconfig、SyterKit 构建规则和后处理脚本都在外部树里。

| defconfig | 架构 | PSRAM | 引导加载器 | 输出镜像 |
| --- | --- | --- | --- | --- |
| `yuzukihd_yuzukineko_nor_defconfig` | RV32 (C907 / ilp32) | F101S3 16 MiB | `spinor-boot_spi.bin` | `yuzukineko-nor.img` |
| `yuzukihd_yuzukineko_xuantie_nor_defconfig` | RV32 (C907 / ilp32) | F101S3 16 MiB | `spinor-boot_spi.bin` | `yuzukineko-nor.img` |
| `yuzukihd_yuzukineko_rv64i_nor_defconfig` | RV64I (lp64) | F101S3 16 MiB | `spinor-boot-rv64i_spi.bin` | `yuzukineko-nor.img` |
| `yuzukihd_yuzukineko_s4_nor_defconfig` | RV32 (C907 / ilp32) | F101S4 32 MiB | `spinor-boot_spi.bin` | `yuzukineko-s4-nor.img` |
| `yuzukihd_yuzukineko_xuantie_s4_nor_defconfig` | RV32 (C907 / ilp32) | F101S4 32 MiB | `spinor-boot_spi.bin` | `yuzukineko-s4-nor.img` |
| `yuzukihd_yuzukineko_rv64i_s4_nor_defconfig` | RV64I (lp64) | F101S4 32 MiB | `spinor-boot-rv64i_spi.bin` | `yuzukineko-s4-nor.img` |

每个 defconfig 都会选取 SyterKit（[`YuzukiHD/SyterKit`](https://github.com/YuzukiHD/SyterKit)）、OpenSBI `fw_jump`（[`YuzukiHD/opensbi`](https://github.com/YuzukiHD/opensbi)，分支 `sun252i-f101`）、Linux `Image` 与设备树（[`YuzukiHD/linux-mainline`](https://github.com/YuzukiHD/linux-mainline)，分支 `sun252i_f101_7.2`），以及 SquashFS（xz）根文件系统。随后后处理脚本拼出 16 MiB 镜像。三个 `*_ramdisk_defconfig` 只构建 `rootfs.cpio`，不受 PSRAM 选择影响。

### PSRAM 变体

板级 Kconfig 选择位于 `board/yuzukihd/yuzukineko/Config.in`：

| 符号 | 含义 |
| --- | --- |
| `BR2_BOARD_YUZUKINEKO_PSRAM_S3` | F101S3：16 MiB APS128M，252 MHz，类型 3，ZQ `0x007bfbfb` |
| `BR2_BOARD_YUZUKINEKO_PSRAM_S4` | F101S4：32 MiB W958，252 MHz，带训练好的 UI delay 参数表 |

S3 和 S4 颗粒需要不同的 `dram_para` 表，Linux 侧的内存大小也不同，所以这个选择同时决定镜像的两边：

- **SyterKit**：锁定提交里的 `boards/yuzukineko/board.dts` 带的是 W958 表。选中 S3 时，`boot/syterkit` 会应用 `board/yuzukihd/yuzukineko/patches/syterkit-psram-s3.patch`，把它换成 APS128M 表。启动时库仍会从 eFuse 校验实际颗粒类型。
- **Linux 设备树**：S3 选择 `allwinner/sun252i-f101-yuzukineko`（RV32）或 `-rv64i`（RV64I），声明 16 MiB 内存；S4 选择 `-s4` 变体，声明 32 MiB。
- **Post-image 脚本**：`post-image-nor.sh` 接收 `--psram s3|s4`，选对应 DTB，并写出 `yuzukineko-nor.img`（S3）或 `yuzukineko-s4-nor.img`（S4）。

defconfig 通过两个隐藏辅助符号 `BR2_BOARD_YUZUKINEKO_PSRAM`（`s3`/`s4`）和 `BR2_BOARD_YUZUKINEKO_DTS_NAME` 传递这些值。要在 `menuconfig` 里交互切换，改 **YuzukiNeko PSRAM variant** 即可，DTB 名和 post-image 参数会跟着变。

:::caution
S3 和 S4 镜像不能互换。S3 的 SyterKit 参数表面向 16 MiB APS128M，S4 面向 32 MiB W958；内核设备树的内存大小也是 S3 16 MiB、S4 32 MiB。用错板卡时 PSRAM 初始化会失败，或者用不匹配的时序运行。请按板上的 PSRAM 选择对应 defconfig。
:::

在源码树外构建，输出放到 `build/`。先把两个仓库克隆到工作目录：

```sh
mkdir -p ~/f101-linux/build && cd ~/f101-linux
git clone https://github.com/buildroot/buildroot.git
git clone https://github.com/YuzukiHD/buildroot-external-yuzukihd.git
```

## 构建 RV32 与 RV64I 镜像

RV32，F101S3：

```sh
cd buildroot
make O=../build/br-rv32 BR2_EXTERNAL=../buildroot-external-yuzukihd yuzukihd_yuzukineko_nor_defconfig
make O=../build/br-rv32 BR2_EXTERNAL=../buildroot-external-yuzukihd -j8
```

<div class="asciinema-cast" data-src="assets/casts/linux/linux-buildroot/rv32.cast" data-speed="6"></div>

构建结束时的输出（`LIMIT` 一列是各区域的预留大小）。下面的区域大小来自外部树 `1e250e5` 的一次记录构建；当前树会在表头额外打印 PSRAM 变体，SyterKit SPL 也更大：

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

RV32，F101S4：

```sh
make O=../build/br-rv32-s4 BR2_EXTERNAL=../buildroot-external-yuzukihd yuzukihd_yuzukineko_s4_nor_defconfig
make O=../build/br-rv32-s4 BR2_EXTERNAL=../buildroot-external-yuzukihd -j8
```

镜像在 `build/br-rv32-s4/images/yuzukineko-s4-nor.img`，设备树是 `sun252i-f101-yuzukineko-s4.dtb`，声明 32 MiB 内存。`xuantie_s4` defconfig 用玄铁 musl32 根文件系统工具链做同样的事。

RV64I，F101S3：

```sh
make O=../build/br-rv64i BR2_EXTERNAL=../buildroot-external-yuzukihd yuzukihd_yuzukineko_rv64i_nor_defconfig
make O=../build/br-rv64i BR2_EXTERNAL=../buildroot-external-yuzukihd -j8
```

<div class="asciinema-cast" data-src="assets/casts/linux/linux-buildroot/rv64i.cast" data-speed="6"></div>

构建结束时的输出：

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

RV64I，F101S4：

```sh
make O=../build/br-rv64i-s4 BR2_EXTERNAL=../buildroot-external-yuzukihd yuzukihd_yuzukineko_rv64i_s4_nor_defconfig
make O=../build/br-rv64i-s4 BR2_EXTERNAL=../buildroot-external-yuzukihd -j8
```

产出 `images/yuzukineko-s4-nor.img`，设备树是 `sun252i-f101-yuzukineko-rv64i-s4.dtb`。

## 构建产物与单组件大小

首次构建要下载各组件的源码，并编译 Buildroot 自带的 musl 工具链，耗时较长。完成后 F101S3 镜像在 `build/br-rv32/images/yuzukineko-nor.img` 和 `build/br-rv64i/images/yuzukineko-nor.img`，F101S4 镜像是 `images/yuzukineko-s4-nor.img`，都是 16,777,216 字节。同目录里还有各组件，可以直接用来[单独替换](linux-prebuilt.md#单独替换某个组件)：

| 文件 | RV32 大小（字节） | RV64I 大小（字节） |
| --- | ---: | ---: |
| `spinor-boot_spi.bin` / `spinor-boot-rv64i_spi.bin` | 49,152 | 49,152 |
| `sun252i-f101-yuzukineko.dtb` / `…-rv64i.dtb` | 10,284 | 10,284 |
| `fw_jump.bin` | 266,352 | 268,744 |
| `Image` | 5,243,808 | 5,881,208 |
| `rootfs.squashfs` | 1,282,048 | 1,253,376 |

上表来自 Buildroot `2026.08-323-g45f1c387e0`（外部树 `1e250e5`）的一次构建。当前外部树把 SyterKit 固定在 `0b762b4e`，它的 `spinor-boot_spi.bin` 和 `spinor-boot-rv64i_spi.bin` 都是 57,344 字节（仍在 64 KiB 槽内）；S4 设备树名为 `sun252i-f101-yuzukineko-s4.dtb` 和 `sun252i-f101-yuzukineko-rv64i-s4.dtb`。烧录方法见 [预编译镜像](linux-prebuilt.md#刷入完整镜像)。

## 工具链与版本说明

所有 NOR defconfig 都用 x86_64 的 Xuantie-900 ELF/Newlib V3.2.0 工具链构建 SyterKit，因为 SyterKit 的 C907 专用编译选项需要它。根文件系统则用 Buildroot 自带的 musl 工具链。`*_xuantie_nor_defconfig` 和 `*_xuantie_s4_nor_defconfig` 变体的根文件系统也改用 Xuantie musl32 工具链。

`02_Firmware/` 里的镜像由 `manifest.json` 中记录的 Buildroot 版本构建。外部树和内核、OpenSBI 的分支都在持续变动，重新构建不太可能得到完全相同的文件。
