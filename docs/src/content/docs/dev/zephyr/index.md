---
title: "Zephyr development"
---

:::note[Parallel versions]
F101 Zephyr lives in [`YuzukiHD/zephyr`](https://github.com/YuzukiHD/zephyr), with applications and modules in [`YuzukiHD/zephyr-components`](https://github.com/YuzukiHD/zephyr-components). **4.2.2** (`zephyr-v4.2.2-f101`) and **4.5.0** (`zephyr-v4.5.0-f101`) run in parallel: existing examples default to 4.2.2; see [Zephyr 4.2.2 and 4.5.0](zephyr-4-5.md) for version differences.
:::

## Structure and reading paths

```mermaid
flowchart LR
    START["1. Setup & build<br/>Env · Source · RAM/XIP · UF2"] --> APPS["2. Applications (17)<br/>NekoBox · Casting · Emulators · UI/AI"]
    START --> DRV["3. Drivers (12)<br/>Buses · Display/G2D/VDEC · Audio · SD/USB"]
    START --> COMP["4. Components (8)<br/>CherryUSB · Wi-Fi/BT · FAT · MP4/AAC"]
    START --> RVV["5. RISC-V Vector (RVV)<br/>RVV guide · FFT benchmark"]
```

- **First time setting up and booting `hello_world`**: follow [1. Build environment](zephyr-setup-env.md) → [2. Get source](zephyr-get-source.md) → [3. Build & run](zephyr-build-run.md).
- **Need standalone NOR boot or `.uf2` drag-and-drop**: read [4. Standalone NOR & UF2](zephyr-uf2.md).
- **Want to run bundled apps (media launcher, casting, emulators, MicroPython)**: start at [Applications overview](apps/index.md) (lists RAM/XIP mode and hardware requirements for all 17 apps).
- **Writing your own drivers or app code**: start at [Drivers overview](drivers/index.md) and [Components overview](components/index.md).
- **Using XuanTie C907 vector extensions**: see [RVV guide](zephyr-riscv-vector.md) and [RVV FFT example](zephyr-rvv-fft.md).

## Platform summary

| Item | Details |
| --- | --- |
| SoC | `sun252i_f101` (XuanTie C907 `rv32imafdcv`, RVV + optional M-mode Sv32 MMU, 16 MiB default DTS RAM) |
| Boards | `yuzukineko` (console UART1 `PB00`/`PB01`), `f101_evb` (console UART3 `PE08`/`PE09`) |
| Toolchain & build | XuanTie 900 elf-newlib GCC (`cross-compile`, no Zephyr SDK) + `west build` |
| Peripheral coverage | Clocks/DMA/WDT/hwinfo, GPIO/UART/I2C/SPI/PWM, SPIF NOR (XIP), Display (RGB/DSI/LVDS)/G2D/VDEC, Audio, CherryUSB, SDHC/FAT, GT967 touch, AIC8800 Wi-Fi/BT |

:::tip
Read [FEL download mode and tools](../../boot/fel.md) and [SPI NOR layout and backup](../../boot/flash-layout.md) before touching flash. Still comparing stacks? See [Choosing a system](../index.md).
:::
