---
title: "Arduino development"
---

The YuzukiHD F101 Arduino core lives in [`YuzukiHD/Arduino`](https://github.com/YuzukiHD/Arduino) (platform version 0.1.1). You write standard `setup()` / `loop()` sketches in Arduino IDE or `arduino-cli`; `riscv-none-elf-gcc` links your sketch against a prebuilt Zephyr core and flashes the loader, core, and sketch to SPI NOR over FEL via `xfel`.

## Supported boards and specs

| Board | FQBN | Console | Notes |
| --- | --- | --- | --- |
| Allwinner F101 EVB | `yuzuki:f101:f101evb` | UART3, PE08/PE09 | 1024×600 RGB panel |
| YuzukiNeko | `yuzuki:f101:f101neko` | UART1, PB0/PB1 | 1024×768 MIPI DSI panel; supports S3 or S4 PSRAM |

| Item | Configuration |
| --- | --- |
| CPU | XuanTie C907, RV32 `rv32imafdc`, `ilp32d`, single core |
| Prebuilt core | Zephyr kernel, drivers, and all libraries (~0.9 MB), linked at `0x40000000` |
| Sketch window | Linked at `0x40e00000`, 2 MiB for code and data |
| Console | `Serial`: UART1 (PB0/PB1) on YuzukiNeko, UART3 (PE08/PE09) on EVB, 115200 8N1 |
| Flash layout | SPI NOR: loader `0x000000`, core `0x200000`, sketch `0x400000` |
| Upload method | "Upload Using Programmer" in FEL mode (no serial bootloader) |
| Toolchain & IDE | xPack RISC-V GCC 15.2.0 (`riscv-none-elf-`); Arduino IDE 2.x or `arduino-cli` |
| Peripherals | GPIO, UART, I²C, SPI, PWM, ADC, display, audio, SD, USB, video decode |

## Reading order

| Page | Covers |
| --- | --- |
| [Install and upload sketches](install.md) | Boards Manager, `arduino-cli`, FEL drivers, uploading, offline install |
| [Example sketches](examples.md) | All 27 bundled examples, hardware needed, and suggested order |
| [Arduino API and pins](api.md) | Digital/analog I/O, interrupts, serial routing, I²C, SPI, memory |
| [Peripheral libraries](libraries.md) | `Wire`, `SPI`, `Watchdog`, plus display, audio, storage/USB, and video sub-pages |
| [Prebuilt core and sketch ABI](core.md) | Memory map, boot/sketch headers, linking, and symbol exports (advanced) |
| [Building the core and release](core-build.md) | Rebuilding the core, packaging releases, and adding boards (advanced) |
| [Status and known limits](limits.md) | Tested examples, library status, API limits, and pin conflicts |

## Run your first sketch

1. Install the platform and select your board following [Install and upload sketches](install.md).
2. Open **File > Examples > YuzukiHD Boards > Blink**.
3. Hold `FEL` while powering on (or resetting) to enter download mode, then release.
4. Click **Sketch > Upload Using Programmer** (`Ctrl+Shift+U`).
5. Open the Serial Monitor at 115200 baud.

The example toggles `LED_BUILTIN` (`PA0`). Neither board has an onboard user LED—wire an external LED to `PA0` or switch the pin in code:

```cpp
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  Serial.println("F101 Arduino: Blink");
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  Serial.println("on");
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  Serial.println("off");
  delay(500);
}
```

Once uploaded, the sketch boots automatically on power-up. Hold `FEL` at power-on again whenever you want to upload another sketch.

:::caution
Uploading writes directly to SPI NOR at `0x000000` (loader), `0x200000` (core), and `0x400000` (sketch), overwriting whatever firmware was there before. Back up the whole flash first—see [SPI NOR layout and backup](../../boot/flash-layout.md).
:::

## How it works under the hood

At boot, SyterKit `flash-boot` initializes PSRAM, copies the core from `0x200000` and the sketch from `0x400000` into RAM, and boots Zephyr, which then validates the sketch header at `0x40e00000` and calls `setup()` / `loop()`. Holding `PD5` at power-on (or having an invalid core header) falls back to the UF2 downloader at `0x030000`.

Because Arduino APIs sit on top of a prebuilt Zephyr binary, sketches do not rebuild Zephyr and cannot change Kconfig or devicetree. To add board variants or change drivers, edit `variants/<name>/` and rebuild the core—see [Prebuilt core and sketch ABI](core.md) and [Building the core and release](core-build.md). For full Zephyr features or other stacks, see [Choosing a system](../index.md).
