---
title: "Agent 辅助 RAM 测试"
---

让编码 Agent 自己跑一轮“改代码 → 编译 → FEL 载入 PSRAM → 读串口日志”闭环，不用烧录器，也不必碰 NOR Flash。Zephyr、RT-Thread 和 ESP-IDF 的 RAM 镜像都走同一条加载路径，区别只在构建命令和控制台串口。

这套规程在参考工作区里封装成了 Claude Code skill `f101-ram-boot-test`（位于 `.claude/skills/f101-ram-boot-test/SKILL.md`，也可以用 `/f101-ram-boot-test` 触发）。下面把完整规则写出来，用别的 Agent 或人工照做都能直接跑。

:::danger
**硬红线：测试镜像只写 PSRAM，严禁动 SPI NOR。** Agent 不允许跑 `xfel spinor write`、`xfel spinor erase`、`idf.py flash`，也不能装 bootloader 或刷 XIP 应用。凡是必须写 Flash 或掉电保留的测试，立刻停下来交给用户处理。
:::

## 安全边界与适用范围

| 项 | 约定 |
| --- | --- |
| 镜像加载地址 | 必须是 `0x40000000`，XIP 镜像（`0x0e000000`）直接拒绝 |
| PSRAM helper | 按板卡选 S3 或 S4 参数表，不用 `xfel ddr` |
| SPI NOR | 禁止写入、擦除或安装引导程序 |
| 必须停下的情况 | XIP、UF2、Linux、Asterinas、板卡版本不明、缺对应 helper |
| 汇报要求 | 给出镜像哈希、串口输出，并明确说明未动过 NOR |

只写 RAM 有三个好处：不会把板上原有的 Linux、Asterinas 或启动区弄坏；断电就回到干净初始态，不留脏状态；而且不管 NOR 里现在是空的还是装着别的系统，这条路径照样能跑。像 NekoBox、Bilibili、Miracast 这类 XIP 应用（映射在 `0x0e000000`）以及 UF2、Linux、Asterinas 都住在 NOR 里，不适合交给这套自动化流程。

## 执行步骤

### 执行流程

```mermaid
flowchart TD
    BUILD["构建镜像"] --> CHECK["检查 ELF 入口和 LOAD 地址"]
    CHECK --> FEL["进入 FEL，确认芯片"]
    FEL --> PSRAM["写入并运行 PSRAM helper"]
    PSRAM --> LOAD["把镜像写到 0x40000000"]
    LOAD --> VERIFY["回读并比对 SHA-256"]
    VERIFY --> EXEC["执行 0x40000000"]
    EXEC --> LOG["读 UART 控制台"]
```

执行完 `xfel exec 0x40000000` 后，BROM 的 FEL 模式就退出了，下一轮测试需要重新上电进 FEL 并重跑 helper。

### 1. 构建并检查 ELF

按对应系统的常规命令编译（例如 Zephyr 的 `hello_world`）：

```sh
. ./env.sh
west build -b yuzukineko -d build/hello zephyr/samples/hello_world
```

RT-Thread 和 ESP-IDF 的构建与 `objcopy` 命令见 [RT-Thread 构建与 RAM 启动](../dev/rt-thread/build-run.md)和 [ESP-IDF 构建、加载与运行](../dev/esp-idf/build-run.md)。

上板前先用 `readelf` 核对入口和段地址（ESP-IDF 换成 `riscv32-esp-elf-readelf`）：

```sh
riscv64-unknown-elf-readelf -h build/hello/zephyr/zephyr.elf
riscv64-unknown-elf-readelf -l build/hello/zephyr/zephyr.elf
```

入口点和第一个 `LOAD` 段都必须是 `0x40000000`。如果看到入口在 `0x0e000000`，或者 overlay 里写了 `zephyr,flash = &xip_flash`，说明编出来的是 XIP 镜像（比如 NekoBox / Bilibili / Miracast），停在这里不要继续。

再确认 `.bin` 大小能装进目标板卡的 PSRAM（F101S3 小于 16 MiB，F101S4 小于 32 MiB），超了会截断或回绕：

```sh
wc -c < build/hello/zephyr/zephyr.bin
```

### 2. 选对 PSRAM helper

| 板卡 | PSRAM | 参考工作区 helper 路径 |
| --- | --- | --- |
| V1.3 / V1.4（F101S3） | 16 MiB APS128M | `out/syterkit-efex-s3/init_psram_efex.bin` |
| V1.5 / V1.6（F101S4） | 32 MiB W958 | `out/syterkit-efex-s4/init_psram_efex.bin` |

S3 和 S4 的 `dram_para` 参数表完全不同，用错会初始化失败或只认出 16 MiB；也不要用只带 S3 参数的 `xfel ddr f101-s3` 替代。拿不准板子是哪个版本就直接问用户，helper 的构建和 `efex-param.py` 覆盖方法见 [PSRAM 初始化与 RAM 启动](psram-init.md)。

