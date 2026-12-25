---
title: "Zephyr 4.2.2 and 4.5.0"
---

F101 Zephyr support runs **4.2.2** and **4.5.0** in parallel: existing demos, driver examples, and board captures default to 4.2.2, while 4.5.0 is a separate port based on upstream `v4.5.0`. Always pair matching branches of `zephyr` and `zephyr-components`.

## 1. Version comparison

| Item | 4.2.2 | 4.5.0 |
| --- | --- | --- |
| `YuzukiHD/zephyr` branch | `zephyr-v4.2.2-f101` | `zephyr-v4.5.0-f101` |
| `YuzukiHD/zephyr-components` branch | `main` | `zephyr-v4.5.0-f101` |
| Reference commits | `839812c7e2b` / `ed8886e` | `88344a2dcbf` / `d1e6062` |
| Python minimum | 3.10 | 3.12 |
| CMake minimum | 3.20.5 | 3.28 |
| LVGL | 9.3 | 9.6 |
| Cryptography | Mbed TLS 3 | Mbed TLS 4.1.1 + TF-PSA-Crypto |
| Suggested build dir | `build/<app>` | `build/zephyr-4.5.0/<app>` |

Sibling workspaces are recommended to keep dependencies isolated (full setup in [Getting the Zephyr source](zephyr-get-source.md)). Pin assignments and the default 16 MiB DTS RAM region are identical across both versions.

## 2. Key changes in 4.5.0

Watch these breaking changes when migrating from 4.2.2 or writing new 4.5.0 apps:

| Area | Changes |
| --- | --- |
| CPU & devicetree | CPU uses `riscv,isa-base` / `riscv,isa-extensions`; cache uses `RISCV_ISA_EXT_XTHEAD_CMO`; F101 GPIO uses `allwinner,sun252i-f101-gpio` (separate from upstream `allwinner,sunxi-gpio`) |
| Driver APIs | [Audio](drivers/audio.md), [SDHC](drivers/sdhc.md), and [vdec](drivers/vdec.md) use `DEVICE_API`; `uart_irq_update()` returns `void` (call it, then check `uart_irq_is_pending()`); SDHC 4-bit flag moved to `props.bus_4_bit_support` (see [UART](drivers/uart.md) / [SDHC](drivers/sdhc.md)) |
| Display & LVGL | Display pipeline root inherits display-controller class (see [Display](drivers/display.md)); [LVGL](apps/lvgl.md) 9.6 updates image cache, text metrics, and blend hooks—do not copy 9.3 internal hooks verbatim |
| Crypto & wireless | [Android mirroring](apps/android-mirror.md), [iOS mirroring](apps/ios-mirror.md), and [Bilibili](apps/bilibili.md) move to PSA Crypto / Mbed TLS 4 and drop `mirror_mbedtls.h`; [AIC8800](components/aic8800-wifi.md) WPA3 SAE uses TF-PSA-Crypto and drops secp192r1 |
| RVV & MMU | `SUN252I_F101_RVV` enables vector state before C startup and saves all vector registers (see [RVV](zephyr-riscv-vector.md)); M-mode Sv32 backing store moved to `subsys/mem_mgmt/demand_paging/backing_store` |
| Decode test data | `vdec` sample headers use `jpeg_cases.h`, `png_cases.h`, `h264_cases.h`; H.264 supports 3-byte and 4-byte Annex B start codes |

## 3. Switching branches in a single workspace

If you share one workspace instead of keeping sibling directories, **never reuse a `build/` directory or Python venv across versions**.

Switch to **4.5.0** (with a Python 3.12+ `.venv-zephyr-4.5.0`):

```sh
git -C zephyr switch zephyr-v4.5.0-f101
git -C zephyr-components switch zephyr-v4.5.0-f101
. ./env.sh
. .venv-zephyr-4.5.0/bin/activate
export PATH="$PWD/tools-local/usr/bin:$(dirname "$CROSS_COMPILE"):$PATH"
west update --narrow fatfs lvgl mbedtls tf-psa-crypto tf-psa-crypto-drivers cherryusb opencore
west packages pip --install
```

Switch back to **4.2.2**:

```sh
git -C zephyr switch zephyr-v4.2.2-f101
git -C zephyr-components switch main
. ./env.sh
west update --narrow fatfs lvgl mbedtls cherryusb opencore
west packages pip --install
```

## 4. Building API examples on 4.5.0

All standalone driver and component API examples build under 4.5.0 with the same pattern (boot via [Building and running](zephyr-build-run.md)):

| Module | Build command / target |
| --- | --- |
| [GPIO](drivers/gpio.md) / [UART](drivers/uart.md) / [I2C](drivers/i2c.md) / [SPI](drivers/spi.md) | `west build -b yuzukineko -d build/zephyr-4.5.0/<name>_api zephyr-components/examples/<name>_api` |
| [PWM](drivers/pwm.md) / [PWM-BL](drivers/pwm-bl.md) / [SDHC](drivers/sdhc.md) / [USB](drivers/usb.md) | `pwm_api`, `pwm_bl_api`, `sdhc_api`, `usb_api` |
| [Display](drivers/display.md) / [G2D](drivers/g2d.md) / [Audio](drivers/audio.md) / [vdec](drivers/vdec.md) | `display_api`, `g2d_api`, `audio_api`, `vdec_api` |
| [CherryUSB](components/cherryusb.md) / [SD](components/sd.md) / [AAC](components/aac.md) / [MP4](components/mp4.md) | `cherryusb_api`, `sd_api`, `aac_api`, `mp4_api` |
| [AIC8800 Wi-Fi](components/aic8800-wifi.md) / [AIC8800 Bluetooth](components/aic8800-bt.md) | `aic8800_wifi_api`, `aic8800_bt_api` |

Host-side unit tests (run directly on Linux to verify protocol stacks and parsers):

```sh
sh zephyr-components/dlna/tests/host/run.sh
sh zephyr-components/nekobox/tests/streaming/run.sh
sh zephyr-components/miracast/tests/host/run.sh
sh zephyr-components/aic8800/tests/p2p/run.sh
sh zephyr-components/nekobox/tests/miracast/run.sh
sh zephyr-components/android-screen-mirror/tests/host/run.sh
```
