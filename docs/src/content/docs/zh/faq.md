---
title: "常见问题"
---

## 硬件与版本

**原理图、Gerber、BOM 和三维模型在哪下？**
核心板所有版本和底板的全部设计文件、目录说明都在[硬件资料下载](hardware/download.md)。

**底板外壳和核心板外壳是一回事吗？**
不是，两者尺寸完全不同、不能互换。核心板用 `YuzukiNeko_case.3mf`，底板用 `04_BaseBoard/V1.0/04_3D/` 里的 [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip)（下壳也可单独下 [STL](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl)）。预览和打印说明见 [3D 打印外壳](hardware/shell.md)。

**V1.3 板上配置 `PD12`–`PD20` 没反应？**
V1.3 丝印从 `PD10` 起比真实 GPIO 编号小 2（比如丝印 `PD12` 实际是 `PD14`）。按[勘误表](hardware/errata.md#v13pd-丝印编号错误)换算。

**插了 microSD 卡系统认不到？**
V1.4 及更早板子的卡检测下拉电阻 `R11`（`PF6`）是 10 kΩ，阻值偏大。把 `R11` 换成 1 kΩ，或在软件里把 `PF6` 驱动强度调到最低即可。

**我买的是 V1.5 / V1.6（32 MiB PSRAM），为什么软件里只看到 16 MiB？**
目前部分固件（如 Zephyr 默认 DTS、Linux/Asterinas 预编译镜像）仍按 16 MiB 配；另外走 RAM 启动时如果误用了 `xfel ddr f101-s3` 或 S3 的 PSRAM helper，也只会初始化出 16 MiB。改用 S4 helper（见 [PSRAM 初始化与 RAM 启动](boot/psram-init.md)）并在对应软件配置里打开 32 MiB。

**排针能接 5 V 外设或直接接 CAN 总线吗？**
排针 GPIO 全是 3.3 V 逻辑，`5V` 脚只是电源，不要接 5 V 信号；核心板 CAN 只出逻辑电平，接真实总线需要外接 CAN 收发器和 120 Ω 终端电阻（YuzukiCube-M 底板已集成收发器）。

## 接线与串口

**串口一片空白没有输出？**
先确认接对引脚：YuzukiNeko 官方移植默认走 UART1（`PB0` TX / `PB1` RX，接底板走 `CN2`），F101 EVB 走 UART3（`PE8`/`PE9`）。再核对 `TX`/`RX` 已交叉、已共地、波特率 115200 8N1 且适配器是 3.3 V。

**在 RustSBI + Asterinas 里粘贴长命令会丢字乱码？**
该镜像的串口接收对高速粘贴敏感，把串口终端的字符发送延时设为约 20 ms 即可。

**为什么不能一边用 USB 设备/主机功能，一边用 FEL 下载？**
板子只有一个 USB-C 口，供电、FEL 下载和系统 USB 共用这一个口。先下载完复位进系统，再接 USB 外设。

## 下载与启动

**`xfel version` 找不到设备？**
常见原因就三个：没按住 `FEL` 键上电、用了纯充电线、或者 Windows 上没用 Zadig 给 `1f3a:efe8` 装 WinUSB。详细排查见 [FEL 下载模式与工具](boot/fel.md)。

**提示 `unsupported chip`？**
手里的 `xfel` 或 `rfel` 太旧还不认识 F101，升级到 `xfel` v1.4.0 及以上或拉最新 `rfel` 重编。

**以前插上 USB 就能进 FEL，刷过一次固件就不行了？**
正常的。只要 Flash 里有了有效的启动加载器，通电就会直接进系统；以后每次要进 FEL，都得按住 `FEL` 键再插线。

**刷完 Flash 复位没反应？**
重进 FEL 回读刚写的范围、比对 SHA-256。顺便确认刷的是完整 `.img` 而不是某几个散装 `.bin`（详见[首次烧录 NOR Flash](beginner/nor-flash.md)和 [SPI NOR 布局与备份](boot/flash-layout.md)）。

**想还原回原来的固件怎么办？**
进 FEL 写回之前备份的整片镜像：`xfel spinor write 0x0 neko-backup.bin`，回读校验一致再复位。没有备份就还原不了原始数据，只能重刷官方完整镜像。

## 软件生态与开发

**七套软件系统该选哪一个？**
看[系统选型与对比](dev/index.md)：想最快写外设选 Arduino，要最全驱动和多媒体/投屏/模拟器选 Zephyr，要标准 Linux 命令行选 Linux，习惯对应 RTOS 选 RT-Thread / ESP-IDF。

**Zephyr 4.2.2 和 4.5.0 怎么选？**
两版目前并行维护：既有示例和录像默认基于 4.2.2，4.5.0 是独立的新版本分支。注意内核和 `zephyr-components` 的分支要成对使用，Python 虚拟环境和构建目录也要分开，详见 [Zephyr 4.2.2 与 4.5.0](dev/zephyr/zephyr-4-5.md)。

**NekoBox 这类 XIP 镜像能直接写进 RAM 或转成 `app.uf2` 吗？**
不能。XIP 镜像链接在 `0x0e000000` 窗口，不能套用普通 RAM 启动地址或 UF2 的复制加载流程；开发时写到 NOR `0x80000` 回读校验，再从 RAM 跑对应的 `xip-boot_fel.bin`，详见 [Zephyr 编译与运行](dev/zephyr/zephyr-build-run.md)。

**Android 手机投屏有好几种，应该选哪个？**
无线镜像整个手机屏幕用 [Miracast](dev/zephyr/apps/miracast.md)（独占无线接口，不能和 Wi-Fi STA / DLNA 同时开）；从视频 App 推送播放地址用 [DLNA](dev/zephyr/components/dlna.md)；插线调试并回传触摸控制用 [ADB / scrcpy](dev/zephyr/apps/android-mirror.md)。
