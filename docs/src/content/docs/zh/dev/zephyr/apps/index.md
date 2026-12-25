---
title: "Zephyr 应用总览"
---

这一页汇总了 YuzukiNeko 的 **17 个 Zephyr 应用**，标明了每个应用的**运行方式（RAM 还是 XIP）**、**需要的硬件配件**以及**源码所在目录**。先扫一眼再点进对应页面，不必逐篇翻看。

运行前先完成[配置开发环境](../zephyr-setup-env.md)和[获取 Zephyr 代码](../zephyr-get-source.md)；RAM 与 XIP 两种加载步骤见[编译与运行](../zephyr-build-run.md)。

## 1. 媒体与投屏

| 应用 | 运行方式 | 需要硬件 | 源码目录 |
| --- | --- | --- | --- |
| [NekoBox 媒体与游戏盒](nekobox.md) | **XIP** | 底板屏幕 + 触摸（可选 TF 卡、Wi-Fi、喇叭） | `zephyr-components/nekobox` |
| [Bilibili 视频客户端](bilibili.md) | **XIP** | 底板屏幕 + 触摸 + Wi-Fi + 喇叭 | `zephyr-components/bilibili-tv` |
| [MP4 视频播放器](mp4-player.md) | RAM | 底板屏幕 + TF 卡 + 喇叭 | `zephyr/samples/drivers/mp4_player` |
| [安卓投屏 (Scrcpy)](android-mirror.md) | RAM | 底板屏幕 + 触摸 + USB 或 Wi-Fi | `zephyr-components/android-screen-mirror` |
| [Miracast 无线显示](miracast.md) | RAM / 可选 **XIP** | 底板屏幕 + Wi-Fi（AIC8800）+ 喇叭 | `zephyr-components/miracast` |
| [iOS 投屏 (AirPlay)](ios-mirror.md) | RAM | 底板屏幕 + Wi-Fi + 喇叭 | `zephyr-components/ios-screen-mirror` |
| [USB 副屏](usb-display.md) | RAM | 底板屏幕（可选触摸）+ USB 数据线连电脑 | `zephyr/samples/drivers/usb/cherryusb_display` |

另外，DLNA 投屏协议组件说明见 [DLNA 媒体接收器](../components/dlna.md)（已集成进 NekoBox）。

## 2. 游戏与模拟器

| 应用 | 运行方式 | 需要硬件 | 源码目录 |
| --- | --- | --- | --- |
| [Doom 毁灭战士](doom.md) | RAM | 底板屏幕 + 触摸 + TF 卡（WAD）+ 喇叭 | `zephyr-components/doom` |
| [mGBA (GBA 模拟器)](mgba.md) | RAM | 底板屏幕 + 触摸 + TF 卡（ROM）+ 喇叭 | `zephyr-components/mgba` |
| [gpSP (动态重编译 GBA)](gpsp.md) | RAM | 底板屏幕 + 触摸 + TF 卡（BIOS + ROM）+ 喇叭 | `zephyr-components/gbsp` |
| [NES (FC 模拟器)](nes.md) | RAM | 底板屏幕 + 触摸 + TF 卡（ROM）+ 喇叭 | `zephyr-components/nes` |
| [Win95 (Bochs x86)](win95.md) | RAM | 底板屏幕 + TF 卡（磁盘镜像） | `zephyr-components/bochs` |

## 3. 界面、脚本与 AI

| 应用 | 运行方式 | 需要硬件 | 源码目录 |
| --- | --- | --- | --- |
| [LVGL 图形界面](lvgl.md) | RAM | 底板屏幕 + 触摸 | `zephyr-components/examples/lvgl_hello` |
| [LiteHTML 网页渲染](html.md) | RAM | 底板屏幕（可选触摸） | `zephyr-components/litehtml` |
| [MicroPython 脚本](micropython.md) | RAM | 核心板即可（可选屏与 TF 卡） | `zephyr-components/micropython` |
| [PocketJS 应用](pocketjs.md) | RAM | 底板屏幕 + 触摸 | `zephyr-components/pocketjs` |
| [ncnn 神经网络推理](ncnn.md) | RAM | 核心板即可（需 TF 卡或内置模型） | `zephyr-components/ncnn` |

:::tip
带独立上游子模块的应用（如 MicroPython、mGBA、Doom、Bochs、ncnn 等）只需按需初始化自己用到的子模块，具体 `git submodule update` 命令写在各自页面开头。
:::
