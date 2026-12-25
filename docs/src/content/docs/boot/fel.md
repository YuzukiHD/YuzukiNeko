---
title: "FEL download mode and tools"
---

The F101 BROM includes a USB download mode called **FEL**. While in FEL, your host can read and write the onboard SPI NOR flash or load images straight into RAM over USB. `xfel`, `rfel`, and launching the UF2 bootloader all build on it.

:::tip
Both `xfel` (C) and `rfel` (Rust) speak FEL—pick whichever you prefer. Basic commands like `version` and `spinor read/write` exist in both, but RAM init, architecture switching, and `exec` flags differ by version; check `--help` instead of mechanically swapping `xfel` for `rfel`.
:::

## Entering FEL

1. Hold the **FEL** button on the board.
2. Plug in the USB data cable (or reset while holding FEL if already powered).
3. Release the FEL button.

Confirm the connection from a terminal:

```sh
xfel version
```

Expected output includes `AWUSBFEX ID=0x00193700(F101)` and `scratchpad=0x00020000` (USB VID/PID `1f3a:efe8`).

:::caution
Once SPI NOR holds a valid bootloader, the board boots straight from flash and stops entering FEL on its own—you must hold FEL at power-on every time you want download mode. Conversely, an empty first sector drops straight into FEL on every boot.
:::

If multiple Allwinner boards are plugged into your host, verify chip ID **`0x00193700`** and scratchpad **`0x00020000`** before writing (`0x00191800 (V881)` with `0x0011fc00` is a different chip). When in doubt, unplug the target board and make sure the USB device disappears before flashing.

## Installing xfel

Repository: <https://github.com/xboot/xfel>. Use **v1.4.0** or newer (v1.4.0 adds `xfel extra exec riscv64` for F101).

### Windows

Download `xfel-windows-v1.4.0.7z` from the [v1.4.0 release](https://github.com/xboot/xfel/releases/tag/v1.4.0), **extract the entire archive** so the DLLs stay next to `xfel.exe`, add that folder to `PATH`, and reopen PowerShell. Without `PATH`, run `.\xfel.exe` from inside the folder.

### Linux (Debian / Ubuntu)

```sh
sudo apt update
sudo apt install git build-essential pkg-config libusb-1.0-0-dev
git clone https://github.com/xboot/xfel.git
cd xfel
make
sudo make install
sudo udevadm control --reload-rules
```

Replug the board once so the installed udev rules take effect.

### macOS

```sh
xcode-select --install
brew install libusb pkg-config
git clone https://github.com/xboot/xfel.git
cd xfel
make
sudo install -m 755 xfel /usr/local/bin/xfel
```

If `/usr/local/bin` does not exist yet, create it with `sudo mkdir -p /usr/local/bin` and ensure it is in `PATH`. macOS does not use udev rules.

## Installing rfel

`rfel` lives in [rustsbi/allwinner-hal](https://github.com/rustsbi/allwinner-hal/tree/main/rfel) and uses the same install command on all three platforms. You need [Rust and Cargo](https://www.rust-lang.org/tools/install), Git, and a C toolchain (Visual Studio Build Tools on Windows, `build-essential` on Linux, Xcode Command Line Tools on macOS):

```sh
git clone https://github.com/rustsbi/allwinner-hal.git
cd allwinner-hal
rustup update stable
cargo +stable install --path rfel
rfel --help
```

Make sure your checkout includes commit `11544b3` (`feat(rfel): support F101 chip`) or later. Cargo installs to `%USERPROFILE%\.cargo\bin` on Windows or `~/.cargo/bin` on Linux/macOS—check that it is on `PATH`, then verify with `rfel version`.

## USB drivers and permissions

### Windows

If the tool cannot open the FEL device, use [Zadig](https://zadig.akeo.ie/) to install **WinUSB** for the **FEL USB device (VID `1f3a`, PID `efe8`)**. Always verify VID/PID first—**never touch your USB-to-serial adapter's driver**—and replug after installing.

![Installing WinUSB for the FEL USB device in Zadig](figures/zadig.webp)

### Linux

If `rfel` or `xfel` reports permission denied on a desktop system (`systemd-logind`), create `/etc/udev/rules.d/70-allwinner-fel.rules`:

```text
SUBSYSTEM=="usb", ATTR{idVendor}=="1f3a", ATTR{idProduct}=="efe8", TAG+="uaccess"
```

Run `sudo udevadm control --reload-rules` and replug the board. On headless servers without a desktop session, grant `0660` permissions to a local group or run with `sudo` and the full binary path.

### macOS

No driver or udev rule needed.

## Common commands

| Command | Action |
| --- | --- |
| `xfel version` | Query chip ID and confirm FEL connection |
| `xfel spinor` | Probe SPI NOR flash and size (expect 16777216 bytes) |
| `xfel spinor read <addr> <len> <file>` | Read from flash |
| `xfel spinor write <addr> <file>` | Write to flash (erases sectors automatically) |
| `xfel reset` | Reset the board |

Equivalent flash subcommands exist in `rfel`; check `rfel --help` before running.

:::caution
**Do not use `xfel ddr f101-s3` for F101S4 (32 MiB)**: it only embeds the S3 table. To boot an image from RAM, run the matching SyterKit PSRAM helper first (see [PSRAM initialization and RAM boot](psram-init.md)) at `0x20000`—it returns to FEL—then write your image to `0x40000000` and `exec`. Once the target image runs, FEL exits and you must power-cycle back into FEL for the next run. Flashing SPI NOR images does not need this step.
:::

## Common errors

| Error or symptom | Cause and fix |
| --- | --- |
| `unsupported chip` | Tool predates F101 support; upgrade `xfel` (≥ v1.4.0) or update `rfel` |
| Device not found | Not in FEL, charge-only cable, or missing WinUSB driver on Windows |
| `xfel` not recognized | Not in `PATH` on Windows; run `.\xfel.exe` from its directory |
| `No such file` | Wrong directory or typo in filename; check with `dir` / `ls` |
| `usb bulk send/recv error` | Right after `exec`, this usually just means the ROM USB dropped when your code started—check serial logs; mid-transfer, it means a loose cable or weak USB port—re-enter FEL and swap cables |
| Permission denied (Linux) | Install the udev rule above and replug |

Do not rely solely on exit codes—some `xfel` failures still return 0. Always read back the written length and verify SHA-256 before resetting, and confirm RAM boots from actual serial logs rather than the USB device disappearing.
