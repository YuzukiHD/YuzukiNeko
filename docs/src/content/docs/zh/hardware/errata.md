---
title: "勘误与版本差异"
---

## 版本一览

| 版本 | 变化 |
| --- | --- |
| <strong>V1.6</strong> | 把 VCC-PSRAM 去耦电容 C7 从 2.2 µF 增大到 <strong>10 µF</strong>，C8/C9/C10/C13 从 2.2 µF 增大到 <strong>4.7 µF</strong>，稳定运行 252 MHz 32 MiB PSRAM。C25 保持 1 µF。 |
| <strong>V1.5</strong> | 新增 PSRAM 专用 LDO 供电，使 <strong>32 MiB PSRAM</strong> 配置可用，本版面向 32 MiB 版本；microSD 检测下拉电阻 `R11` 由 10 kΩ 改为 <strong>1 kΩ</strong>（`PF6`）。 |
| <strong>V1.4</strong> | 修正 PD 脚丝印编号，见下方 V1.3 勘误。只用 16 MiB 配置时，V1.4 把 `R11` 换成 1 kΩ 即可。 |
| <strong>V1.3</strong> | 初始版本。 |

:::caution
<strong>该选哪个版本？</strong> 如果只需要 F101S3 + 16 MiB PSRAM，V1.4 就够用：把 `R11` 换成 1 kΩ，microSD 检测问题就消失了。V1.5 是专门为 32 MiB PSRAM 配置准备的，它需要额外的 PSRAM LDO 电源轨。要稳定运行 252 MHz PSRAM，请使用 V1.6 和当前固件默认值；V1.5 上使用当前固件默认值（必要时把 C7 换成 10 µF），或退回 216 MHz。
:::

## V1.3：PD 丝印编号错误

F101S3 <strong>没有</strong> `PD10` 和 `PD11`。V1.3 的 PCB 在 `PD9` 之后继续顺序编号，导致从 `PD10` 开始的所有 PD 丝印都<strong>比真实 SoC GPIO 编号小 2</strong>。这是 V1.3 丝印的识别错误，V1.4 已更正。做 pinmux、写软件、看原理图时，请使用下表中的“<strong>实际 GPIO / V1.4 丝印</strong>”。

| V1.3 丝印 | 实际 GPIO / V1.4 丝印 | 影响 |
| --- | --- | --- |
| `PD10` | `PD12` | MUX 选择必须用 `PD12` |
| `PD11` | `PD13` | MUX 选择必须用 `PD13` |
| `PD12`–`PD20` | `PD14`–`PD22` | 每个对应标号都偏移 +2 |

在 V1.3 板上配置显示、LVDS/DSI、UART2/4/5 等经过这些脚的功能时，尤其要注意这一点。整张对照表见[引脚排布](pinout.md#排针总表)。

## V1.4 及更早：microSD 卡检测 (CD) 下拉偏大

microSD 卡检测信号是 `PF6`，由 `R11` 下拉。V1.4 及更早的板子上 `R11` 是 <strong>10 kΩ</strong>，阻值偏大，引脚无法稳定地降到逻辑低阈值以下，插卡可能检测不到。

- <strong>软件规避</strong>：在 pinctrl 里把 `PF6` 的<strong>输出驱动强度设为最低</strong>。
- <strong>硬件修复</strong>：把 `R11` 换成 <strong>1 kΩ</strong>（V1.5 已经这样做）。

## V1.5：VCC-DRAM 去耦不足导致 252 MHz PSRAM 不稳定（V1.6 修复）

F101S4 的 32 MiB W958 PSRAM 由 VCC-DRAM 供电（1.14–1.26 V，典型 1.2 V），来自 VCC-PSRAM 上的专用 1.2 V LDO U11（`CJ6211B12F`）。原厂 F101 硬件设计指南要求在 VCC-DRAM pin 35 附近至少放置两个 2.2 µF 电容，纹波 ≤6%，噪声 ≤10%。

V1.5 在 pin 35 附近有 2.2 µF 的 C7，LDO 输出电容 C25 为 1 µF。这个配置下裸 252 MHz 参数表可以通过库的简单测试，但全容量 memtester 会出现 Stuck Address / 随机数据错误；216 MHz 和 192 MHz 能通过。

- <strong>硬件修复（V1.6）</strong>：把 VCC-PSRAM 上的 C7 从 2.2 µF 增大到 10 µF，C8/C9/C10/C13 从 2.2 µF 增大到 4.7 µF；C25 保持 1 µF。这增加了 VCC-PSRAM 的去耦余量。
- <strong>软件</strong>：252 MHz 下 W958 还需要 UI delay training 结果。SyterKit 默认表使用 `dram_tpr4 = 0x9c099c09`、`dram_tpr10 = 0x851d0000`（已训练标记置位，跳过重扫）。用这组默认参数全容量 memtester 在 252 MHz 通过。
- <strong>V1.5 规避</strong>：使用当前 SyterKit/固件默认值（已内置 UI delay training 结果），必要时把 C7 返修为 10 µF；否则把 PSRAM 降到 216 MHz 使用。

## 遇到问题先看这里

| 现象 | 可能原因 |
| --- | --- |
| 在 V1.3 上 `PD12`–`PD20` 配置后没有反应 | 丝印偏移，实际应使用 `PD14`–`PD22` |
| 插入 microSD 卡但系统认不到 | `PF6` 卡检测问题，按上面方法处理 |
| 想上 32 MiB PSRAM 但不稳定 | 需要 V1.5 的 PSRAM LDO，V1.4 及以前不行 |
| 32 MiB PSRAM 在 252 MHz 下报数据错误或 Stuck Address 失败 | V1.5 的 C7 是 2.2 µF、C25 是 1 µF；V1.6 把 C7 增大到 10 µF、C8/C9/C10/C13 增大到 4.7 µF。使用 UI training 默认参数（以及 V1.6 或返修 C7），或退回 216 MHz |
