---
title: "上手指南"
---

:::tip
如果你是第一次玩开发板，或者连串口线、FEL 下载都没用过，建议直接看[零基础入门](beginner/index.md)，那里按接线、装驱动、烧录一步步带完。
:::

给有嵌入式经验的开发者准备的最短路径：确认板子版本、进 FEL、选一条路线让板子跑起来。

## 准备材料

- 一块 YuzukiNeko，加一根**带数据线的 USB-C 线**（纯充电线进不了 FEL；这一个 USB-C 口同时负责供电、FEL 下载和 USB 数据）。
- 一个 **3.3 V USB 转串口模块**（115200 8N1，无流控，接 UART1 的 `PB0` TX / `PB1` RX 与 `GND`）。所有排针 GPIO 都是 3.3 V 逻辑，不要接 5 V 信号。
- 装好 **xfel**（v1.4.0 及以上）或 **rfel**，安装和驱动见 [FEL 下载模式与工具](boot/fel.md)。

## 先看一眼板子版本

板子边缘印着 `V1.3`、`V1.4`、`V1.5` 或 `V1.6`，动手前花十秒核对一下，避免后面踩硬件差异的坑：

- **V1.3**：`PD10` 起的丝印比实际 SoC GPIO 编号小 2，写 pinmux 时一定要按[勘误表](hardware/errata.md#v13pd-丝印编号错误)换算。
- **V1.4 及更早**：microSD 卡检测电阻 `R11` 是 10 kΩ，可能认不到卡（换 1 kΩ 或在软件里降 `PF6` 驱动强度）。
- **V1.5 / V1.6**：新增 PSRAM 专用 LDO，支持 32 MiB PSRAM（F101S4）；V1.6 加大了 VCC-PSRAM 去耦电容以稳定跑 252 MHz。

完整版本说明和排查方法见[勘误与版本差异](hardware/errata.md)。

## 进 FEL 并备份原 Flash

不管是刷预编译系统还是写 Arduino，只要会动到 NOR Flash，都先做这三步：

1. 按住板子上的 **FEL** 键，插上 USB 线，再松手。
2. 确认芯片和 Flash 都认出来了（芯片 ID `0x00193700`，Flash 16 MiB）：
   ```sh
   xfel version
   xfel spinor
   ```
3. 备份整片 16 MiB Flash，留一份原始备份再往下走：
   ```sh
   xfel spinor read 0x0 0x1000000 neko-backup.bin
   ```

:::caution
Flash 里写进有效的启动加载器后，板子通电就会直接进系统，不再自动进 FEL。后面每次要刷机，都得按住 **FEL** 键再上电。
:::

## 选一条路线跑起来

### 路线 1：直接刷预编译系统体验

不想折腾编译环境、只想先看到串口命令行，仓库 `02_Firmware/` 里有两套现成镜像（均面向 F101S3 16 MiB；F101S4 请用 [Linux + Buildroot](dev/linux/linux-buildroot.md#psram-变体) 里的 `*_s4_nor_defconfig` 从源码构建）：

- **Linux + Buildroot（RV32 / RV64I）**：带可写 JFFS2 overlay，在板上改的文件掉电不会丢；刷写会覆盖整片 16 MiB Flash。步骤和校验值见 [Linux 预编译镜像](dev/linux/linux-prebuilt.md)。
- **RustSBI + Asterinas（RV32）**：纯 Rust 内核 + BusyBox initramfs，只写前 7 MiB（`0x000000`–`0x6d0000`）。步骤和示例见 [运行预编译镜像](dev/asterinas/rustsbi-asterinas.md)。

### 路线 2：用 Arduino IDE 快速写程序

装好 Boards Manager 就能用 `setup()` / `loop()` 跑 GPIO、屏幕、音频、USB 和视频解码，不需要自己编译整个 RTOS。按[安装与上传 sketch](dev/arduino/install.md) 走即可。

### 路线 3：跑 Zephyr / RT-Thread / ESP-IDF 嵌入式开发

日常改代码调试推荐走 **FEL + PSRAM helper 下载到 RAM 运行**，不擦 NOR，几秒钟就能测一轮：

- 要最全的外设驱动、NekoBox、投屏、模拟器或 RVV 向量扩展 → [Zephyr 开发](dev/zephyr/index.md)（4.2.2 与 4.5.0 并行，先看[版本说明](dev/zephyr/zephyr-4-5.md)）
- 习惯国产 RTOS 或乐鑫生态 → [RT-Thread](dev/rt-thread/index.md) · [ESP-IDF](dev/esp-idf/index.md)
- 想对比全部七套系统再决定 → [系统选型与对比](dev/index.md)

## 下一步常用入口

- 查排针与复用：[引脚排布](hardware/pinout.md)、[引脚复用 (MUX)](hardware/mux.md)、[常用外设引脚组合](hardware/groups.md)
- 下原理图、Gerber 和外壳：[硬件资料下载](hardware/download.md)、[3D 打印外壳](hardware/shell.md)
- 了解 RAM 启动和多系统引导：[PSRAM 初始化与 RAM 启动](boot/psram-init.md)、[引导程序配置与多系统启动](boot/bootloader.md)
- 遇到报错：[常见问题](faq.md)
