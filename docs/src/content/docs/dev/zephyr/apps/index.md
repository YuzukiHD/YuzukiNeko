---
title: "Zephyr applications overview"
---

This index summarizes all **17 Zephyr applications** on YuzukiNeko—showing each app's **boot mode (RAM vs. XIP)**, **hardware requirements**, and **source path** so you can pick the right one before opening a full guide.

Complete [Setting up the build environment](../zephyr-setup-env.md) and [Getting the Zephyr source](../zephyr-get-source.md) first; RAM and XIP loading steps are in [Building and running](../zephyr-build-run.md).

## 1. Media and screen casting

| Application | Boot mode | Hardware needed | Source directory |
| --- | --- | --- | --- |
| [NekoBox](nekobox.md) | **XIP** | Base board display + touch (optional TF, Wi-Fi, speaker) | `zephyr-components/nekobox` |
| [Bilibili client](bilibili.md) | **XIP** | Base board display + touch + Wi-Fi + speaker | `zephyr-components/bilibili-tv` |
| [MP4 player](mp4-player.md) | RAM | Base board display + TF card + speaker | `zephyr/samples/drivers/mp4_player` |
| [Android mirroring (scrcpy)](android-mirror.md) | RAM | Base board display + touch + USB or Wi-Fi | `zephyr-components/android-screen-mirror` |
| [Miracast wireless display](miracast.md) | RAM / optional **XIP** | Base board display + Wi-Fi (AIC8800) + speaker | `zephyr-components/miracast` |
| [iOS mirroring (AirPlay)](ios-mirror.md) | RAM | Base board display + Wi-Fi + speaker | `zephyr-components/ios-screen-mirror` |
| [USB secondary display](usb-display.md) | RAM | Base board display (optional touch) + USB cable to PC | `zephyr/samples/drivers/usb/cherryusb_display` |

See also [DLNA media renderer](../components/dlna.md) under components (integrated into NekoBox).

## 2. Games and emulators

| Application | Boot mode | Hardware needed | Source directory |
| --- | --- | --- | --- |
| [Doom](doom.md) | RAM | Base board display + touch + TF card (WAD) + speaker | `zephyr-components/doom` |
| [mGBA (GBA)](mgba.md) | RAM | Base board display + touch + TF card (ROM) + speaker | `zephyr-components/mgba` |
| [gpSP (GBA dynarec)](gpsp.md) | RAM | Base board display + touch + TF card (BIOS + ROM) + speaker | `zephyr-components/gbsp` |
| [NES / Famicom](nes.md) | RAM | Base board display + touch + TF card (ROM) + speaker | `zephyr-components/nes` |
| [Windows 95 (Bochs)](win95.md) | RAM | Base board display + TF card (disk image) | `zephyr-components/bochs` |

## 3. UI, scripting, and AI

| Application | Boot mode | Hardware needed | Source directory |
| --- | --- | --- | --- |
| [LVGL GUI](lvgl.md) | RAM | Base board display + touch | `zephyr-components/examples/lvgl_hello` |
| [LiteHTML renderer](html.md) | RAM | Base board display (optional touch) | `zephyr-components/litehtml` |
| [MicroPython](micropython.md) | RAM | Core board only (optional display and TF card) | `zephyr-components/micropython` |
| [PocketJS apps](pocketjs.md) | RAM | Base board display + touch | `zephyr-components/pocketjs` |
| [ncnn inference](ncnn.md) | RAM | Core board only (TF card or bundled model) | `zephyr-components/ncnn` |

:::tip
Apps with external git submodules (MicroPython, mGBA, Doom, Bochs, ncnn, etc.) only require initializing the submodule you plan to build—each page lists its exact `git submodule update` command.
:::
