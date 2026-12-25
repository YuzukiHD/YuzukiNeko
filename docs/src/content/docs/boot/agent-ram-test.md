---
title: "Agent-assisted RAM testing"
---

A coding agent can run a full edit-build-test loop on real hardware—compiling firmware, loading it into PSRAM over FEL, and reading serial logs—without a hardware programmer and without touching NOR flash. Zephyr, RT-Thread, and ESP-IDF RAM images all share this path; only the build command and console UART differ.

In the reference workspace, this workflow is packaged as the Claude Code skill `f101-ram-boot-test` (`.claude/skills/f101-ram-boot-test/SKILL.md`, also callable via `/f101-ram-boot-test`). The rules are spelled out below so any agent or human can follow them without the file.

:::danger
**Hard rule: write test images to PSRAM only—never touch SPI NOR.** An agent must never run `xfel spinor write`, `xfel spinor erase`, `idf.py flash`, bootloader installs, or XIP writes. Whenever a test needs persistent flash storage, stop and ask the user.
:::

## Boundaries and scope

| Rule | Policy |
| --- | --- |
| Load address | Must be `0x40000000`; reject XIP images (`0x0e000000`) |
| PSRAM helper | Match board S3 or S4 parameter table; do not use `xfel ddr` |
| SPI NOR | No writes, erases, or bootloader installs |
| Stop conditions | XIP, UF2, Linux, Asterinas, unknown board revision, missing helper |
| Reporting | Include image hash, serial logs, and an explicit statement that NOR was untouched |

Keeping tests in RAM protects whatever Linux, Asterinas, or bootloader setup already lives on flash, resets cleanly on power cycle, and works regardless of whether NOR is blank or occupied. XIP apps (NekoBox, Bilibili, Miracast mapped at `0x0e000000`) as well as UF2, Linux, and Asterinas live in NOR and are outside this workflow.

## Execution steps

### Workflow

```mermaid
flowchart TD
    BUILD["Build image"] --> CHECK["Check ELF entry and LOAD address"]
    CHECK --> FEL["Enter FEL and verify chip"]
    FEL --> PSRAM["Write and run PSRAM helper"]
    PSRAM --> LOAD["Write image to 0x40000000"]
    LOAD --> VERIFY["Read back and compare SHA-256"]
    VERIFY --> EXEC["Execute 0x40000000"]
    EXEC --> LOG["Read UART console"]
```

Running `xfel exec 0x40000000` exits FEL mode, so the next test run needs a fresh power-on into FEL and another helper run.

### 1. Build and inspect the ELF

Build as usual (Zephyr `hello_world` example):

```sh
. ./env.sh
west build -b yuzukineko -d build/hello zephyr/samples/hello_world
```

For RT-Thread and ESP-IDF build and `objcopy` steps, see [RT-Thread building and RAM boot](../dev/rt-thread/build-run.md) and [ESP-IDF building, loading and running](../dev/esp-idf/build-run.md).

Check the entry point and program headers with `readelf` (use `riscv32-esp-elf-readelf` for ESP-IDF):

```sh
riscv64-unknown-elf-readelf -h build/hello/zephyr/zephyr.elf
riscv64-unknown-elf-readelf -l build/hello/zephyr/zephyr.elf
```

Both the entry point and the first `LOAD` segment must be `0x40000000`. If the entry is `0x0e000000` or the overlay sets `zephyr,flash = &xip_flash`, it is an XIP build (such as NekoBox, Bilibili, or Miracast)—stop here.

Confirm the `.bin` fits inside the board's PSRAM (under 16 MiB for F101S3, under 32 MiB for F101S4) so it does not truncate or wrap:

```sh
wc -c < build/hello/zephyr/zephyr.bin
```

### 2. Pick the matching PSRAM helper

| Board | PSRAM | Reference helper path |
| --- | --- | --- |
| V1.3 / V1.4 (F101S3) | 16 MiB APS128M | `out/syterkit-efex-s3/init_psram_efex.bin` |
| V1.5 / V1.6 (F101S4) | 32 MiB W958 | `out/syterkit-efex-s4/init_psram_efex.bin` |

