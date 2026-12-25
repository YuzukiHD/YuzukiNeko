---
title: "Install xfel and enter FEL"
---

`xfel` is the host tool that talks to the F101 BROM over USB. Once `xfel` is installed, you hold `FEL` to put the board into download mode and run two quick commands to confirm both the chip and the flash are detected.

Run the commands below in your host terminal (PowerShell on Windows, your system terminal on Linux or macOS).

## Install xfel

### Windows

1. Download `xfel-windows-v1.4.0.7z` from the [xfel v1.4.0 release](https://github.com/xboot/xfel/releases/tag/v1.4.0) (v1.4.0 adds F101 support).
2. **Extract the entire archive**—the DLLs beside `xfel.exe` must stay in the same folder.
3. Put the folder in a path with **no spaces or non-ASCII characters**, such as `D:\neko`.
4. Open PowerShell in that folder and test it:

```powershell
.\xfel.exe version
```

PowerShell does not run executables from the current folder without `.\`. To type plain `xfel` from anywhere, add the folder to `PATH` as shown in [FEL download mode and tools](../boot/fel.md#windows).

If `xfel` later says it cannot find or open the device, install the WinUSB driver with [Zadig](https://zadig.akeo.ie/): put the board into FEL first, verify **VID `1f3a`, PID `efe8`** in Zadig, pick **WinUSB** as the target driver, click Install, and replug the board. **Never change the driver of your USB-to-serial adapter, keyboard, or mouse.**

![Installing the WinUSB driver for the FEL device in Zadig](figures/zadig.webp)

### Linux (Debian / Ubuntu)

Install the build dependencies, compile from source, and add a udev rule so you do not need `sudo` on every command:

```sh
sudo apt update
sudo apt install git build-essential pkg-config libusb-1.0-0-dev
git clone https://github.com/xboot/xfel.git
cd xfel
make
sudo make install
```

Create `/etc/udev/rules.d/70-allwinner-fel.rules`:

```text
SUBSYSTEM=="usb", ATTR{idVendor}=="1f3a", ATTR{idProduct}=="efe8", TAG+="uaccess"
```

Reload udev and replug the board:

```sh
sudo udevadm control --reload-rules
```

### macOS

macOS needs neither WinUSB nor udev rules—build and install directly:

```sh
xcode-select --install
brew install libusb pkg-config
git clone https://github.com/xboot/xfel.git
cd xfel
make
sudo install -m 755 xfel /usr/local/bin/xfel
```

For the Rust alternative `rfel` and the full command reference, see [FEL download mode and tools](../boot/fel.md).

## Put the board into FEL mode

1. Unplug the core board's USB cable.
2. Press and hold the `FEL` button.
3. Plug in the USB data cable.
4. Release the `FEL` button.

If NOR flash already holds a working bootloader, the board boots straight into it unless you hold `FEL` while powering on. When the boot area is empty, it falls into FEL on every power-up.

| Board state | What is running | Detected by `xfel`? |
| --- | --- | --- |
| FEL mode | Waiting for host commands | Yes |
| Normal boot | Running firmware from NOR flash | No |

## Verify the chip and flash

Run two checks in FEL mode (use `.\xfel.exe` on Windows if you skipped `PATH`):

```sh
xfel version
xfel spinor
```

Expected output:

```text
AWUSBFEX ID=0x00193700(F101) dflag=0x44 dlength=0x08 scratchpad=0x00020000
Found spi nor flash 'SFDP' with 16777216 bytes
```

Check two numbers:

- `ID=0x00193700(F101)`: confirms you are talking to an F101, not another board.
- `16777216 bytes`: confirms the 16 MiB SPI NOR flash is readable.

![Expected output from xfel version and xfel spinor](figures/xfel-version.webp)

:::tip
You do **not** need `xfel ddr` to write NOR flash. PSRAM initialization is only needed when loading firmware directly into RAM; see [PSRAM initialization and RAM boot](../boot/psram-init.md).
:::

## Common errors

| Symptom or error | Likely cause | Fix |
| --- | --- | --- |
| Device not found | Not in FEL, charge-only cable, or missing WinUSB on Windows | Hold `FEL` while plugging in, swap cable, install WinUSB for `1f3a:efe8` with Zadig |
| `unsupported chip` | `xfel` is too old | Upgrade to v1.4.0 or build from latest source |
| Permission denied (Linux) | Missing udev rule or board not replugged | Add `/etc/udev/rules.d/70-allwinner-fel.rules`, reload, and replug |
| `xfel` not recognized | Not in `PATH` on Windows | Run `.\xfel.exe` from the xfel folder |
| `No such file` | Wrong working directory or typo in filename | Check with `dir` / `ls` |
| `usb bulk send/recv error` | Loose cable or board reset mid-transfer | Re-enter FEL and try a better data cable |
| Device disconnects randomly | Flaky cable or weak front USB port | Swap cable and use a rear host USB port |
| Still cannot open after Zadig | Wrong device picked or not replugged | Verify VID/PID `1f3a:efe8`, install WinUSB, and replug |

## Related reference

- Full command list and `rfel` setup: [FEL download mode and tools](../boot/fel.md)
- Boot from RAM without writing flash: [PSRAM initialization and RAM boot](../boot/psram-init.md)
- Next step—flash your first image: [First NOR flash walkthrough](nor-flash.md)
