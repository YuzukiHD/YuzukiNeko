---
title: "Arduino 开发"
---

YuzukiHD F101 的 Arduino 核心维护在 [`YuzukiHD/Arduino`](https://github.com/YuzukiHD/Arduino)（平台版本 0.1.1）。你在 Arduino IDE 或 `arduino-cli` 里写常规的 `setup()` / `loop()`，由 `riscv-none-elf-gcc` 编译后链接到预编译好的 Zephyr 核心，再在 FEL 模式下通过 `xfel` 写进 SPI NOR 启动。

## 支持板卡与规格

| 板卡 | FQBN | 控制台 | 说明 |
| --- | --- | --- | --- |
| Allwinner F101 EVB | `yuzuki:f101:f101evb` | UART3，PE08/PE09 | 1024×600 RGB 屏 |
| YuzukiNeko | `yuzuki:f101:f101neko` | UART1，PB0/PB1 | 1024×768 MIPI DSI 屏；支持 S3 或 S4 PSRAM |

| 项目 | 配置 |
| --- | --- |
| CPU | 玄铁 C907，RV32 `rv32imafdc`，`ilp32d`，单核 |
| 预编译核心 | 内含 Zephyr 内核、驱动与全部外设库，约 0.9 MB，链接在 `0x40000000` |
| sketch 窗口 | 链接在 `0x40e00000`，代码与数据共 2 MiB |
| 控制台 | `Serial`：YuzukiNeko 为 UART1（PB0/PB1），EVB 为 UART3（PE08/PE09），115200 8N1 |
| 存储布局 | SPI NOR：加载器 `0x000000`、核心 `0x200000`、sketch `0x400000` |
| 上传方式 | FEL 模式下走 “Upload Using Programmer”（无串口 bootloader） |
| 工具链与 IDE | xPack RISC-V GCC 15.2.0（`riscv-none-elf-`）；Arduino IDE 2.x 或 `arduino-cli` |
| 外设支持 | GPIO、UART、I²C、SPI、PWM、ADC、显示、音频、SD、USB、视频解码 |

## 阅读顺序

| 页面 | 内容 |
| --- | --- |
| [安装与上传 sketch](install.md) | Boards Manager、`arduino-cli`、FEL 驱动、上传与离线安装 |
| [示例 sketch](examples.md) | 27 个自带示例、所需外设与建议试跑顺序 |
| [Arduino API 与引脚](api.md) | 数字 I/O、模拟、中断、串口路由、I²C、SPI 与内存 |
| [外设库](libraries.md) | `Wire`、`SPI`、`Watchdog` 总览，以及显示、音频、存储/USB、视频分册 |
| [预编译核心与 sketch ABI](core.md) | 内存布局、启动头、sketch 头、链接与符号导出（进阶） |
| [构建核心与发行包](core-build.md) | 自己重编核心、打包发布与新增板卡（进阶） |
| [状态与已知限制](limits.md) | 已验证示例、库状态、API 限制与引脚冲突 |

## 跑起第一个 sketch

1. 按[安装与上传 sketch](install.md)装好平台并选中对应板卡。
2. 打开 **File > Examples > YuzukiHD Boards > Blink**。
3. 按住 `FEL` 键上电（或复位）进入下载模式，然后松手。
4. 点 **Sketch > Upload Using Programmer**（`Ctrl+Shift+U`）。
5. 打开串口监视器（115200 波特）看打印。

示例默认用 `LED_BUILTIN`（定义在 `PA0`）。两块板子上都没焊板载用户 LED，想看灯闪可以自己外接一颗到 `PA0`，或者改成其他空闲引脚：

```cpp
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  Serial.println("F101 Arduino: Blink");
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  Serial.println("on");
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  Serial.println("off");
  delay(500);
}
```

上传后板子每次通电都会直接跑这个 sketch；下次要重新上传时，记得重新按住 `FEL` 键上电。

:::caution
上传会直接写 SPI NOR，覆盖 `0x000000`（加载器）、`0x200000`（核心）和 `0x400000`（sketch），原有的其他系统镜像会被清掉。第一次上传前务必先按 [SPI NOR 布局与备份](../../boot/flash-layout.md)备份整片 Flash。
:::

## 底层是怎么跑起来的

上电后 SyterKit 的 `flash-boot` 会初始化 PSRAM，读出 `0x200000` 的核心镜像和 `0x400000` 的 sketch 复制进内存并启动 Zephyr，随后核心跳到 `0x40e00000` 执行你的 `setup()` 和 `loop()`。上电时按住 `PD5`（或者核心头校验失败）会切进 `0x030000` 的 UF2 下载器。

因为底层直接复用预编译好的 Zephyr 核心，你写 sketch 时不需要编译 Zephyr，也不能在 sketch 里改 Kconfig 或设备树；需要增改板级驱动或引脚配置时，去修改 `variants/<name>/` 并重编核心，见[预编译核心与 sketch ABI](core.md)和[构建核心与发行包](core-build.md)。想直接玩完整 Zephyr 功能，见[系统选型与对比](../index.md)。
