---
title: "Zephyr 4.2.2 与 4.5.0"
---

F101 的 Zephyr 移植保持 **4.2.2** 与 **4.5.0** 并行：既有示例、驱动演示与板上录像默认基于 4.2.2；4.5.0 是基于上游 `v4.5.0` 的独立移植分支。两个仓库（`zephyr` 与 `zephyr-components`）必须成对匹配，不能混用。

## 1. 两版对照

| 项目 | 4.2.2 | 4.5.0 |
| --- | --- | --- |
| `YuzukiHD/zephyr` 分支 | `zephyr-v4.2.2-f101` | `zephyr-v4.5.0-f101` |
| `YuzukiHD/zephyr-components` 分支 | `main` | `zephyr-v4.5.0-f101` |
| 参考提交 | `839812c7e2b` / `ed8886e` | `88344a2dcbf` / `d1e6062` |
| Python 最低版本 | 3.10 | 3.12 |
| CMake 最低版本 | 3.20.5 | 3.28 |
| LVGL | 9.3 | 9.6 |
| 加密库 | Mbed TLS 3 | Mbed TLS 4.1.1 + TF-PSA-Crypto |
| 建议构建目录 | `build/<app>` | `build/zephyr-4.5.0/<app>` |

推荐用两个并列工作区隔离依赖（完整初始化见[获取 Zephyr 代码](zephyr-get-source.md)）。两个板级的引脚定义和 16 MiB 默认 DTS 内存区在两版中保持一致。

## 2. 4.5.0 的主要改动

从 4.2.2 迁到 4.5.0 或自己写 4.5.0 应用时，留意下面几处破坏性变化：

| 范围 | 变化内容 |
| --- | --- |
| CPU 与设备树 | CPU 改用 `riscv,isa-base` / `riscv,isa-extensions`；缓存用 `RISCV_ISA_EXT_XTHEAD_CMO`；F101 GPIO compatible 独立为 `allwinner,sun252i-f101-gpio`（与上游 `allwinner,sunxi-gpio` 分开） |
| 驱动 API | [音频](drivers/audio.md)、[SDHC](drivers/sdhc.md)、[vdec](drivers/vdec.md) 改用 `DEVICE_API`；`uart_irq_update()` 返回 `void`（先调用再查 `uart_irq_is_pending()`）；SDHC 四位字段改为 `props.bus_4_bit_support`（见 [UART](drivers/uart.md) / [SDHC](drivers/sdhc.md)） |
| 显示与 LVGL | 显示流水线根节点继承 display-controller 类（见[显示](drivers/display.md)）；[LVGL](apps/lvgl.md) 9.6 调整了图像缓存、文字测量与 blend hook，旧 9.3 内部 hook 不能照搬 |
| 加密与无线 | [安卓投屏](apps/android-mirror.md)、[iOS 投屏](apps/ios-mirror.md) 与 [Bilibili](apps/bilibili.md) 迁到 PSA Crypto / Mbed TLS 4 API，移除了旧 `mirror_mbedtls.h`；[AIC8800](components/aic8800-wifi.md) WPA3 SAE 走 TF-PSA-Crypto 并移除 secp192r1 |
| RVV 与 MMU | `SUN252I_F101_RVV` 在 C 启动前开启向量态并保存完整向量寄存器（见 [RVV](zephyr-riscv-vector.md)）；机器态 Sv32 分页后备存储路径移至 `subsys/mem_mgmt/demand_paging/backing_store` |
| 解码测试数据 | `vdec` 示例头文件统一为 `jpeg_cases.h`、`png_cases.h`、`h264_cases.h`，H.264 支持 3 字节与 4 字节 Annex B 起始码 |

## 3. 在同一工作区切换分支（如不建双工作区）

如果不建独立目录、想在同一个工作区里来回切，**绝对不要复用另一版的 CMake `build/` 目录和虚拟环境**。

切到 **4.5.0**（使用 Python 3.12+ 虚拟环境 `.venv-zephyr-4.5.0`）：

```sh
git -C zephyr switch zephyr-v4.5.0-f101
git -C zephyr-components switch zephyr-v4.5.0-f101
. ./env.sh
. .venv-zephyr-4.5.0/bin/activate
export PATH="$PWD/tools-local/usr/bin:$(dirname "$CROSS_COMPILE"):$PATH"
west update --narrow fatfs lvgl mbedtls tf-psa-crypto tf-psa-crypto-drivers cherryusb opencore
west packages pip --install
```

切回 **4.2.2**：

```sh
git -C zephyr switch zephyr-v4.2.2-f101
git -C zephyr-components switch main
. ./env.sh
west update --narrow fatfs lvgl mbedtls cherryusb opencore
west packages pip --install
```

## 4. 4.5.0 API 示例构建速查

驱动和组件文章里的独立 API 示例在 4.5.0 下统一这样编（产物按[编译与运行](zephyr-build-run.md)加载）：

| 模块 | 构建命令 |
| --- | --- |
| [GPIO](drivers/gpio.md) / [UART](drivers/uart.md) / [I2C](drivers/i2c.md) / [SPI](drivers/spi.md) | `west build -b yuzukineko -d build/zephyr-4.5.0/<name>_api zephyr-components/examples/<name>_api` |
| [PWM](drivers/pwm.md) / [PWM-BL](drivers/pwm-bl.md) / [SDHC](drivers/sdhc.md) / [USB](drivers/usb.md) | `pwm_api`、`pwm_bl_api`、`sdhc_api`、`usb_api` |
| [显示](drivers/display.md) / [G2D](drivers/g2d.md) / [音频](drivers/audio.md) / [vdec](drivers/vdec.md) | `display_api`、`g2d_api`、`audio_api`、`vdec_api` |
| [CherryUSB](components/cherryusb.md) / [SD](components/sd.md) / [AAC](components/aac.md) / [MP4](components/mp4.md) | `cherryusb_api`、`sd_api`、`aac_api`、`mp4_api` |
| [AIC8800 Wi-Fi](components/aic8800-wifi.md) / [AIC8800 蓝牙](components/aic8800-bt.md) | `aic8800_wifi_api`、`aic8800_bt_api` |

主机端单元测试脚本（可在 Linux 主机直接跑，验证协议栈与媒体解析）：

```sh
sh zephyr-components/dlna/tests/host/run.sh
sh zephyr-components/nekobox/tests/streaming/run.sh
sh zephyr-components/miracast/tests/host/run.sh
sh zephyr-components/aic8800/tests/p2p/run.sh
sh zephyr-components/nekobox/tests/miracast/run.sh
sh zephyr-components/android-screen-mirror/tests/host/run.sh
```