跑 ESP-IDF 时还要确认 `CONFIG_ESP_F101_PSRAM_MB` 与硬件容量一致（16 或 32），它决定了链接脚本的 RAM 大小和堆上界。

### 3. 进入 FEL 并初始化 PSRAM

按住 `FEL` 键接上 USB（或按住 `FEL` 复位），确认芯片 ID 和 scratchpad：

```sh
xfel version
```

正常输出里应有：

```text
AWUSBFEX ID=0x00193700(F101) dflag=0x44 dlength=0x08 scratchpad=0x00020000
```

如果 Flash 里有旧系统导致上电直接进系统，按住 `FEL` 键上电即可——**不要为了进 FEL 去擦 NOR 启动区**。识别不到设备时按 [FEL 下载模式与工具](fel.md)排查线缆、WinUSB 或 udev。

确认 F101 后写入并执行对应的 helper（S4 换成 `init_psram_efex.bin` 的 s4 版本）：

```sh
xfel write 0x20000 out/syterkit-efex-s3/init_psram_efex.bin
xfel exec 0x20000
```

串口（`yuzukineko` 默认 UART1 `PB00`/`PB01`，115200 8N1；`f101_evb` 为 UART3 `PE08`/`PE09`）会打印识别结果：

```text
LPSRAM Type = APS128M
LPSRAM SIZE = 16 MB
LPSRAM simple test OK.
```

接着再跑一次 `xfel version` 确认 helper 已经把控制权交回 FEL，并核对 `LPSRAM SIZE` 与实际板卡容量一致（容量对不上就算打了 `simple test OK` 也得停下来重做 helper）。

### 4. 写入 RAM、校验并执行

写入内存不需要擦除，但传完一定要回读核对 SHA-256，防止跑起半截镜像：

```sh
mkdir -p out
IMAGE=build/hello/zephyr/zephyr.bin
SIZE=$(wc -c < "$IMAGE")
printf 'size: %s bytes (0x%x)\n' "$SIZE" "$SIZE"
xfel write 0x40000000 "$IMAGE"
xfel read 0x40000000 "$SIZE" out/ram-readback.bin
sha256sum "$IMAGE" out/ram-readback.bin
xfel exec 0x40000000
```

`exec` 之后 FEL USB 设备会断开，之后不要再调 `xfel version`、`xfel read` 或 `xfel read32`，改看串口输出：

```sh
picocom -b 115200 /dev/ttyUSB0
```

以 Zephyr `hello_world` 为例，串口会打印：

```text
Hello World! yuzukineko/sun252i_f101
```

如果串口一片空白，重点查五件事：串口接的引脚对不对、TX/RX 有没有交叉、波特率是不是 115200、镜像入口是不是 `0x40000000`、以及 helper 有没有跑完回到 FEL。排查后必须重新上电进 FEL 再重跑，直接重复 `exec` 不会生效。

## 远程主机与汇报

### 板子接在 ThunderWorkbench 上时

板子挂在远程 ThunderWorkbench 主机上时，不要跑本机的 `xfel` 或 `adb`。先调 `get_devices` 和 `get_device_config` 拿设备 ID 与串口配置，用 `execute_host_command` 跑 `xfel`，用 `power_control` 上下电，用 `get_serial_buffer`、`get_serial_log`、`search_serial_log` 读串口。MCP 服务不通就停下来报告，不要绕道换路径。

### 测试汇报清单

一轮测试结束后，汇报里带上这七项证据：

| 项目 | 记录内容 |
| --- | --- |
| 板卡 | F101S3 还是 F101S4，以及依据（版本丝印或用户告知） |
| 镜像 | 文件路径、字节数、SHA-256 |
| 入口地址 | ELF 入口点与首个 `LOAD` 地址 |
| helper | 路径与 SHA-256 |
| 串口证据 | helper 的 `LPSRAM` 行，加上应用启动后的关键输出 |
| 结果 | 通过或失败（失败时附原始命令和输出） |
| NOR 状态 | 明确写清：未执行任何 NOR 写入或擦除 |

## 遇到这些情况直接停下

- ELF 入口或首个 `LOAD` 地址不是 `0x40000000`，或者镜像是 XIP 配置。
- 无法确认板子是 S3 还是 S4。
- 找不到匹配的 PSRAM helper，也没法从手头 SyterKit 源码编出来。
- 进不了 FEL，或者 helper 与镜像哈希都对，但串口仍无输出。
- 任务要求写 NOR、UF2、XIP、Linux、Asterinas、装 bootloader，或要求固件掉电保留。

碰到以上任何一条，停下来向用户说明现状，不要为了把测试跑通去改写 NOR。

## 在其他工作区复用 Skill

把 `f101-ram-boot-test/` 目录复制到工作区的 `.claude/skills/f101-ram-boot-test/`，Claude Code 启动就会自动加载（也可以直接下载站内副本：<a href="assets/agent/f101-ram-boot-test/SKILL.md" download>下载 SKILL.md</a>）。不用 skill 文件时，直接按本页流程执行即可。