S3 and S4 use completely different `dram_para` tables; the wrong helper either fails init or reports only 16 MiB, and `xfel ddr f101-s3` only covers S3. Ask the user if the board revision is unknown. Building helpers and patching with `efex-param.py` are in [PSRAM initialization and RAM boot](psram-init.md).

For ESP-IDF, also match `CONFIG_ESP_F101_PSRAM_MB` (16 or 32) to the hardware, since it sets the linker RAM size and heap ceiling.

### 3. Enter FEL and initialize PSRAM

Hold `FEL` while plugging in USB (or resetting), then verify the chip ID and scratchpad:

```sh
xfel version
```

Expected line:

```text
AWUSBFEX ID=0x00193700(F101) dflag=0x44 dlength=0x08 scratchpad=0x00020000
```

If an existing flash image boots automatically, hold `FEL` at power-on—**never erase the NOR boot sector just to get into FEL**. If the device does not enumerate, check cables, WinUSB, or udev in [FEL download mode and tools](fel.md).

Load and run the matching helper (swap in the s4 helper for F101S4):

```sh
xfel write 0x20000 out/syterkit-efex-s3/init_psram_efex.bin
xfel exec 0x20000
```

On the console (`yuzukineko` defaults to UART1 `PB00`/`PB01`, 115200 8N1; `f101_evb` uses UART3 `PE08`/`PE09`), the helper prints:

```text
LPSRAM Type = APS128M
LPSRAM SIZE = 16 MB
LPSRAM simple test OK.
```

Run `xfel version` again to verify control returned to FEL, and make sure `LPSRAM SIZE` matches your board (a wrong size is a failure even if `simple test OK` appears).

### 4. Write to RAM, verify, and execute

RAM needs no erase, but always read back and check SHA-256 before executing:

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

The FEL USB device disappears once `exec` jumps to `0x40000000`—stop calling `xfel` commands and watch the serial console instead:

```sh
picocom -b 115200 /dev/ttyUSB0
```

Zephyr `hello_world` prints:

```text
Hello World! yuzukineko/sun252i_f101
```

If the console stays blank, check five things: right UART pins, TX/RX crossed, 115200 baud, `0x40000000` entry point, and whether the helper returned to FEL. Power-cycle back into FEL before retrying—running `exec` again without re-entering FEL will not work.

## Remote host and reporting

### When the board is on ThunderWorkbench

If the board is attached to a remote ThunderWorkbench host, do not run local `xfel` or `adb`. Call `get_devices` and `get_device_config` first, run `xfel` via `execute_host_command`, toggle power with `power_control`, and read logs with `get_serial_buffer`, `get_serial_log`, and `search_serial_log`. If the MCP service is unreachable, stop and report rather than taking another route.

### What to report

Include these seven items after every test run:

| Field | What to record |
| --- | --- |
| Board | F101S3 or F101S4, and how you know (revision silkscreen or user note) |
| Image | Path, byte size, SHA-256 |
| Addresses | ELF entry point and first `LOAD` address |
| Helper | Path and SHA-256 |
| Serial evidence | Helper `LPSRAM` lines plus key application boot output |
| Outcome | Pass or fail (include exact command and raw output on failure) |
| NOR status | Explicit statement that no NOR write or erase was executed |

## When to stop immediately

- ELF entry or first `LOAD` address is not `0x40000000`, or the build is XIP.
- Cannot confirm whether the board is S3 or S4.
- Matching PSRAM helper is missing and cannot be built from local SyterKit sources.
- Cannot enumerate FEL, or helper and image hashes match yet serial remains silent.
- The task asks for NOR, UF2, XIP, Linux, Asterinas, bootloader setup, or persistence across power cycles.

Stop and report the blocker instead of writing NOR just to make a test pass.

## Reusing the skill in other workspaces

Copy `f101-ram-boot-test/` into `.claude/skills/f101-ram-boot-test/` in your workspace root and Claude Code picks it up automatically (or grab the hosted copy: <a href="assets/agent/f101-ram-boot-test/SKILL.md" download>Download SKILL.md</a>). Without the skill file, follow this page directly.
