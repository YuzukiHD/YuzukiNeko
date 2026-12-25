---
title: "UEFI (EDK II) 开发"
---

F101 的 EDK II（UEFI）构建仓库在 [`YuzukiHD/edk2-build`](https://github.com/YuzukiHD/edk2-build)。它是一套通过 FEL 载入 PSRAM 运行的 64 位固件：SyterKit 先把 C907 从 RV32 切到 RV64，随后 OpenSBI 跑在 M 态，EDK II 作为 S 态载荷在串口和屏幕上拉起 UiApp 启动菜单和 UEFI Shell。

:::caution
**当前仓库仅适配了 F101 EVB**（UART3 `PE08`/`PE09` 控制台、1024×600 RGB 屏、16 MiB PSRAM，`run.sh` 用 `xfel ddr f101-s3` 初始化内存）。要在 YuzukiNeko（UART1 `PB0`/`PB1`、1024×768 MIPI DSI、部分为 32 MiB F101S4）上跑起来，需要自行在设备树和显示驱动里增加板级变体。
:::

## 移植概况

| 项目 | 配置 |
| --- | --- |
| CPU 与特权级 | 玄铁 C907，RV64 `rv64imafdc` 单核；OpenSBI 在 M 态，EDK II 在 S 态 |
| 内存 | 16 MiB PSRAM（`0x40000000` 起），低地址放固件、高地址放 DTB 和 OpenSBI |
| 控制台 | UART3（`PE08` TX / `PE09` RX），115200 8N1，走 SBI debug console |
| 固件镜像 | `edk2.fd`（3 MiB FD，有效载荷约 0.7 MiB，含 SEC + LZMA 压缩的 DXE 卷） |
| 附带产物 | `dtb_sbi.bin`（256 KiB DTB + OpenSBI `fw_jump`）、`loader.bin`（切 RV64 的 SyterKit 加载器）、`run.sh` |
| 显示与交互 | RGB666 1024×600 GOP 输出（`EFI_GRAPHICS_OUTPUT_PROTOCOL`）；串口输入，无 USB 键盘 |
| 菜单与变量 | 内置 UiApp 启动菜单与 UEFI Shell；变量存在内存中，掉电丢失 |

## 启动流程

```mermaid
flowchart TD
    BROM["Boot ROM（FEL）"] --> LOADER["loader.bin：SyterKit，RV32，SRAM 0x20000"]
    LOADER --> RESET["看门狗复位进入 RV64"]
    RESET --> SBI["OpenSBI，M 态，0x40f80000"]
    SBI --> SEC["EDK II SEC，S 态，0x40000000"]
    SEC --> DXE["DXE 核心与驱动"]
    DXE --> BDS["启动设备选择"]
    BDS --> MENU["UiApp 启动菜单或 UEFI Shell"]
```

C907 只能在复位时锁存 RV32 或 RV64 模式，因此先由跑在 SRAM 的 RV32 `loader.bin` 改写复位向量并置位 RV64，再用看门狗重启核心进入 OpenSBI，由 OpenSBI 带上 `a1` 里的 DTB 地址跳到 `0x40000000` 启动 EDK II。整个流程走 `run.sh` 载入 RAM 运行，**不写 SPI NOR**。

## 阅读顺序

| 页面 | 内容 |
| --- | --- |
| [构建与运行](build-run.md) | 生成 `out/f101-edk2/` 并通过 FEL 上板跑通 |
| [启动链](boot-chain.md) | 逐段拆解从 `xfel` 到 S 态 EDK II 的交接过程 |
| [平台固件](platform.md) | SEC、DXE、内存变量存储、控制台、SMBIOS 与启动管理器 |
| [图形输出](display.md) | GOP 驱动与显示管线 |
| [调试](debug.md) | 日志级别、编译开关与最小 SBI hello 测试载荷 |
| [状态与已知限制](limits.md) | 已验证项与缺失功能（USB 输入、SD 卡、持久变量、网络等） |

关于 FEL 工具与驱动见 [FEL 下载模式与工具](../../boot/fel.md)，RAM 启动规则见 [PSRAM 初始化与 RAM 启动](../../boot/psram-init.md)，对比其他生态见[系统选型与对比](../index.md)。
