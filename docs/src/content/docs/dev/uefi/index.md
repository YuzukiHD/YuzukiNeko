---
title: "UEFI (EDK II) development"
---

The F101 EDK II (UEFI) build repository lives at [`YuzukiHD/edk2-build`](https://github.com/YuzukiHD/edk2-build). It produces a 64-bit RAM firmware loaded over FEL: SyterKit switches the C907 from RV32 to RV64, OpenSBI runs in M-mode, and EDK II boots in S-mode to bring up the UiApp boot menu and UEFI Shell on both display and serial.

:::caution
**The repository currently targets F101 EVB only** (UART3 `PE08`/`PE09` console, 1024×600 RGB panel, 16 MiB PSRAM, and `xfel ddr f101-s3` in `run.sh`). Running it on YuzukiNeko (UART1 `PB0`/`PB1`, 1024×768 MIPI DSI, and 32 MiB on F101S4) requires adding a board variant in the devicetree and display driver.
:::

## Port summary

| Item | Configuration |
| --- | --- |
| CPU & privilege | XuanTie C907, RV64 `rv64imafdc` single core; OpenSBI in M-mode, EDK II in S-mode |
| Memory | 16 MiB PSRAM from `0x40000000`, firmware low and DTB/OpenSBI high |
| Console | UART3 (`PE08` TX / `PE09` RX), 115200 8N1 via SBI debug console |
| Firmware image | `edk2.fd` (3 MiB FD, ~0.7 MiB payload: SEC + LZMA-compressed DXE volume) |
| Accompanying artifacts | `dtb_sbi.bin` (256 KiB DTB + OpenSBI `fw_jump`), `loader.bin` (RV64-switching SyterKit loader), `run.sh` |
| Display & input | 1024×600 RGB666 GOP output (`EFI_GRAPHICS_OUTPUT_PROTOCOL`); serial input only, no USB keyboard |
| Menu & variables | UiApp boot menu and UEFI Shell built in; emulated in-memory variables (lost on reset) |

## Boot flow

```mermaid
flowchart TD
    BROM["Boot ROM (FEL)"] --> LOADER["loader.bin: SyterKit, RV32, SRAM 0x20000"]
    LOADER --> RESET["Watchdog reset into RV64"]
    RESET --> SBI["OpenSBI, M-mode, 0x40f80000"]
    SBI --> SEC["EDK II SEC, S-mode, 0x40000000"]
    SEC --> DXE["DXE core and drivers"]
    DXE --> BDS["Boot Device Selection"]
    BDS --> MENU["UiApp boot menu or UEFI Shell"]
```

Because C907 latches RV32/RV64 mode only on reset, the RV32 `loader.bin` in SRAM writes the RV64 reset vector and triggers a watchdog reset into OpenSBI, which then hands the DTB pointer in `a1` to EDK II at `0x40000000`. Everything runs from RAM via `run.sh` and **does not touch SPI NOR**.

## Reading order

| Page | Covers |
| --- | --- |
| [Building and running](build-run.md) | Building `out/f101-edk2/` and booting over FEL |
| [Boot chain](boot-chain.md) | Step-by-step handoff from `xfel` to S-mode EDK II |
| [Platform firmware](platform.md) | SEC, DXE, variable storage, console, SMBIOS, and boot manager |
| [Graphics output](display.md) | GOP driver and display pipeline |
| [Debugging](debug.md) | Log levels, build flags, and the minimal SBI hello payload |
| [Status and known limits](limits.md) | Verified features and missing pieces (USB input, SD, persistent vars, networking) |

For FEL setup see [FEL download mode and tools](../../boot/fel.md), for RAM boot rules see [PSRAM initialization and RAM boot](../../boot/psram-init.md), and to compare all stacks see [Choosing a system](../index.md).
