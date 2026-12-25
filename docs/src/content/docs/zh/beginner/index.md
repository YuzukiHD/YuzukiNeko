---
title: "入门总览"
---

如果你刚拿到 YuzukiNeko，还没接过串口或烧过固件，按这一组六篇走一遍就行：认清手里的板子、接好线、进 FEL 下载模式、备份原 Flash、把第一个系统镜像写进去并校验通过。

## 开始前准备

- 一块 YuzukiNeko 核心板，或已经焊好核心板的 YuzukiCube-M 底板
- 一根支持数据传输的 USB-C 线（纯充电线不行）
- 一台 Windows、Linux 或 macOS 电脑
- 下载工具 xfel（或 rfel），后面[安装 xfel 与进入 FEL](xfel.md)会一步步装好
- 可选：一个 3.3 V USB 转 TTL 串口模块，用来看串口启动日志

## 六步顺序

1. [认识板子](hardware.md)：分清核心板和底板，找到板子版本号和主要接口。
2. [核心板接线](core-board.md)：接 USB-C 供电/下载线、microSD 卡和串口线。
3. [底板接线](base-board.md)：接屏幕排线、喇叭、天线、CAN 和串口；如果你只有核心板，这一篇跳过。
4. [安装 xfel 与进入 FEL](xfel.md)：装好烧录工具和驱动，让电脑认出 F101。
5. [首次烧录 NOR Flash](nor-flash.md)：完整走一遍备份、写入、回读校验、复位和恢复。

```mermaid
flowchart LR
    A["认识板子"] --> B["接线"]
    B --> C["装 xfel"]
    C --> D["进入 FEL"]
    D --> E["备份 NOR"]
    E --> F["写入镜像"]
    F --> G["回读校验"]
    G --> H["复位启动"]
```

## 做到哪一步算走通

- 按住 `FEL` 键插 USB 后，电脑能认出板子，`xfel version` 打印 F101。
- 成功备份出整片 16 MiB 的 `neko-backup.bin`（16,777,216 字节）。
- 写入 `yuzukineko-rustsbi-asterinas.img`（7,143,424 字节），回读 `0x6d0000` 字节后 SHA-256 与官方值一致。
- 知道怎么用备份文件把 Flash 恢复回去。

## 卡住去哪查

- 电脑完全没反应或认不到 USB 设备：先查[核心板接线](core-board.md)，再查[安装 xfel 与进入 FEL](xfel.md)。
- 串口没输出或乱码：核对[核心板接线](core-board.md)里的 TX/RX 交叉和共地。
- 底板屏幕不亮：查[底板接线](base-board.md)。
- 烧录报错或复位进不了系统：查[首次烧录 NOR Flash](nor-flash.md)和[常见问题](../faq.md)。
