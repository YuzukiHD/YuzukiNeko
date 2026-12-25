---
title: "ESP-IDF 开发"
---

YuzukiNeko 的 ESP-IDF 6.1 移植维护在 [`YuzukiHD/esp-idf`](https://github.com/YuzukiHD/esp-idf) 的 `sun252i-f101` 分支。`sun252i-f101` 属于预览目标，构建时要加 `idf.py --preview`。

这套移植**只跑 RAM 启动**，没有二级 bootloader，也不从 SPI NOR 自启：先用对应板卡的 SyterKit eFEX helper 在 FEL 里初始化 PSRAM，再通过 `xfel` 把链接在 `0x40000000` 的镜像写进内存执行。上层驱动全部兼容标准 ESP-IDF 公开 API，引脚通过各驱动的配置结构体传入。

## 移植概况

| 项目 | 配置 |
| --- | --- |
| CPU | 玄铁 C907，RV32 `rv32imafc`，单核，单精度 FPU，默认 600 MHz |
| 内存 | 16 MiB PSRAM（S4 可配 32 MiB），`0x40000000` 起，镜像之后全部作堆 |
| 控制台 | UART1，`PB0` TX / `PB1` RX，115200 8N1 |
| 构建与加载 | `CONFIG_APP_BUILD_TYPE_RAM`；经 SyterKit `init_psram_efex_s3.bin` / `_s4.bin` + `xfel` 加载运行 |
| 存储 | 16 MiB SPI NOR（`esp_flash`、`esp_partition`、NVS） |
| 显示与触摸 | 显示引擎、TCON、RGB 与 MIPI DSI（JD9168S 1024×768）+ GT967（I2C1 `0x5d`） |
| 音频与无线 | 片内 codec、I2S0、DAC/ADC（`PD4` 功放使能）；AIC8800 SDIO Wi-Fi（仅 station 模式） |

## 阅读顺序

| 页面 | 内容 |
| --- | --- |
| [环境与源码](setup.md) | 安装工具链与拉取 `sun252i-f101` 分支 |
| [构建、加载与运行](build-run.md) | 编译 RAM 镜像并通过 FEL + PSRAM helper 上板运行 |
| [移植架构](architecture.md) | 内存布局、启动流程、中断、Cache 与 DMA 机制 |
| [验证与已知限制](testing.md) | 当前测试状态与未实现功能 |

关于 S3/S4 的 PSRAM 初始化细节，见通用页 [PSRAM 初始化与 RAM 启动](../../boot/psram-init.md)；想与其他六套系统对比，见[系统选型与对比](../index.md)。

## 驱动手册

- 系统与总线：[系统、时钟与内存](drivers/system.md)、[GPIO 与引脚复用](drivers/gpio.md)、[UART 与控制台](drivers/uart.md)、[I2C 与 GT967 触摸](drivers/i2c-touch.md)、[GPTimer、LEDC 与 GPADC](drivers/timers-adc.md)
- 存储与无线：[SPI、NOR、分区与 NVS](drivers/spi-storage.md)、[SD/MMC 与 SDIO](drivers/sdmmc.md)、[AIC8800 Wi-Fi](drivers/wifi.md)
- 显示、音频与加速：[显示与背光](drivers/display.md)、[I2S 与片内 codec](drivers/audio.md)、[DMA、PPA 与 JPEG](drivers/dma-accel.md)

## 使用前要知道的限制

- **仅限 RAM 启动**：不支持 `idf.py flash`、OTA、secure boot 和 flash encryption。
- **无线与外设取舍**：Wi-Fi 只支持 station 模式，AIC8800 蓝牙未移植；SPI、I2C、SD/MMC 均为轮询驱动（DMA 仅用于内存拷贝和 I2S）。
- **芯片与内核差异**：单核 C907，不支持低功耗 / deep sleep、动态调频、RVV 上下文和 Sv32 分页；芯片没有硬件加密模块，`esp_random()` 是软件 xorshift；引脚复用固定，不像原生 ESP32 那样带全功能 GPIO matrix。
