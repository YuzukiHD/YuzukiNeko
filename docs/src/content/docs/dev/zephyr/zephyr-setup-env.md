---
title: "Setting up the build environment"
---

This step installs host packages, a Python virtual environment, `west`, the XuanTie cross-compiler, and `env.sh` on a Linux host, covering both parallel versions (**4.2.2** and **4.5.0**).

:::caution
Commands below target **Ubuntu 24.04 (x86_64)**. Adjust package names for other distros; on Windows, use WSL2.
:::

## 1. Workspace layout

Keep 4.2.2 and 4.5.0 in sibling workspaces so Python dependencies and build caches never collide. Each workspace looks like this:

```text
~/f101-zephyr/           # use ~/f101-zephyr-4.5/ for 4.5.0
├── .venv/               # Python virtual environment (this page)
├── toolchains/          # XuanTie toolchain (shared by both versions)
├── env.sh               # environment script sourced per shell (this page)
├── .west/               # west workspace marker (next page)
├── zephyr/              # YuzukiHD/zephyr kernel tree (next page)
├── zephyr-components/   # apps and extra modules repo (next page)
└── modules/             # manifest-managed third-party modules (next page)
```

Create the base directory:

```sh
mkdir -p ~/f101-zephyr/toolchains && cd ~/f101-zephyr
```

## 2. Host dependencies

```sh
sudo apt update
sudo apt install --no-install-recommends git cmake ninja-build gperf \
  ccache dfu-util device-tree-compiler wget python3-dev python3-venv python3-tk \
  xz-utils file make gcc gcc-multilib g++-multilib libsdl2-dev libmagic1
```

Check minimum tool versions for the Zephyr branch you plan to use:

| Tool | 4.2.2 minimum | 4.5.0 minimum | Check command |
| --- | --- | --- | --- |
| CMake | 3.20.5 | 3.28 | `cmake --version` |
| Python | 3.10 | 3.12 | `python3 --version` |
| dtc | 1.4.6 | 1.4.6 | `dtc --version` |

:::tip
`gcc-multilib` and `g++-multilib` are only for host native simulation—building for F101 does not need them. Drop both packages on ARM64 hosts.
:::

## 3. Python virtual environment and west

For a 4.2.2 workspace (Python 3.10+):

```sh
python3 -m venv ~/f101-zephyr/.venv
. ~/f101-zephyr/.venv/bin/activate
pip install --upgrade pip
pip install west
west --version
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-setup-env/venv.cast"></div>

If you also want a **4.5.0** workspace, create a separate Python 3.12+ virtual environment:

```sh
mkdir -p ~/f101-zephyr-4.5
python3 -m venv ~/f101-zephyr-4.5/.venv
. ~/f101-zephyr-4.5/.venv/bin/activate
pip install --upgrade pip
pip install west
```

Zephyr's remaining Python packages (`pyelftools`, `PyYAML`, etc.) are installed via `west packages pip --install` on the next page after cloning the source.

## 4. XuanTie cross-compiler

The F101 port uses the **XuanTie 900 elf-newlib** toolchain via `ZEPHYR_TOOLCHAIN_VARIANT=cross-compile`—no Zephyr SDK required:

| Item | Value |
| --- | --- |
| Archive | `Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0-20250627.tar.gz` |
| Prefix | `riscv64-unknown-elf-` |
| Source | T-Head OCC |

```sh
cd ~/f101-zephyr/toolchains
wget -c https://occ-oss-prod.oss-cn-hangzhou.aliyuncs.com/resource//1751370399722/Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0-20250627.tar.gz
tar -xzf Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0-20250627.tar.gz
ls
```

Verify the compiler binary:

```sh
~/f101-zephyr/toolchains/Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0/bin/riscv64-unknown-elf-gcc --version
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-setup-env/toolchain.cast"></div>

:::tip
This is the same toolchain used to build SyterKit in [Manual build (RV32)](../linux/linux-manual.md). Both 4.2.2 and 4.5.0 workspaces can share this single installation via `CROSS_COMPILE` in `env.sh`.
:::

## 5. Create env.sh and verify

Put the environment setup in `env.sh` so every new shell only needs one `source`:

```sh
cat > ~/f101-zephyr/env.sh <<'EOF'
# Usage: . ~/f101-zephyr/env.sh
_F101_WS="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" && pwd)"

. "$_F101_WS/.venv/bin/activate"

export ZEPHYR_TOOLCHAIN_VARIANT=cross-compile
export CROSS_COMPILE="$HOME/f101-zephyr/toolchains/Xuantie-900-gcc-elf-newlib-x86_64-V3.2.0/bin/riscv64-unknown-elf-"
export PATH="$(dirname "$CROSS_COMPILE"):$PATH"

# Export ZEPHYR_BASE once zephyr/ exists
[ -d "$_F101_WS/zephyr" ] && export ZEPHYR_BASE="$_F101_WS/zephyr"

unset _F101_WS
EOF
```

(Copy the same file to `~/f101-zephyr-4.5/env.sh` for 4.5.0—it automatically activates its local `.venv` while sharing the XuanTie toolchain.)

| Variable | Role |
| --- | --- |
| `ZEPHYR_TOOLCHAIN_VARIANT=cross-compile` | Tells Zephyr to use an external toolchain |
| `CROSS_COMPILE` | Full path + prefix (keep the trailing `-`) |
| `PATH` | Puts `riscv64-unknown-elf-gcc` on your path |
| `ZEPHYR_BASE` | Kernel tree path (activated after cloning on the next page) |

Open a fresh shell and verify:

```sh
. ~/f101-zephyr/env.sh
which west riscv64-unknown-elf-gcc
west --version && cmake --version && dtc --version
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-setup-env/check.cast"></div>

## 6. Install xfel

Flashing and RAM-loading over USB require `xfel` (**v1.4.0 or newer**). See [FEL download mode and tools](../../boot/fel.md) for install steps and Linux udev rules.
