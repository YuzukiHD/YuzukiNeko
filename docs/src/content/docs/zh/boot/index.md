---
title: "启动与烧录总览"
---

YuzukiNeko 上七套软件生态共用同一套底层下载和启动机制。这个板块按“下载通道 → Flash 分区 → 内存启动 → 多系统引导 → 自动化测试”五层展开：

```mermaid
flowchart LR
    BROM["Boot ROM"] --> FEL["1. FEL 下载模式<br/>xfel / rfel · 驱动"]
    BROM --> NOR["2. SPI NOR Flash<br/>16 MiB 布局与备份"]
    FEL --> RAM["3. PSRAM 初始化<br/>S3 / S4 helper · RAM 启动"]
    NOR --> BOOT["4. 多系统引导<br/>SyterKit · XIP · UF2"]
    RAM --> BOOT
    RAM --> AGENT["5. Agent RAM 测试<br/>不写 NOR 的自动化闭环"]
```

## 1. 下载与存储

| 页面 | 解决什么问题 |
| --- | --- |
| [FEL 下载模式与工具](fel.md) | 按键进入 FEL、安装 `xfel` / `rfel`、Windows Zadig 与 Linux udev、常用命令与排错 |
| [SPI NOR 布局与备份](flash-layout.md) | 整片 16 MiB 备份恢复、SHA-256 校验，以及五套系统（Asterinas / Linux / Zephyr XIP / UF2 / Arduino）互不兼容的分区表 |

## 2. 引导与内存启动

| 页面 | 解决什么问题 |
| --- | --- |
| [PSRAM 初始化与 RAM 启动](psram-init.md) | S3（16 MiB）与 S4（32 MiB）参数表差异、构建 eFEX helper 与 `efex-param.py` 覆写 |
| [引导程序配置与多系统启动](bootloader.md) | 按系统选择引导方式（`init_psram_efex`、`usb-boot`、`spinor-boot`、`xip-boot`、`flash-boot`）以及恢复自动 FEL |

想看 SyterKit 引导程序的内部源码与地址实现，另见 Linux 底层组件中的 [SyterKit](../dev/linux/components/syterkit.md)。

## 3. 自动化测试工作流

- [Agent 辅助 RAM 测试](agent-ram-test.md)：供编码 Agent（如 Claude Code skill `f101-ram-boot-test`）使用的只写 RAM、严禁触碰 NOR 的固件验证规程。
