---
title: "Overview"
---

If you just got a YuzukiNeko and have not wired a serial console or flashed firmware before, follow these six pages in order: identify your board, wire it up, enter FEL download mode, back up the flash, and write and verify your first system image.

## What you need

- A YuzukiNeko core board, or a YuzukiCube-M base board with the core board soldered on
- A USB-C data cable (charge-only cables will not work)
- A Windows, Linux, or macOS computer
- The xfel (or rfel) flashing tool—covered step by step in [Install xfel and enter FEL](xfel.md)
- Optional: a 3.3 V USB-to-TTL serial adapter to watch boot logs

## Reading order

1. [Meet the boards](hardware.md): tell the core board and base board apart, find your hardware revision and connectors.
2. [Core board wiring](core-board.md): connect USB-C power/data, microSD, and serial console.
3. [Base board wiring](base-board.md): attach the display FPC, speaker, antenna, CAN, and serial port (skip if you only have the core board).
4. [Install xfel and enter FEL](xfel.md): set up the flashing tool and USB driver so your host detects the F101.
5. [First NOR flash walkthrough](nor-flash.md): back up, flash, read back to verify, reset, and restore.

```mermaid
flowchart LR
    A["Meet the boards"] --> B["Wire up"]
    B --> C["Install xfel"]
    C --> D["Enter FEL"]
    D --> E["Back up NOR"]
    E --> F["Flash image"]
    F --> G["Verify readback"]
    G --> H["Reset and boot"]
```

## When you are done

- Holding `FEL` while plugging in USB makes the board enumerate, and `xfel version` identifies F101.
- You have a full 16 MiB backup (`neko-backup.bin`, 16,777,216 bytes).
- You have written `yuzukineko-rustsbi-asterinas.img` (7,143,424 bytes) and verified the `0x6d0000`-byte readback SHA-256 against the official checksum.
- You know how to restore the backup if needed.

## If you get stuck

- Host does not see any USB device: check [Core board wiring](core-board.md), then [Install xfel and enter FEL](xfel.md).
- No serial output or garbled text: verify TX/RX crossover and GND in [Core board wiring](core-board.md).
- Display stays black on the base board: check [Base board wiring](base-board.md).
- Flash errors or board does not boot after reset: check [First NOR flash walkthrough](nor-flash.md) and the [FAQ](../faq.md).
