---
title: "认识板子"
---

YuzukiNeko 有两块板子：一块是**核心板**（YuzukiNeko 本体），一块是可选的**底板**（YuzukiCube-M 载板）。核心板插一根 USB-C 线就能单独供电、下载和跑系统；底板则是把核心板贴片焊上去，再把屏幕、Wi-Fi/蓝牙、功放、CAN 和串口插座引出来。

:::caution
成品底板上的核心板是 49 个焊盘直接贴片焊死的，**不能拆下来**。买散件自己焊需要回流焊或热风枪，普通电烙铁很难焊好，不想折腾焊接直接买成品板就行。
:::

## 核心板部件

![核心板正面和背面，标有 USB-C、FEL、NOR、F101、CARD 和排针](figures/board-render.webp)

| 部件 | 位置 | 怎么找 | 作用 |
| --- | --- | --- | --- |
| USB-C 口 | 板子一端 | 椭圆形接口 | 供电、USB 数据和 FEL 下载共用 |
| `FEL` 键 | NOR 芯片和 microSD 卡座之间 | 小圆微动按键，旁边印着 `FEL` | 上电时按住它进入 FEL 下载模式 |
| F101 SoC | 板子正中 | 7 mm × 7 mm QFN68 芯片 | CPU、内存控制器和各类外设控制器 |
| NOR Flash | SoC 旁边 | 黑色小芯片，旁边印着 `NOR` | 16 MiB SPI NOR，用来存启动加载器和固件 |
| PSRAM | 封装在 SoC 内部（SiP） | 板面上看不到独立颗粒 | 运行内存：F101S3 为 16 MiB，F101S4 为 32 MiB |
| microSD 卡座 | 板子另一端 | 金属卡座，旁边印着 `CARD` | 插 TF 卡用（烧录本身不需要插卡） |
| 2 × 20 排针 | 板子左右两侧 | 每侧 20 脚 | 引出 GPIO、`3V3`、`5V` 和 `GND` |

## 核心板排针要点

排针沿用 Pico 2 × 20 布局。把元件面朝上、USB-C 放在最上面看，第 1 行左边是 `3V3`、右边是 `5V`，第 2 行右边是 `GND`。完整 40 脚定义见[引脚排布](../hardware/pinout.md)。

| 引脚 | 位置 | 用途 | 注意事项 |
| --- | --- | --- | --- |
| `3V3` | 左排第 1 脚 | 板载 3.3 V 稳压输出 | 只作输出，别从外部往里灌电 |
| `5V` | 右排第 1 脚 | 直连 USB VBUS 5 V | 仅作电源脚，不能当 5 V 信号脚用 |
| `GND` | 右排第 2 脚 | 信号地 | 接串口或外设时必须共地 |
| 其余 GPIO | `PDx`、`PBx`、`PEx` | 3.3 V 逻辑输入/输出 | 严禁接 5 V 信号，也别从排针给板子供电 |

## YuzukiCube-M 底板

| 底板实物图 | 底板原理图 |
| --- | --- |
| <img src="assets/figures/base-board.webp" loading="eager" alt="已安装核心板的 YuzukiCube-M 底板整板照片"> | <img src="assets/figures/base-board-sch.webp" loading="eager" alt="YuzukiCube-M 底板原理图"> |

底板没有电池也没有充电电路，整板供电仍然走核心板的 USB-C 口。板载器件位号、电源轨和装上底板后的引脚冲突见 [YuzukiCube-M 底板](../hardware/baseboard.md)。

![不含核心板的底板，中央为 U1 的 49 个焊盘](figures/base-board-bare.webp)

## 先看清楚板子版本

翻开核心板，在边缘找 `V1.3`、`V1.4`、`V1.5` 或 `V1.6` 丝印。USB 供电和 FEL 烧录在四个版本上操作完全一样，但接线和用 32 MiB 内存时要注意三点：

- **V1.3**：排针丝印 `PD10` 往后比真实 GPIO 编号小 2（比如丝印 `PD12` 实际是 `PD14`），接排针前必须对照[勘误表](../hardware/errata.md#v13pd-丝印编号错误)。
- **V1.4 及更早**：microSD 卡检测下拉电阻 `R11` 是 10 kΩ，可能认不到卡；入门烧录先不插卡就行。
- **V1.5 / V1.6**：换上了专用 PSRAM LDO，支持 32 MiB PSRAM（F101S4）；V1.6 进一步加大了 VCC-PSRAM 去耦电容以稳定跑 252 MHz。

完整版本差异和修改方法见[勘误与版本差异](../hardware/errata.md)。

## 上电和接线安全底线

- **先接线，最后插 USB**：屏幕排线、天线、喇叭和串口线都在断电状态下插好，通电时不要带电热插拔 FPC 排线或 1.25 mm 小插座。
- **烧录中途别断电**：写 NOR 期间碰松线缆会导致镜像不完整，不过板子不会彻底变砖，重新按住 `FEL` 上电就能重刷。
- **3.3 V 逻辑**：所有排针 GPIO 只能接 3.3 V 电平；底板 `H1` 排针只是 5 V 电源输出，别从 `H1` 往里供电，也别接电机、继电器这类大电流负载。
- **底板已占用的脚**：装上底板后 `PE0`–`PE5` 给了 Wi-Fi、`PD0`–`PD3` 给了触摸、`PD5` 给了按键、`PD6`–`PD9` 给了串口与复位，所以底板上 I2S0 不可用。明细见 [YuzukiCube-M 底板](../hardware/baseboard.md#占用的模块引脚)。

## 相关参考

- 引脚定义与复用：[引脚排布](../hardware/pinout.md)、[常用外设引脚组合](../hardware/groups.md)
- 原理图、BOM 和 3D 外壳：[硬件资料下载](../hardware/download.md)、[3D 打印外壳](../hardware/shell.md)
- 底板硬件规格：[YuzukiCube-M 底板](../hardware/baseboard.md)
- 硬件版本与勘误：[勘误与版本差异](../hardware/errata.md)
