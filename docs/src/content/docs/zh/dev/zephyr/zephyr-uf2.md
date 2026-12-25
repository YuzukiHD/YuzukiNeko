---
title: "独立启动与 UF2 拖放烧录"
---

这一页覆盖把**普通 RAM 形态的 Zephyr 应用**写进板载 SPI NOR 实现断电自启的两种方式：**`xfel` 直写 NOR** 和 **UF2 拖放烧录**（电脑识别为 U 盘 `F101BOOT`，拖入 `.uf2` 自动写入并重启）。

:::caution
本流程只适用于链接在 `0x40000000` 的普通 RAM 镜像，**不能用于 NekoBox / Bilibili / Miracast 等 XIP 镜像**。安装 `flash-boot` 后板子上电会直接从 NOR 启动，不再自动进 FEL（后续进 FEL 需按住 FEL 键上电），且与 Linux / Asterinas / XIP 布局互不兼容。动手前务必先按 [SPI NOR 布局与备份](../../boot/flash-layout.md) 备份整片 Flash。
:::

## 1. 工作原理与 16 MiB Flash 布局

| 区域 | NOR 偏移 | 大小上限 | 说明 |
| --- | --- | --- | --- |
| SyterKit `flash-boot`（三份副本） | `0x000000` / `0x010000` / `0x020000` | 各 64 KiB | 上电加载器，初始化 PSRAM 并复制程序到内存 |
| Flash 采样点参数 | `0x02f000` | 加载器自动维护 | **不要覆盖** |
| 系统程序（UF2 下载器） | `0x030000` | `0x1CF000` 字节 + 4 KiB 头页 | 仅方式 B（UF2 拖放）需要 |
| 应用（Zephyr 程序） | `0x200000` | `0x9F0000` 字节 + 4 KiB 头页 | 上电复制到 `0x40000000` 运行 |

上电后 `flash-boot` 检查两件事：如果 **`PD5` 按键没按住** 且 `0x200000` 应用头页有效，就把应用复制到 PSRAM 启动；否则启动 `0x030000` 的 UF2 下载器，在电脑上挂出 USB 盘 **`F101BOOT`**（底板 `SW1` 接的就是 `PD5`）。4 KiB 头页由 `mkuf2.py` 自动生成。

## 2. 前置：一次性安装 flash-boot 加载器

无论选方式 A 还是方式 B，都要先把 `flash-boot` 写进 NOR（只需做一次）。确认工作区已有 `zephyr-components`（提供 `mkuf2.py`，纯 Python 标准库无额外依赖），然后编译 `flash-boot`：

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

进入 FEL（见 [FEL 下载模式与工具](../../boot/fel.md#进入-fel)），先备份整片 Flash，再将生成的 32 KiB `flash-boot_spi.bin` 写入三份：

```sh
xfel version
xfel spinor read 0x0 0x1000000 neko-backup.bin

L=out/syterkit/build/yuzukineko/app_sram/flash-boot/flash-boot_spi.bin
xfel spinor write 0x000000 $L
xfel spinor write 0x010000 $L
xfel spinor write 0x020000 $L
```

## 3. 方式 A：xfel 直接写 NOR（固定跑单个应用）

不装 UF2 下载器，每次用 `mkuf2.py --raw` 给 `zephyr.bin` 加上 4 KiB 头页后直接写到 `0x200000`：

```sh
python3 zephyr-components/uf2-downloader/tools/mkuf2.py app build/hello/zephyr/zephyr.bin --raw -o out/app.img
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-build-run/mkuf2.cast"></div>

按住 `FEL` 键上电写入并复位：

```sh
xfel version
xfel spinor write 0x200000 out/app.img
xfel reset
```

串口会先打出 `flash-boot` 日志，再跳进你的应用：

```text
PSRAM: … MiB initialized
SPI NOR: flash id 0x…, … KiB
SPI NOR: image  0x00201000 -> 0x40000000 (… KiB)
starting at 0x40000000 (id 0)
```

:::caution
不装 UF2 下载器时，如果应用写坏或头页无效，加载器会报 `flash: no valid system program` 并停止，需按住 `FEL` 键重新用 `xfel` 写入。
:::

## 4. 方式 B：安装 UF2 下载器并拖放烧录（推荐日常脱机使用）

### 第一步：安装 UF2 下载器（只需一次）

编译 `uf2-downloader` 并打包成系统镜像，通过 FEL 写到 `0x030000`（此时先不写应用，复位后就会自动进下载器）：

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

复位后电脑出现 USB 盘 **`F101BOOT`** 即安装成功。

### 第二步：制作 .uf2 并拖放更新应用

以后每次改完代码编译出 `zephyr.bin`，直接打包成 `.uf2`（大小约原文件两倍，因为每块带 256 字节有效数据）：

```sh
python3 zephyr-components/uf2-downloader/tools/mkuf2.py app build/hello/zephyr/zephyr.bin -o out/app.uf2
```

1. **按住 `PD5` 按键（底板 `SW1`）上电或复位**（Flash 里还没有有效应用时不用按，自动进入）。
2. 电脑弹出 `F101BOOT` U 盘，把 `out/app.uf2` 拷进去。
3. 拷完后板子自动重启运行新应用，不再需要 `xfel`。

### mkuf2.py 三种目标与参数参考

| 类型 | 命令 | UF2 family | 写入偏移 | 可写范围 |
| --- | --- | --- | --- | --- |
| `app` | `mkuf2.py app zephyr.bin -o app.uf2` | `0x31303146` | `0x200000` | 仅限应用区 |
| `system` | `mkuf2.py system zephyr.bin -o dl.uf2` | `0x31303147` | `0x030000` | 任意位置 |
| `loader` | `mkuf2.py loader flash-boot_spi.bin -o loader.uf2` | `0x31303147` | `0x000000` | 任意位置 |

常用选项：`--load <地址>` 修改 PSRAM 载入地址（默认 `0x40000000`）；`--raw` 输出供 `xfel spinor write` 用的原始镜像。

:::caution
`system` 和 `loader` 类型允许写 Flash 任意位置，写坏加载器只能重新进 **FEL** 救回；拖放期间不要断电。
:::

## 5. 常见问题

- **`mkuf2.py` 报超过 `10420224` 字节**：镜像超过了应用区 `0x9F0000` 上限，需裁剪功能或改用 XIP 流程。
- **没出现 `F101BOOT` 盘**：核对是否是数据线、是否按住 `PD5` 上电；仍无反应则按住 `FEL` 键重刷 `flash-boot` 和 `sys.img`。
- **写完重启没输出**：先用[编译与运行](zephyr-build-run.md)的 RAM 启动单独验证同一个 `zephyr.bin` 本身能不能跑通，再查 Flash。
- **板子彻底无反应**：加载器被盖坏了，按住 `FEL` 上电重刷加载器，或用原始备份恢复：`xfel spinor write 0x0 neko-backup.bin`。
