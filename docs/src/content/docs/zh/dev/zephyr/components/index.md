---
title: "Zephyr 组件与协议栈总览"
---

协议栈、无线驱动、音视频库以及各类应用全部独立维护在 [`YuzukiHD/zephyr-components`](https://github.com/YuzukiHD/zephyr-components) 仓库中（不属于 `zephyr/west.yml` manifest，需按版本匹配分支：4.2.2 用 `main`，4.5.0 用 `zephyr-v4.5.0-f101`）。

## 1. 在自己的工程里接入组件

带有 `zephyr/module.yml` 的目录都是标准 Zephyr 模块。在自己的应用 `CMakeLists.txt` 里，于 `find_package(Zephyr)` **之前**把需要的模块路径加入 `ZEPHYR_EXTRA_MODULES`（或在 `west build` 后用 `-DZEPHYR_EXTRA_MODULES=...` 传入）：

```cmake
list(APPEND ZEPHYR_EXTRA_MODULES
    ${CMAKE_CURRENT_LIST_DIR}/../zephyr-components/aic8800
    ${CMAKE_CURRENT_LIST_DIR}/../zephyr-components/dlna
)
find_package(Zephyr REQUIRED HINTS $ENV{ZEPHYR_BASE})
```

如果某个应用/组件依赖上游 git 子模块，只初始化你要用的那个目录即可（不必全量拉取）：

```sh
git -C zephyr-components submodule update --init micropython/micropython
```

:::tip
`zephyr-components/` 内各模块的开源许可证不完全一致，打包发布自己的固件前请核对所链接组件的许可证。
:::

## 2. 八大核心组件索引

| 组件 | 归类 | 主要功能与依赖 |
| --- | --- | --- |
| [CherryUSB 协议栈](cherryusb.md) | 连接与 USB | USB 设备栈（CDC ACM、MSC、vendor display）与主机栈（EHCI/OHCI、串口、U 盘、HID） |
| [AIC8800 Wi-Fi](aic8800-wifi.md) | 无线连接 | SDIO Wi-Fi 驱动、固件加载、STA 扫描连接与 Wi-Fi Direct（P2P） |
| [AIC8800 蓝牙](aic8800-bt.md) | 无线连接 | HCI 串口蓝牙驱动、广播、扫描与连接 |
| [SD 卡与 FAT 协议栈](sd.md) | 存储 | 基于 [SDHC](../drivers/sdhc.md) 的 SD 子系统、磁盘访问与 FatFs 挂载 |
| [DLNA 媒体接收器](dlna.md) | 媒体与投屏 | UPnP 媒体发现、渐进下载与播放控制 |
| [AAC 解码器](aac.md) | 音视频库 | OpenCORE AAC 软件解码 |
| [MP4 解封装](mp4.md) | 音视频库 | MP4 `moov` 解析、音视频 sample 读取与 seek |
| [PocketJS 运行时](pocketjs.md) | UI 运行时 | QuickJS-ng、Rust UI、RGB565 渲染与 G2D/RVV 加速（配套应用见 [PocketJS 应用](../apps/pocketjs.md)） |

## 3. zephyr-components 仓库目录速查

| 目录 | 内容 |
| --- | --- |
| `nekobox/`、`bilibili-tv/`、`uf2-downloader/` | 综合桌面、在线视频客户端与 UF2 下载器 |
| `micropython/`、`mgba/`、`gbsp/`、`nes/`、`doom/`、`bochs/` | 脚本语言与各类游戏/PC 模拟器 |
| `ncnn/`、`pocketjs/`、`litehtml/` | AI 推理、JS UI 运行时与 HTML 渲染 |
| `aic8800/`、`dlna/`、`android-screen-mirror/`、`ios-screen-mirror/`、`miracast/` | 无线驱动与各类手机投屏协议栈 |
| `examples/` | 所有驱动与组件文档配套的独立 API 示例工程 |
