---
title: "安装 xfel 与进入 FEL"
---

`xfel` 是电脑端通过 USB 跟 F101 芯片里 BROM 对话的刷机工具。把 `xfel` 装好、按住键让板子进 FEL，再跑两条命令确认芯片和 Flash 都识别无误，准备工作就算到位了。

下面的命令在电脑终端里跑（Windows 用 PowerShell，Linux / macOS 用系统终端）。

## 安装 xfel

### Windows

1. 去 [xfel v1.4.0 发布页](https://github.com/xboot/xfel/releases/tag/v1.4.0)下载 `xfel-windows-v1.4.0.7z`（v1.4.0 起正式支持 F101）。
2. **完整解压**压缩包——`xfel.exe` 旁边的几个 DLL 必须和它待在同一个文件夹里。
3. 放到一个**不含中文和空格**的目录，比如 `D:\neko`。
4. 在这个目录打开 PowerShell，先试跑一下：

```powershell
.\xfel.exe version
```

PowerShell 默认不会从当前目录找命令，没配环境变量时前面要加 `.\`。想以后在任意目录直接打 `xfel`，按 [FEL 下载模式与工具](../boot/fel.md#windows) 把目录加进 `PATH` 就行。

如果后面插上板子提示找不到或打不开设备，用 [Zadig](https://zadig.akeo.ie/) 给 FEL 设备装 WinUSB 驱动：先让板子进 FEL，在 Zadig 列表里核对 **VID `1f3a`、PID `efe8`**，目标驱动选 **WinUSB** 点安装，装完重新插拔。**千万别改错成你的 USB 串口模块或键鼠驱动。**

![Zadig 为 FEL 设备安装 WinUSB 驱动](figures/zadig.webp)

### Linux（Debian / Ubuntu）

装完依赖从源码编译并配置 udev 权限规则（否则普通用户执行会报权限不足）：

```sh
sudo apt update
sudo apt install git build-essential pkg-config libusb-1.0-0-dev
git clone https://github.com/xboot/xfel.git
cd xfel
make
sudo make install
```

新建 `/etc/udev/rules.d/70-allwinner-fel.rules`：

```text
SUBSYSTEM=="usb", ATTR{idVendor}=="1f3a", ATTR{idProduct}=="efe8", TAG+="uaccess"
```

重载规则后重新插拔板子：

```sh
sudo udevadm control --reload-rules
```

### macOS

macOS 不用装 WinUSB 也不用配 udev，直接编译安装：

```sh
xcode-select --install
brew install libusb pkg-config
git clone https://github.com/xboot/xfel.git
cd xfel
make
sudo install -m 755 xfel /usr/local/bin/xfel
```

想用 Rust 写的替代工具 `rfel`，或查更完整的命令参数，看 [FEL 下载模式与工具](../boot/fel.md)。

## 让板子进入 FEL 模式

1. 先拔掉核心板的 USB 线。
2. 按住板子上的 `FEL` 键不松手。
3. 插上 USB 数据线。
4. 松开 `FEL` 键。

如果 Flash 里已经有系统，不按 `FEL` 插电会直接开机，电脑上是扫不到 FEL 设备的；只有 Flash 启动区为空时，每次通电才会自己落进 FEL。

| 板子当前状态 | 在干什么 | `xfel` 能否连上 |
| --- | --- | --- |
| FEL 模式 | 等电脑发刷机命令 | 能 |
| 正常启动模式 | 跑 NOR Flash 里的系统 | 不能 |

## 确认连上了正确的芯片和 Flash

进入 FEL 后在终端执行两条检查命令（Windows 没配 `PATH` 就用 `.\xfel.exe`）：

```sh
xfel version
xfel spinor
```

正常输出长这样：

```text
AWUSBFEX ID=0x00193700(F101) dflag=0x44 dlength=0x08 scratchpad=0x00020000
Found spi nor flash 'SFDP' with 16777216 bytes
```

核对两个数字：

- `ID=0x00193700(F101)`：确认连的是 F101 芯片，不是别的开发板。
- `16777216 bytes`：确认 16 MiB SPI NOR Flash 正常识别。

![xfel version 和 xfel spinor 的正常输出](figures/xfel-version.webp)

:::tip
写 NOR Flash **不需要**执行 `xfel ddr`。只有把程序直接下载到内存运行（RAM 启动）时才需要初始化 PSRAM，那条路径见 [PSRAM 初始化与 RAM 启动](../boot/psram-init.md)。
:::

## 常见报错速查

| 现象或报错 | 常见原因 | 怎么处理 |
| --- | --- | --- |
| 找不到设备 | 没进 FEL、充电线或 Windows 没装 WinUSB | 按住 `FEL` 重新插线，换数据线，用 Zadig 给 `1f3a:efe8` 装 WinUSB |
| `unsupported chip` | `xfel` 版本太老 | 换成 v1.4.0 或从最新源码编译 |
| Linux 报权限不足 | 没配 udev 规则或没重插 | 配好 `/etc/udev/rules.d/70-allwinner-fel.rules` 后重新插拔 |
| `xfel` 不是内部或外部命令 | Windows 没配 `PATH` | 在 `xfel` 目录里写 `.\xfel.exe` |
| `No such file` | 终端不在镜像目录或文件名打错 | 用 `dir` / `ls` 核对当前目录和文件名 |
| `usb bulk send/recv error` | 线松了或板子中途复位 | 重新按住 `FEL` 上电，换根靠谱的数据线 |
| 设备时有时无 | 线缆接触不良或前置 USB 口供电不足 | 换线，改插机箱后置 USB 口 |
| Zadig 装完还是打不开 | 选错了设备或没重新插拔 | 确认 VID/PID 是 `1f3a:efe8`，装完拔线重插 |

## 相关参考

- 完整命令与 `rfel` 安装：[FEL 下载模式与工具](../boot/fel.md)
- 下载到内存运行（不写 Flash）：[PSRAM 初始化与 RAM 启动](../boot/psram-init.md)
- 下一步动手刷机：[首次烧录 NOR Flash](nor-flash.md)
