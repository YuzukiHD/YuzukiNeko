---
title: "3D 打印外壳"
---

YuzukiNeko 有两套 3D 打印外壳：单独用核心板时打核心板外壳，焊了 YuzukiCube-M 底板时打底板外壳。两者尺寸和开口完全不同，不能互换。

| 外壳 | 适用对象 | 文件 | 许可 |
| --- | --- | --- | --- |
| 核心板外壳 | 单独使用的 YuzukiNeko 核心板 | `YuzukiNeko_case.3mf` | CC BY-NC-SA，改自 dj.santos |
| 底板外壳 | YuzukiCube-M 底板 | `3DShell_PCB2.zip`（上下壳 STL） | CC0 1.0 |

外壳文件也汇总在[硬件资料下载](download.md)里，方便和原理图、Gerber、BOM 一起下载。

## 核心板外壳

文件在仓库的 [`03_Shell_3D/YuzukiNeko_case.3mf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/03_Shell_3D/YuzukiNeko_case.3mf)，基于 dj.santos 的 Pico 外壳修改（BY-NC-SA）。

### 实物与结构预览

![组装好的外壳，USB-C 一端](figures/assembled.webp)

![组装好的外壳，microSD 一端](figures/tf_end.webp)

![上壳内部](figures/inside.webp)

![爆炸图](figures/exploded.webp)

![平底下壳，针尖带倒角](figures/bottom_supports.webp)

![对称侧边握持](figures/side_grip.webp)

### 打印建议

- 直接把 `.3mf` 拖进切片软件即可；下壳底面是平的，针尖位置做了倒角，正常不用加支撑。
- 外壳两端分别留了 USB-C 和 microSD 开口，打完先试装一遍再卡紧。

## 底板外壳

底板外壳随 YuzukiCube-M V1.0 工程提供，压缩包 [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) 里包含上壳 `3DShell_3DShell_PCB2_T.stl` 和下壳 `3DShell_3DShell_PCB2_B.stl`，下壳也可以单独下载：[`3DShell_3DShell_PCB2_B.stl`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl)。

仓库里暂时没有底板外壳的实物预览图。打印前先在切片软件里确认摆放方向，再打上下两件试装。核心板外壳套不进底板，因为模块焊在载板上且四周分布着连接器。

## 许可说明

核心板外壳改自 **CC BY-NC-SA** 作品，请遵守署名、非商业用途、相同方式共享条款，不适用仓库的 CC0。底板外壳属于 `04_BaseBoard/V1.0/`，随硬件设计文件以 **CC0 1.0** 发布。
