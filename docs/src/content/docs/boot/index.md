---
title: "Boot and flashing overview"
---

All seven software ecosystems on YuzukiNeko share the same low-level download and boot chain. This section progresses through five layers—from download transport and flash layout to RAM boot, multi-OS bootloaders, and automated testing:

```mermaid
flowchart LR
    BROM["Boot ROM"] --> FEL["1. FEL mode<br/>xfel / rfel · drivers"]
    BROM --> NOR["2. SPI NOR flash<br/>16 MiB layouts & backup"]
    FEL --> RAM["3. PSRAM init<br/>S3 / S4 helpers · RAM boot"]
    NOR --> BOOT["4. Multi-OS boot<br/>SyterKit · XIP · UF2"]
    RAM --> BOOT
    RAM --> AGENT["5. Agent RAM testing<br/>NOR-safe automated loop"]
```

## 1. Download transport and flash storage

| Page | Covers |
| --- | --- |
| [FEL download mode and tools](fel.md) | Entering FEL, installing `xfel` / `rfel`, Windows Zadig and Linux udev, commands, and troubleshooting |
| [SPI NOR layout and backup](flash-layout.md) | Full 16 MiB backup/restore, SHA-256 checks, and incompatible partition layouts across Asterinas, Linux, Zephyr XIP, UF2, and Arduino |

## 2. Bootloaders and RAM boot

| Page | Covers |
| --- | --- |
| [PSRAM initialization and RAM boot](psram-init.md) | S3 (16 MiB) vs. S4 (32 MiB) parameter tables, building eFEX helpers, and patching with `efex-param.py` |
| [Bootloader configuration and systems](bootloader.md) | Choosing and running `init_psram_efex`, `usb-boot`, `spinor-boot`, `xip-boot`, and `flash-boot`, plus restoring auto-FEL |

For SyterKit internal source layout and memory map details, see [SyterKit](../dev/linux/components/syterkit.md) under Linux components.

## 3. Automated testing workflow

- [Agent-assisted RAM testing](agent-ram-test.md): RAM-only, NOR-safe verification workflow and Claude Code skill (`f101-ram-boot-test`) for coding agents.
