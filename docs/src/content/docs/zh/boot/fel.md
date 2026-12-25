---
title: "FEL 下载模式与工具"
---

F101 芯片内置的 BROM 带了一个 USB 下载模式，叫 **FEL**。进了 FEL，电脑就能直接通过 USB 读写板载 SPI NOR Flash，或者把程序写进内存跑起来。不管是 `xfel`、`rfel` 还是拉起 UF2 下载器，底层走的都是它。

:::tip
`xfel`（C 实现）和 `rfel`（Rust 实现）都能跟 FEL 通信，按顺手程度选一个就行。`version`、`spinor read/write` 这些基本命令两者都有，但 RAM 初始化、架构切换和 `exec` 参数以你装的版本 `--help` 为准，别把 `xfel` 的所有参数直接照搬给 `rfel`。
:::

## 进入 FEL

1. 按住板子上的 **FEL** 键。
2. 插上 USB 数据线（如果已经通电，按住 FEL 再复位）。
3. 松开 FEL 键。

在终端跑一条命令确认连通：

```sh
xfel version
```

正常会打印 `AWUSBFEX ID=0x00193700(F101)` 和 `scratchpad=0x00020000`（USB VID/PID 为 `1f3a:efe8`）。

:::caution
只要 SPI NOR 里有能启动的加载器，板子通电就会直接进系统，不会自己停在 FEL——每次要下载都得按住 FEL 键上电。反过来，Flash 首扇区为空时，每次上电都会自动落进 FEL。
:::

如果电脑同时插了多块全志开发板，动手写之前务必核对 chip ID 是 **`0x00193700`**、scratchpad 是 **`0x00020000`**（比如 `0x00191800 (V881)`、scratchpad `0x0011fc00` 是别的板子）。拿不准哪块是目标板，拔掉它的 USB 看设备是否消失再刷。

## 安装 xfel

仓库地址：<https://github.com/xboot/xfel>。请用 **v1.4.0** 或更新版本（v1.4.0 加入了 F101 所需的 `xfel extra exec riscv64`）。

### Windows

到 [v1.4.0 发布页](https://github.com/xboot/xfel/releases/tag/v1.4.0)下载 `xfel-windows-v1.4.0.7z`，**完整解压**（随附的 DLL 必须留在 `xfel.exe` 同一目录），然后把目录加进 `PATH` 并重开 PowerShell。不想配 `PATH` 也可以在解压目录里直接跑 `.\xfel.exe`。

### Linux（Debian / Ubuntu）

```sh
sudo apt update
sudo apt install git build-essential pkg-config libusb-1.0-0-dev
git clone https://github.com/xboot/xfel.git
cd xfel
make
sudo make install
sudo udevadm control --reload-rules
```

装完重新插拔一次板子，让 `make install` 装好的 udev 规则生效。

### macOS

```sh
xcode-select --install
brew install libusb pkg-config
git clone https://github.com/xboot/xfel.git
cd xfel
make
sudo install -m 755 xfel /usr/local/bin/xfel
```

如果 `/usr/local/bin` 不存在，先 `sudo mkdir -p /usr/local/bin` 并确认它在 `PATH` 里。macOS 不需要 udev 规则。

## 安装 rfel

`rfel` 在 [rustsbi/allwinner-hal](https://github.com/rustsbi/allwinner-hal/tree/main/rfel) 仓库里，三个平台安装命令一样。前置需要 [Rust / Cargo](https://www.rust-lang.org/tools/install)、Git 以及 C 编译工具链（Windows 装 Visual Studio Build Tools，Linux 装 `build-essential`，macOS 装 Xcode Command Line Tools）：

```sh
git clone https://github.com/rustsbi/allwinner-hal.git
cd allwinner-hal
rustup update stable
cargo +stable install --path rfel
rfel --help
```

确认代码包含提交 `11544b3`（`feat(rfel): support F101 chip`）或更新版本，老检出先 `git pull` 再装。装完可执行文件在 Windows 的 `%USERPROFILE%\.cargo\bin` 或 Linux/macOS 的 `~/.cargo/bin`，确认它在 `PATH` 里，然后用 `rfel version` 验证。

## USB 驱动与权限

### Windows

连不上设备时，用 [Zadig](https://zadig.akeo.ie/) 给 **FEL USB 设备（VID `1f3a`、PID `efe8`）** 装 **WinUSB** 驱动。选设备前一定核对 VID/PID，**千万别动你的 USB 转串口模块驱动**，装完重新插拔。

![Zadig 为 FEL USB 设备安装 WinUSB 驱动](figures/zadig.webp)

### Linux

`rfel` 或 `xfel` 报 USB 权限不足时，在桌面环境（`systemd-logind`）下新建 `/etc/udev/rules.d/70-allwinner-fel.rules`：

```text
SUBSYSTEM=="usb", ATTR{idVendor}=="1f3a", ATTR{idProduct}=="efe8", TAG+="uaccess"
```

执行 `sudo udevadm control --reload-rules` 后重新插拔设备。无桌面会话的服务器环境可按用户组给 `0660` 权限，或直接用 `sudo` 加绝对路径执行。

### macOS

免驱，不需要 WinUSB 或 udev。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `xfel version` | 查询芯片 ID，确认已进 FEL |
| `xfel spinor` | 识别板载 SPI NOR 及容量（应为 16777216 bytes） |
| `xfel spinor read <addr> <len> <file>` | 读取 Flash |
| `xfel spinor write <addr> <file>` | 写 Flash（自动擦除需要的扇区） |
| `xfel reset` | 复位板子 |

以上 Flash 读写命令在 `rfel` 中有对应子命令，执行前以 `rfel --help` 为准。

:::caution
**不要用 `xfel ddr f101-s3` 给 F101S4（32 MiB）初始化内存**：它内置的只是 S3 参数表。要把程序载入 RAM 运行，先按手里的板卡准备对应的 SyterKit PSRAM helper（见 [PSRAM 初始化与 RAM 启动](psram-init.md)），写到 `0x20000` 执行后它会返回 FEL，再把镜像写到 `0x40000000` 并 `exec`。一旦执行了最终镜像，FEL 就会退出，下一轮测试需重新上电进 FEL。如果只是刷 SPI NOR 固件，完全不需要这一步。
:::

## 常见错误

| 报错或现象 | 原因与处理 |
| --- | --- |
| `unsupported chip` | 工具太旧还没支持 F101，升级 `xfel`（≥ v1.4.0）或更新 `rfel` |
| 找不到设备 | 没按住 FEL 上电、用了纯充电线，或 Windows 没用 Zadig 装 WinUSB |
| `xfel` 不是内部或外部命令 | Windows 没配 `PATH`，在工具目录里用 `.\xfel.exe` |
| `No such file` | 当前目录不对或文件名拼错，用 `dir` / `ls` 检查 |
| `usb bulk send/recv error` | 如果是 `exec` 之后出现，多半是程序已跳转导致 BROM USB 断开，看串口日志确认；如果发生在读写中途，则是线松或供电不稳，重进 FEL 换线再试 |
| Linux 权限不足 | 按上文配好 udev 规则后重插板子 |

写 NOR 时别只看命令退出码——`xfel` 某些报错下仍返回 0，养成写完回读同长度数据、核对 SHA-256 再复位的习惯；同理，执行 RAM 镜像后要以串口输出为准，不能光看 USB 设备消失就当成跑起来了。
