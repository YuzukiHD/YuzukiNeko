---
title: "配置开发环境"
---

这一步在 Linux 主机上备齐编译 F101 Zephyr 所需的系统包、Python 虚拟环境、`west`、玄铁交叉工具链和 `env.sh`，同时支持 **4.2.2** 与 **4.5.0** 两个并行版本。

:::caution
以下命令基于 **Ubuntu 24.04（x86_64）**。其他发行版替换为对应包名，Windows 建议在 WSL2 里操作。
:::

## 1. 规划工作区目录

4.2.2 和 4.5.0 建议放在两个并列工作区（互不污染依赖与构建缓存），单个工作区最终结构如下：

```text
~/f101-zephyr/           # 4.5.0 可用独立目录 ~/f101-zephyr-4.5/
├── .venv/               # Python 虚拟环境（本页创建）
├── toolchains/          # 玄铁工具链（两版可共用同一份）
├── env.sh               # 每次开终端 source 的环境脚本（本页创建）
├── .west/               # west 工作区标记（下一页创建）
├── zephyr/              # YuzukiHD/zephyr 内核源码（下一页创建）
├── zephyr-components/   # 应用与扩展组件仓库（下一页创建）
└── modules/             # west 管理的第三方依赖（下一页创建）
```

先建目录：

```sh
mkdir -p ~/f101-zephyr/toolchains && cd ~/f101-zephyr
```

## 2. 安装系统依赖

```sh
sudo apt update
sudo apt install --no-install-recommends git cmake ninja-build gperf \
  ccache dfu-util device-tree-compiler wget python3-dev python3-venv python3-tk \
  xz-utils file make gcc gcc-multilib g++-multilib libsdl2-dev libmagic1
```

按你要用的 Zephyr 版本核对最低工具要求：

| 工具 | 4.2.2 最低要求 | 4.5.0 最低要求 | 检查命令 |
| --- | --- | --- | --- |
| CMake | 3.20.5 | 3.28 | `cmake --version` |
| Python | 3.10 | 3.12 | `python3 --version` |
| dtc | 1.4.6 | 1.4.6 | `dtc --version` |

:::tip
`gcc-multilib` / `g++-multilib` 仅用于主机 native 仿真，编译 F101 不依赖它们；ARM64 主机直接从命令里删掉这两个包即可。
:::

## 3. 创建 Python 虚拟环境并安装 west

4.2.2 工作区（Python 3.10+）：

```sh
python3 -m venv ~/f101-zephyr/.venv
. ~/f101-zephyr/.venv/bin/activate
pip install --upgrade pip
pip install west
west --version
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-setup-env/venv.cast"></div>

如果还要同时用 **4.5.0**，再单独建一个 Python 3.12+ 的工作区虚拟环境：

```sh
mkdir -p ~/f101-zephyr-4.5
python3 -m venv ~/f101-zephyr-4.5/.venv
. ~/f101-zephyr-4.5/.venv/bin/activate
pip install --upgrade pip
pip install west
```

Zephyr 的其余 Python 依赖（`pyelftools`、`PyYAML` 等）在下一页拉完代码后通过 `west packages pip --install` 一次装完。

## 4. 安装玄铁交叉工具链

F101 的 Zephyr 移植用平头哥 **XuanTie 900 elf-newlib** 工具链（通过 `ZEPHYR_TOOLCHAIN_VARIANT=cross-compile` 接入），不需要装 Zephyr SDK：

| 项目 | 值 |
| --- | --- |
| 包名 | `Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0-20250627.tar.gz` |
| 编译器前缀 | `riscv64-unknown-elf-` |
| 来源 | 平头哥 OCC |

```sh
cd ~/f101-zephyr/toolchains
wget -c https://occ-oss-prod.oss-cn-hangzhou.aliyuncs.com/resource//1751370399722/Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0-20250627.tar.gz
tar -xzf Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0-20250627.tar.gz
ls
```

验证解压后的编译器：

```sh
~/f101-zephyr/toolchains/Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0/bin/riscv64-unknown-elf-gcc --version
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-setup-env/toolchain.cast"></div>

:::tip
这个工具链与 [手动构建 Linux 镜像](../linux/linux-manual.md) 里编 SyterKit 用的是同一个包，4.2.2 和 4.5.0 工作区也可以直接共用这一份，把 `env.sh` 里的 `CROSS_COMPILE` 指过去就行。
:::

## 5. 创建 env.sh 并验证环境

把虚拟环境和工具链变量写进 `env.sh`，以后新开终端只需 `source` 一次：

```sh
cat > ~/f101-zephyr/env.sh <<'EOF'
# 用法：. ~/f101-zephyr/env.sh
_F101_WS="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" && pwd)"

. "$_F101_WS/.venv/bin/activate"

export ZEPHYR_TOOLCHAIN_VARIANT=cross-compile
export CROSS_COMPILE="$HOME/f101-zephyr/toolchains/Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0/bin/riscv64-unknown-elf-"
export PATH="$(dirname "$CROSS_COMPILE"):$PATH"

# 拉完源码后再导出 ZEPHYR_BASE
[ -d "$_F101_WS/zephyr" ] && export ZEPHYR_BASE="$_F101_WS/zephyr"

unset _F101_WS
EOF
```

（给 4.5.0 工作区也复制一份 `cp ~/f101-zephyr/env.sh ~/f101-zephyr-4.5/env.sh`，脚本会自动激活同目录下的 `.venv` 并复用同一套玄铁工具链。）

| 环境变量 | 作用 |
| --- | --- |
| `ZEPHYR_TOOLCHAIN_VARIANT=cross-compile` | 指定使用外部交叉工具链 |
| `CROSS_COMPILE` | 工具链完整路径加前缀（注意末尾的 `-`） |
| `PATH` | 让 `riscv64-unknown-elf-gcc` 等工具可直接调用 |
| `ZEPHYR_BASE` | Zephyr 内核目录（下一页拉完源码后自动生效） |

新开终端加载并逐项验证：

```sh
. ~/f101-zephyr/env.sh
which west riscv64-unknown-elf-gcc
west --version && cmake --version && dtc --version
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-setup-env/check.cast"></div>

## 6. 安装 xfel 下载工具

下载固件到板子依赖 `xfel`（需 **v1.4.0 及以上**）。安装步骤与 Linux udev 规则见 [FEL 下载模式与工具](../../boot/fel.md)。
