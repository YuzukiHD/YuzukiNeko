---
title: "获取 Zephyr 代码"
---

F101 的 Zephyr 源码由两个仓库组成：内核/SoC/板级/驱动在 [`YuzukiHD/zephyr`](https://github.com/YuzukiHD/zephyr)，应用与扩展组件在 [`YuzukiHD/zephyr-components`](https://github.com/YuzukiHD/zephyr-components)。开始前先完成[配置开发环境](zephyr-setup-env.md)。

:::caution
`west` 工作区**不能嵌套**。如果上级目录已有 `.west/`，换一个独立的目录初始化，不要删除已有工作区的 `.west/`。
:::

## 1. 初始化工作区（二选一，或并存）

### 方案 A：初始化 4.2.2 工作区（既有示例默认基线）

```sh
. ~/f101-zephyr/env.sh
west init -m https://github.com/YuzukiHD/zephyr --mr zephyr-v4.2.2-f101 ~/f101-zephyr
cd ~/f101-zephyr
west update --narrow fatfs lvgl mbedtls cherryusb opencore
git clone --branch main https://github.com/YuzukiHD/zephyr-components.git
west packages pip --install
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-get-source/init.cast" data-speed="6"></div>

### 方案 B：初始化独立的 4.5.0 工作区

使用 Python 3.12+ 的独立目录 `~/f101-zephyr-4.5`（确保两个仓库都切到 `zephyr-v4.5.0-f101`，并多拉 `tf-psa-crypto` 两个模块）：

```sh
. ~/f101-zephyr-4.5/env.sh
west init -m https://github.com/YuzukiHD/zephyr --mr zephyr-v4.5.0-f101 ~/f101-zephyr-4.5
cd ~/f101-zephyr-4.5
west update --narrow fatfs lvgl mbedtls tf-psa-crypto tf-psa-crypto-drivers cherryusb opencore
git clone --branch zephyr-v4.5.0-f101 https://github.com/YuzukiHD/zephyr-components.git
west packages pip --install
```

`west update --narrow` 只拉 F101 实际用到的第三方模块，不必下载几十个无关厂商的 HAL；网络中断直接重跑同一条命令即可续传。两个版本的具体 API 差异和同工作区切换方法见 [Zephyr 4.2.2 与 4.5.0](zephyr-4-5.md)。

## 2. 源码目录速览

| 路径 | 放什么 |
| --- | --- |
| `zephyr/soc/allwinner/sun252i_f101/` | SoC 启动、Cache、MMU 与中断支持 |
| `zephyr/dts/riscv/allwinner/sun252i_f101.dtsi` | F101 SoC 设备树 |
| `zephyr/dts/bindings/` | 外设 binding（4.5 的 F101 GPIO compatible 为 `allwinner,sun252i-f101-gpio`） |
| `zephyr/boards/yuzukihd/yuzukineko/` | YuzukiNeko 板级配置（控制台 UART1 `PB0`/`PB1`） |
| `zephyr/boards/yuzukihd/f101_evb/` | F101 EVB 评估板配置（控制台 UART3 `PE8`/`PE9`） |
| `modules/` | `west` 管理的第三方库（LVGL、FatFs、Mbed TLS 等） |
| `zephyr-components/` | 独立仓库：所有应用、无线/USB/多媒体组件与 API 示例，详见[组件与协议栈总览](components/index.md) |

## 3. 编译 hello_world 验证环境

拉完代码后立刻编一次最小示例确认环境全通（4.5.0 切到 `~/f101-zephyr-4.5` 并用 `-d build/zephyr-4.5.0/hello`）：

```sh
. ~/f101-zephyr/env.sh
cd ~/f101-zephyr
west list
west build -b yuzukineko -d build/hello zephyr/samples/hello_world
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-get-source/build.cast"></div>

构建通过后会生成 `build/hello/zephyr/zephyr.bin` 和 `zephyr.elf`。如何下载到板子运行见下一页[编译与运行](zephyr-build-run.md)。

## 4. 日常更新与常见报错

在对应工作区保存本地修改后，同步更新两个仓库及依赖（4.5.0 在 `west update` 末尾补上 `tf-psa-crypto tf-psa-crypto-drivers`）：

```sh
. ./env.sh
git -C zephyr pull --ff-only
git -C zephyr-components pull --ff-only
west update --narrow fatfs lvgl mbedtls cherryusb opencore
west packages pip --install
```

| 报错或现象 | 处理方法 |
| --- | --- |
| Git connection reset / RPC failure | 检查网络或代理后重跑 `west update` |
| `west` 不认识 `build` 子命令 | 确认当前目录在工作区内，且已 `source` 对应 `env.sh` |
| 找不到 `riscv64-unknown-elf-gcc` | 重新 `. ./env.sh`，检查 `echo "$CROSS_COMPILE"` |
| 缺 Python 模块（如 `elftools`） | 在激活的虚拟环境里重跑 `west packages pip --install` |
| 4.5.0 编译报 CMake/Python 版本过低 | 确认使用的是 Python 3.12+ 虚拟环境和 CMake 3.28+ |
