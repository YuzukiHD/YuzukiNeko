---
title: "Getting the Zephyr source"
---

F101 Zephyr sources span two repositories: the kernel, SoC, boards, and drivers live in [`YuzukiHD/zephyr`](https://github.com/YuzukiHD/zephyr), while applications and extra modules live in [`YuzukiHD/zephyr-components`](https://github.com/YuzukiHD/zephyr-components). Complete [Setting up the build environment](zephyr-setup-env.md) first.

:::caution
Do **not** nest `west` workspaces. If a parent directory already contains `.west/`, pick a separate folder instead of deleting the existing `.west/`.
:::

## 1. Initialize a workspace (pick one, or keep both)

### Option A: 4.2.2 workspace (default baseline for existing demos)

```sh
. ~/f101-zephyr/env.sh
west init -m https://github.com/YuzukiHD/zephyr --mr zephyr-v4.2.2-f101 ~/f101-zephyr
cd ~/f101-zephyr
west update --narrow fatfs lvgl mbedtls cherryusb opencore
git clone --branch main https://github.com/YuzukiHD/zephyr-components.git
west packages pip --install
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-get-source/init.cast" data-speed="6"></div>

### Option B: Separate 4.5.0 workspace

Use a separate Python 3.12+ folder (`~/f101-zephyr-4.5`), keep both repos on `zephyr-v4.5.0-f101`, and include the two `tf-psa-crypto` modules:

```sh
. ~/f101-zephyr-4.5/env.sh
west init -m https://github.com/YuzukiHD/zephyr --mr zephyr-v4.5.0-f101 ~/f101-zephyr-4.5
cd ~/f101-zephyr-4.5
west update --narrow fatfs lvgl mbedtls tf-psa-crypto tf-psa-crypto-drivers cherryusb opencore
git clone --branch zephyr-v4.5.0-f101 https://github.com/YuzukiHD/zephyr-components.git
west packages pip --install
```

`west update --narrow` fetches only the modules F101 actually needs instead of dozens of unrelated vendor HALs; rerun the same command if the network drops. For API differences and in-place branch switching, see [Zephyr 4.2.2 and 4.5.0](zephyr-4-5.md).

## 2. Source tree map

| Path | Contents |
| --- | --- |
| `zephyr/soc/allwinner/sun252i_f101/` | SoC startup, caches, MMU, and interrupt support |
| `zephyr/dts/riscv/allwinner/sun252i_f101.dtsi` | F101 SoC devicetree |
| `zephyr/dts/bindings/` | Peripheral bindings (4.5 uses `allwinner,sun252i-f101-gpio` for F101 GPIO) |
| `zephyr/boards/yuzukihd/yuzukineko/` | YuzukiNeko board config (console UART1 `PB0`/`PB1`) |
| `zephyr/boards/yuzukihd/f101_evb/` | F101 EVB config (console UART3 `PE8`/`PE9`) |
| `modules/` | Manifest-managed libraries (LVGL, FatFs, Mbed TLS, etc.) |
| `zephyr-components/` | Separate repo holding apps, wireless/USB/media modules, and API examples—see [Components overview](components/index.md) |

## 3. Build hello_world to verify

Verify the full toolchain by building the minimal sample right away (for 4.5.0, run in `~/f101-zephyr-4.5` with `-d build/zephyr-4.5.0/hello`):

```sh
. ~/f101-zephyr/env.sh
cd ~/f101-zephyr
west list
west build -b yuzukineko -d build/hello zephyr/samples/hello_world
```

<div class="asciinema-cast" data-src="assets/casts/zephyr/zephyr-get-source/build.cast"></div>

Outputs land at `build/hello/zephyr/zephyr.bin` and `zephyr.elf`. Continue to [Building and running](zephyr-build-run.md) to boot it on hardware.

## 4. Updating and common errors

Save local changes, then pull both repos and refresh modules (append `tf-psa-crypto tf-psa-crypto-drivers` on 4.5.0):

```sh
. ./env.sh
git -C zephyr pull --ff-only
git -C zephyr-components pull --ff-only
west update --narrow fatfs lvgl mbedtls cherryusb opencore
west packages pip --install
```

| Error or symptom | Fix |
| --- | --- |
| Git connection reset / RPC failure | Check network/proxy and rerun `west update` |
| `west` does not recognize `build` | Run inside the initialized workspace with `env.sh` sourced |
| `riscv64-unknown-elf-gcc` not found | Source `./env.sh` again and check `echo "$CROSS_COMPILE"` |
| Missing Python package (e.g. `elftools`) | Run `west packages pip --install` inside the active venv |
| CMake / Python too old on 4.5.0 | Switch to the Python 3.12+ venv and CMake 3.28+ |
