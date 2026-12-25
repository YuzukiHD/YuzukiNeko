---
title: "SPI NOR 布局与备份"
---

板载 SPI NOR Flash 一共 **16 MiB**（`0x000000`–`0xFFFFFF`），引导程序、固件、应用和文件系统全在里面。动 Flash 前先两件事：看清你要写的范围会覆盖什么，以及先备份整片 Flash。

## 备份整片 Flash

进入 FEL 后直接读出整片 16 MiB：

```sh
xfel spinor read 0x0 0x1000000 neko-backup.bin
# 或
rfel spinor read 0x0 0x1000000 neko-backup.bin
```

把 `neko-backup.bin` 和它的 SHA-256 存好，**不要覆盖之前的原始备份**。需要还原时写回并回读校验，确认无误再复位：

```sh
xfel spinor write 0x0 neko-backup.bin
```

## 校验文件

写入前核对下载的文件，写入后回读同长度核对 SHA-256：

| 平台 | 命令 |
| --- | --- |
| Windows PowerShell | `Get-FileHash -Algorithm SHA256 <文件>` |
| Linux | `sha256sum <文件>`；对照清单：`sha256sum -c SHA256SUMS` |
| macOS | `shasum -a 256 <文件>`；对照清单：`shasum -a 256 -c SHA256SUMS` |

## 各系统的 Flash 布局

不同软件对 16 MiB Flash 的划分完全不同，**彼此不兼容，不能混写在同一片 Flash 上**。切换独立启动的系统时要换对应的引导程序；走 Zephyr XIP 开发时则故意留空 `0x000000` 启动区，方便每次上电自动进 FEL。

### RustSBI + Asterinas

| 组件 | NOR 偏移 | 预留容量 | 载入 RAM 地址 |
| --- | --- | --- | --- |
| SyterKit | `0x000000` | 64 KiB | `0x00020000` |
| 设备树 | `0x010000` | 256 KiB | `0x40f40000` |
| RustSBI | `0x050000` | 512 KiB | `0x40f80000` |
| Asterinas | `0x0d0000` | 5 MiB（到 initramfs 之前） | `0x40000000` |
| initramfs | `0x5d0000` | 1 MiB | `0x40500000` |

完整镜像只写 `0x000000..0x6d0000`，后面的 `0x6d0000..0x1000000` 不会被改动。详见[运行预编译镜像](../dev/asterinas/rustsbi-asterinas.md)。

### Linux + Buildroot

| 组件 | NOR 偏移 | 预留容量 | 载入 RAM 地址 |
| --- | --- | --- | --- |
| SyterKit | `0x000000` | 64 KiB | `0x00020000` |
| 设备树 | `0x010000` | 256 KiB | `0x40f40000` |
| OpenSBI `fw_jump` | `0x050000` | 512 KiB | `0x40f80000` |
| Linux Image | `0x0d0000` | 6 MiB | `0x40000000` |
| SquashFS 根文件系统 | `0x6d0000` | 到 `0xf00000`（约 8.2 MiB） | 从 MTD 挂载 |
| JFFS2 overlay | `0xf00000` | 1 MiB | 从 MTD 挂载 |

完整镜像覆盖**整片 16 MiB**（包含可写 overlay 分区），重刷会清掉板上之前保存的改动。详见 [Linux 预编译镜像](../dev/linux/linux-prebuilt.md)。

### Zephyr XIP 开发（4.2.2 与 4.5.0）

| 区域 | NOR 偏移 | 说明 |
| --- | --- | --- |
| 启动区 | `0x000000` 起 | 故意保持无有效启动头，上电自动进 FEL |
| 采样参数 | `0x020000` | 保留给 Flash 采样调谐，别被应用或旧 UF2 loader 盖掉 |
| XIP 应用 | `0x080000` | 写入后按等长回读校验，运行时映射到 `0x0e000000` |

开发时 `xip-boot_fel.bin` 从 RAM `0x20000` 执行，不写进 NOR。具体步骤与 loader 构建见 [Zephyr 编译与运行](../dev/zephyr/zephyr-build-run.md)。

### Zephyr UF2 拖放烧录

| 区域 | NOR 偏移 |
| --- | --- |
| SyterKit 加载器（三份副本） | `0x000000` / `0x010000` / `0x020000` |
| Flash 采样点参数 | `0x02f000` |
| 系统程序头页（UF2 下载器） | `0x030000` |
| 应用头页（Zephyr 应用） | `0x200000`（最大载荷 `0x9F0000` 字节 + 4 KiB 头页） |

系统载荷上限 `0x1CF000` 字节。UF2 流程会把普通 RAM 镜像复制到 PSRAM 运行，不能直接拿去装 XIP 镜像。详见 [UF2 拖放烧录](../dev/zephyr/zephyr-uf2.md)。

### Arduino（预编译核心 + sketch）

| 区域 | NOR 偏移 | 说明 |
| --- | --- | --- |
| SyterKit `flash-boot`（三份副本） | `0x000000` 起，间隔 64 KiB | 上电启动加载器 |
| UF2 下载器（系统程序） | `0x030000` | 按住 `PD5` 或核心头无效时进入 |
| 预编译 Zephyr 核心 | `0x200000` | 核心头页与核心镜像 |
| 用户 sketch | `0x400000` | 编译后的 sketch 镜像 |

Arduino IDE 上传会直接覆盖这几段 NOR 区域，详见 [Arduino 概览](../dev/arduino/index.md)与[预编译核心与 sketch ABI](../dev/arduino/core.md)。

:::tip
上面五种布局在 `0x000000`、核心区或应用区都有重叠，切换系统前先想好要哪种启动方式：需要每次自动进 FEL 搞开发就留空启动区，需要掉电自启就刷配套引导，写完务必 `xfel spinor read` 回读校验。
:::

## 写入前四步自检

1. 整片 Flash 已经备份，且记下了备份文件的 SHA-256。
2. 确认要写的偏移和长度不会覆盖想保留的数据或采样参数。
3. 写完回读同长度内容并比对 SHA-256，完全一致再复位。
4. 遇到命令报错或校验不通过，先查清原因重刷，不要强行复位。
