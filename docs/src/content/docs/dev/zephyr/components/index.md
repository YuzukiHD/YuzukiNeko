---
title: "Zephyr components and stacks overview"
---

Protocol stacks, wireless drivers, media libraries, and applications live in [`YuzukiHD/zephyr-components`](https://github.com/YuzukiHD/zephyr-components) (outside `zephyr/west.yml`; pair `main` with 4.2.2 and `zephyr-v4.5.0-f101` with 4.5.0).

## 1. Adding components to your own app

Any folder containing `zephyr/module.yml` is a standard Zephyr module. Append the modules you need to `ZEPHYR_EXTRA_MODULES` **before** `find_package(Zephyr)` in your `CMakeLists.txt` (or pass `-DZEPHYR_EXTRA_MODULES=...` to `west build`):

```cmake
list(APPEND ZEPHYR_EXTRA_MODULES
    ${CMAKE_CURRENT_LIST_DIR}/../zephyr-components/aic8800
    ${CMAKE_CURRENT_LIST_DIR}/../zephyr-components/dlna
)
find_package(Zephyr REQUIRED HINTS $ENV{ZEPHYR_BASE})
```

Initialize upstream git submodules only for the specific app or component you need:

```sh
git -C zephyr-components submodule update --init micropython/micropython
```

:::tip
Modules inside `zephyr-components/` carry different open-source licenses—review the licenses of everything you link before distributing firmware.
:::

## 2. Core components index

| Component | Category | Capabilities and notes |
| --- | --- | --- |
| [CherryUSB stack](cherryusb.md) | USB | USB device stack (CDC ACM, MSC, vendor display) and host stack (EHCI/OHCI, serial, MSC, HID) |
| [AIC8800 Wi-Fi](aic8800-wifi.md) | Wireless | SDIO Wi-Fi driver, firmware download, STA connect, and Wi-Fi Direct (P2P) |
| [AIC8800 Bluetooth](aic8800-bt.md) | Wireless | HCI UART Bluetooth driver, advertising, scanning, and connections |
| [SD card & FAT stack](sd.md) | Storage | SD subsystem over [SDHC](../drivers/sdhc.md), disk access, and FatFs mounting |
| [DLNA media renderer](dlna.md) | Media & casting | UPnP media discovery, progressive download, and playback control |
| [AAC decoder](aac.md) | Media | OpenCORE AAC software decoding |
| [MP4 demuxer](mp4.md) | Media | MP4 `moov` parsing, sample reading, and seeking |
| [PocketJS runtime](pocketjs.md) | UI runtime | QuickJS-ng, Rust UI, RGB565 rendering, G2D/RVV accel (see [PocketJS apps](../apps/pocketjs.md)) |

## 3. zephyr-components repository map

| Directory | Contents |
| --- | --- |
| `nekobox/`, `bilibili-tv/`, `uf2-downloader/` | Media/game launcher, video client, and UF2 downloader |
| `micropython/`, `mgba/`, `gbsp/`, `nes/`, `doom/`, `bochs/` | Scripting runtime and game/PC emulators |
| `ncnn/`, `pocketjs/`, `litehtml/` | Neural-network inference, JS UI runtime, and HTML renderer |
| `aic8800/`, `dlna/`, `android-screen-mirror/`, `ios-screen-mirror/`, `miracast/` | Wireless drivers and phone casting stacks |
| `examples/` | Standalone API demo projects referenced by the driver and component guides |
