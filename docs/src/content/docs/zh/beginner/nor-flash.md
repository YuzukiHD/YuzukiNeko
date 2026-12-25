---
title: "首次烧录 NOR Flash"
---

这一篇带你手把手走完第一次刷机全流程：备份整片 16 MiB NOR Flash、写入 `RustSBI + Asterinas` 预编译镜像、回读比对 SHA-256、复位启动，以及学会怎么用备份还原。开始前先确认[安装 xfel 与进入 FEL](xfel.md)里的两条检测命令都已经跑通。

## 下载镜像与准备工作

我们拿仓库里现成的 `RustSBI + Asterinas` 镜像做第一次练习。它只写 NOR Flash 的前 7 MiB（`0x000000`–`0x6d0000`，共 7,143,424 字节），后面的区域不会动到。完整的分区布局和其他系统（Linux、Zephyr XIP/UF2、Arduino）的 Flash 布局见 [SPI NOR 布局与备份](../boot/flash-layout.md)——不同系统的布局互不兼容，不要混着写。

准备工作：

- 打开 [yuzukineko-rustsbi-asterinas.img](https://github.com/YuzukiHD/YuzukiNeko/blob/main/02_Firmware/RustSBI-Asterinas/yuzukineko-rustsbi-asterinas.img)，点 **Download raw file** 下载。
- 核对文件大小必须是 **7,143,424 字节**（Windows 右键看属性，Linux 跑 `stat -c %s`），不要改名、解压或转换。
- 把镜像和 `xfel.exe`（及 DLL）放到同一个不含中文和空格的文件夹，比如 `D:\neko` 或 `~/neko`。
- 电脑接稳电源，板子直连主机 USB 口，不要经过扩展坞。

| 本次会用到的文件 | 精确大小 | 用途 |
| --- | --- | --- |
| `yuzukineko-rustsbi-asterinas.img` | 7,143,424 字节 | 要刷进去的系统镜像 |
| `neko-backup.bin` | 16,777,216 字节 | 动 Flash 前备份出来的原始整片数据 |
| `readback.img` | 7,143,424 字节 | 写完后读回来做校验的文件 |

## 第 1 步：进 FEL 并确认连接

拔掉 USB，按住 `FEL` 键再插上线后松手，然后跑两条确认命令（Windows 没配 `PATH` 时把 `xfel` 换成 `.\xfel.exe`）：

```sh
xfel version
xfel spinor
```

确认输出里包含 `ID=0x00193700(F101)` 和 `16777216 bytes` 再往下走。只要有一个对不上，立刻停下来查线缆和驱动。

## 第 2 步：备份整片 NOR Flash（千万别跳）

```sh
xfel spinor read 0x0 0x1000000 neko-backup.bin
```

`0x0` 是起始地址，`0x1000000` 正好是整片 16 MiB。等进度跑到 100%，确认 `neko-backup.bin` 大小正好是 **16,777,216 字节**，然后算一下它的 SHA-256 记下来，并把备份文件另存一份到别的目录（建议文件名带日期，不要覆盖）。

Windows PowerShell：

```powershell
Get-FileHash -Algorithm SHA256 .\neko-backup.bin
```

Linux：

```sh
sha256sum neko-backup.bin
```

## 第 3 步：写入镜像

确认备份已经在手后执行写入：

```sh
xfel spinor write 0x0 yuzukineko-rustsbi-asterinas.img
```

`xfel spinor write` 会自己擦除需要的扇区，不用提前手动擦。进度条中途停顿几秒属于正常现象，等它走到 100% 且命令提示符重新出现再操作。

:::caution
写入期间别碰线缆、别拔 USB，也别让电脑休眠或断电。
:::

## 第 4 步：回读并核对 SHA-256

写完不要直接复位，先按相同长度（`0x6d0000` = 7,143,424 字节）把刚写进去的内容读回来：

```sh
xfel spinor read 0x0 0x6d0000 readback.img
```

然后分别算原镜像和 `readback.img` 的 SHA-256。Windows PowerShell：

```powershell
Get-FileHash -Algorithm SHA256 .\yuzukineko-rustsbi-asterinas.img
Get-FileHash -Algorithm SHA256 .\readback.img
```

Linux：

```sh
sha256sum yuzukineko-rustsbi-asterinas.img readback.img
```

两个摘要必须完全相同，并且和官方值一致（字母大小写不区分）：

```text
368b658f93cb921a66c690a1ae26def95fbb500d0098b955695cebb977228cc5
```

![xfel 写入、回读和 SHA-256 校验的正常输出](figures/xfel-write.webp)

:::caution
`xfel` 有些错误发生时退出码依然是 0，别光看命令“跑完了”就以为写对了——一定要以回读 SHA-256 一致为准。如果对不上，先别复位，直接重刷再校一次。
:::

## 第 5 步：复位启动

校验通过后复位板子：

```sh
xfel reset
```

执行完 FEL 连接会自动断开，板子开始从 NOR 启动新系统。如果接了串口（UART1 `PB0`/`PB1`，115200 8N1），终端里会出现 `neko:~#` 提示符：

![RustSBI + Asterinas 启动后的 BusyBox 提示符](figures/boot-success.webp)

如果这次没接串口，第 4 步的 SHA-256 核对一致就已经说明镜像完整写进去了。

## 还原备份与常见故障处理

哪天想把 Flash 恢复到烧录前的原样，重新按住 `FEL` 进下载模式，写回备份并回读校验即可：

```sh
xfel spinor write 0x0 neko-backup.bin
xfel spinor read 0x0 0x1000000 backup-readback.bin
```

确认 `neko-backup.bin` 和 `backup-readback.bin` 的 SHA-256 一致后，执行 `xfel reset`。

| 遇到的问题 | 原因 | 怎么处理 |
| --- | --- | --- |
| 写入中途断线或报错 | 线松了、USB 口供电不稳或误碰 `FEL` 键 | 别慌，不会变砖；重新按住 `FEL` 插线，换根线再重刷 |
| 回读 SHA-256 对不上 | 传输出错、读取长度写错或源文件损坏 | 先别复位，核对文件大小和 `0x6d0000`，重新写入并再校一次 |
| `unsupported chip` | `xfel` 版本太老 | 换成 v1.4.0 及以上 |
| 复位后又掉回 FEL | 启动区为空或没写到 `0x0` 偏移 | 检查写入偏移是不是 `0x0`，重新写入校验 |
| 复位后串口没输出 | 没接好串口线或镜像不完整 | 先查串口 `TX`/`RX` 交叉和波特率，必要时重进 FEL 回读校验 |
| 备份文件弄丢了 | 没留副本 | 原始内容没法找回，重新刷一份官方完整镜像即可继续用 |

## 接下来去哪

- 熟悉这套流程后，看[系统选型与对比](../dev/index.md)挑选你要长期开发的系统（Zephyr、Arduino、Linux、RT-Thread、ESP-IDF 等）。
- 想刷可写根文件系统的 Linux 镜像：[Linux 预编译镜像](../dev/linux/linux-prebuilt.md)。
- 想了解所有系统的 NOR 分区与互斥关系：[SPI NOR 布局与备份](../boot/flash-layout.md)。
- 其他报错：[常见问题](../faq.md)。
