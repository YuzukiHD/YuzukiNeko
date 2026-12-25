---
title: "编译与运行"
---

这一页覆盖日常开发最常用的两条上板路径：**RAM 启动**（不碰 Flash，几秒测一轮）和 **XIP 开发启动**（NekoBox、Bilibili、Miracast 等大镜像留在 NOR 原地执行，同时保留自动 FEL）。

如果你要把普通 RAM 应用固化到 Flash 实现掉电自启，或安装 `F101BOOT` U 盘拖放 `.uf2`，看下一页[独立启动与 UF2 烧录](zephyr-uf2.md)。

## 1. 先选运行方式

| 镜像类型 | 运行路径 | 典型应用 | 断电后 |
| --- | --- | --- | --- |
| 普通 RAM 镜像（链接在 `0x40000000`） | **方式一：RAM 启动**（PSRAM helper + `xfel`） | `hello_world`、驱动示例、MicroPython、模拟器等 | 内存清空，Flash 原封不动 |
| XIP 镜像（映射到 `0x0e000000`） | **方式二：XIP 开发启动**（写 NOR `0x80000` + RAM 跑 `xip-boot`） | NekoBox、Bilibili、Miracast XIP 配置 | 应用留在 NOR，启动区为空继续自动进 FEL |
| 脱机自启 RAM 镜像 | [独立启动与 UF2 烧录](zephyr-uf2.md) | 固定运行的成品应用 | 上电自动从 NOR 载入运行（不再自动进 FEL） |

:::caution
RAM 镜像与 XIP 镜像**不能混用下载流程**，也不能把 XIP 的 `zephyr.bin` 打包成 UF2 的 `app.uf2`。日常开发保持 NOR `0x000000` 启动区为空，每次插电自动进 FEL 最省事。
:::

## 2. 编译与串口控制台

先加载对应版本的环境，再执行 `west build`（4.5.0 用独立目录如 `-d build/zephyr-4.5.0/hello`）：

```sh
. ~/f101-zephyr/env.sh
cd ~/f101-zephyr
west build -b yuzukineko -d build/hello zephyr/samples/hello_world
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-build-run/build.cast"></div>

- `-b yuzukineko`：YuzukiNeko 板级（F101 EVB 用 `f101_evb`）。
- `-d build/hello`：不同应用用不同目录，避免互相覆盖；增量重编直接 `west build -d build/hello`，换板级或清理重来加 `-p always`。
- 产物在 `build/hello/zephyr/`：`zephyr.bin` 是要下载的裸二进制，`zephyr.elf` 用于看入口地址和调试。

控制台连接：YuzukiNeko 为 **UART1（`PB00` TX / `PB01` RX），115200 8N1**（转接板 RX 接 `PB00`、TX 接 `PB01` 并共地）：

```sh
picocom -b 115200 /dev/ttyUSB0
```

## 3. 方式一：下载到 RAM 运行（推荐日常调试）

把程序直接写进 PSRAM 运行，不动 SPI NOR Flash。先按手里的板子准备对应的 SyterKit PSRAM helper（不要用只含 S3 参数的 `xfel ddr f101-s3`）：

```sh
make -C SyterKit O=../out/syterkit-efex sun252iw2_rv32_efex_defconfig
make -C SyterKit O=../out/syterkit-efex CROSS_COMPILE="$CROSS_COMPILE" -j8
cp ../out/syterkit-efex/build/soc/sun252iw2/app_efex/init_psram/init_psram_efex.bin .
```

默认配置为 32 MiB（F101S4）；F101S3（16 MiB）需按 [PSRAM 初始化与 RAM 启动](../../boot/psram-init.md) 改参数或用 `efex-param.py` 生成对应 helper。

按住 `FEL` 键上电（详见 [FEL 下载模式与工具](../../boot/fel.md#进入-fel)），确认识别到 F101 后依次加载 helper 和镜像：

```sh
xfel version
xfel write 0x20000 init_psram_efex.bin
xfel exec 0x20000
xfel write 0x40000000 build/hello/zephyr/zephyr.bin
xfel exec 0x40000000
```

| 命令 | 作用 |
| --- | --- |
| `xfel write 0x20000 init_psram_efex.bin` + `xfel exec 0x20000` | 初始化 PSRAM 并返回 FEL（漏了这一步串口会完全没输出） |
| `xfel write 0x40000000 ...` | 将镜像写入 PSRAM 链接地址 |
| `xfel exec 0x40000000` | 跳到入口执行，`hello_world` 会打印 `Hello World! yuzukineko/sun252i_f101` |

注意几点：
- `exec` 之后 CPU 离开 BROM，FEL 断开，**下一轮下载必须重新上电进 FEL**。
- `exec` 之后不要再调 `xfel read32`；如果 `exec` 后打印 `usb bulk send/recv error`，多半是 USB 随跳转断开，以串口输出为准。

## 4. 方式二：XIP 开发启动（应用留 NOR，loader 跑 RAM）

NekoBox、Bilibili、Miracast 等体积超出单次 RAM 空间的应用使用 XIP（映射到 `0x0e000000`）。不要用旧目录残留的 loader，从当前 `SyterKit` 构建 `xip-boot`：

```sh
make -C SyterKit O=../out/syterkit CROSS_COMPILE="$CROSS_COMPILE" yuzukineko_rv32_sram_defconfig
make -C SyterKit O=../out/syterkit CROSS_COMPILE="$CROSS_COMPILE" -j8 xip-boot
```

1. 进 FEL 核对芯片 ID（`0x00193700`）与 scratchpad（`0x00020000`），将 XIP 镜像写入 NOR `0x80000` 并等长回读校验 SHA-256（以 NekoBox 为例）：

```sh
mkdir -p out
xfel version
xfel spinor write 0x80000 build/nekobox/zephyr/zephyr.bin
xfel spinor read 0x80000 "$(wc -c < build/nekobox/zephyr/zephyr.bin)" out/nekobox-readback.bin
sha256sum build/nekobox/zephyr/zephyr.bin out/nekobox-readback.bin
```

2. 校验完全一致后，把 `xip-boot_fel.bin` 载入 SRAM `0x20000` 并执行（**不要把 `xip-boot_spi.bin` 写到 NOR `0x000000`**，这样断电后仍会自动进 FEL）：

```sh
xfel write 0x20000 out/syterkit/build/yuzukineko/app_sram/xip-boot/xip-boot_fel.bin
xfel exec 0x20000
```

:::tip
NOR `0x20000` 存的是 Flash 采样参数，SRAM `0x20000` 装的是 `xip-boot_fel.bin`，两者在不同地址空间，不会冲突。完整分区图见 [SPI NOR 布局与备份](../../boot/flash-layout.md)。
:::

## 5. 常见问题

- **方式一 `exec` 后串口完全没输出**：按顺序查串口接线（`PB00`/`PB01` 交叉、共地、115200）、是否先跑了与板卡匹配的 PSRAM helper（S3 vs S4），以及 `zephyr.elf` 的入口地址是否为 `0x40000000`（而非 `0x0e000000` XIP 地址）。
- **XIP 写完后起不来**：确认 `xfel spinor read` 回读的 SHA-256 与源文件一致，且没有用旧版 `xip-boot`；不要覆盖 NOR `0x20000` 的采样参数区。
- **需要掉电自启或 U 盘拖放 `.uf2`**：继续看[独立启动与 UF2 烧录](zephyr-uf2.md)。
