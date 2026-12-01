---
title: "RVV FFT 示例"
---

本文描述 `zephyr-components/examples/fft_rvv` 中的 1024 点复数 FFT 示例。该示例以标量 C 与 RVV intrinsics 两种方式实现同一变换，使用已知频谱验证两种实现，并测量它们在 F101 上的执行时间。

## 实现

变换作用于 `re[N]` 与 `im[N]` 两个 `float` 数组，采用原地 radix-2 DIT 算法：

1. 位反转排列，两种实现共用。
2. 十个 stage。stage `len` 包含 `groups = N / len` 组，每组 `half = len / 2` 个蝶形。旋转因子由蝶形序号 `j` 决定，各组相同。
3. 向量实现对较大的维度进行向量化：后几个 stage 对 `j` 使用单位步长向量，前几个 stage 对组序号使用跨步向量。

## 验证

计时之前执行四项检查：

- `n = 0` 的冲激在每个 bin 上的变换结果为 1。
- bin 37 的单频正频率分量在 bin 37 上得到 `N`，其余 bin 为 0。
- 对伪随机输入，标量实现与向量实现的输出逐位一致。
- 向量输出满足 Parseval 定理。

## 测量结果

```text
FFT RVV sample, N=1024
VLEN = 128 bits (vlenb = 16)
impulse: max error 0.000000
tone bin 37: max error 0.001301
tone RVV peak bin 37, X[37] = 1024.000 -0.001
tone scalar X[37] = 1024.000 -0.001
scalar vs RVV: max error 0.000000
Parseval: relative error 0.000001
scalar: 11264 cycles/FFT (469 us)
RVV:    6953 cycles/FFT (289 us)
speedup: 1.62x
checksum: 62.722 -23.372
```

输出中的 `cycles` 为 24 MHz 的 CLINT 定时器 tick（`CONFIG_SYS_CLOCK_HW_CYCLES_PER_SEC`），并非 CPU 时钟周期；应使用两者的比值。两种实现的算术运算顺序相同，输出逐位一致；共同输入仅为旋转因子表。

## 向量实现

两条路径均采用 `e32, m4`，每个向量包含 16 个单精度元素。当 `groups >= half` 时使用组路径：旋转因子为标量，固定 `j` 在所有组中的元素以跨步方式读取：

```c
size_t vl = __riscv_vsetvl_e32m4((size_t)(groups - g));
size_t off = (size_t)g * (size_t)len + (size_t)j;
vfloat32m4_t ur = __riscv_vlse32_v_f32m4(re + off, stride, vl);
vfloat32m4_t vr = __riscv_vlse32_v_f32m4(re + off + half, stride, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vf_f32m4(vr, wr, vl),
	__riscv_vfmul_vf_f32m4(vi, wi, vl), vl);
```

后几个 stage 的每组包含一段连续的蝶形，使用 `j` 路径：单位步长读取，旋转因子以向量方式读取：

```c
vfloat32m4_t wr = __riscv_vle32_v_f32m4(twr + j, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vv_f32m4(vr, wr, vl),
	__riscv_vfmul_vv_f32m4(vi, wi, vl), vl);
```

### 融合乘加

曾评估将复数乘法写为融合乘加。在玄铁 GCC 14.1.1 工具链下，`__riscv_vfmacc_*` 与 `__riscv_vfmsac_*` intrinsics 编译为对应指令，但结果不正确：单频测试的峰值由 bin 37 移至 bin 112。实现采用分离的 `vfmul` 与 `vfadd`/`vfsub` 运算。

## 性能分析

十个 stage 中，每个 stage 均读写完整的 8 KiB 信号，数组位于 PSRAM。前几个 stage 的连续段较短，需要跨步向量访问；后几个 stage 连续段较长，但剩余组数较少。该内核受访存限制，实测加速比为 1.62×。

## 文件

| 文件 | 用途 |
| --- | --- |
| `src/main.c` | 信号生成、正确性检查、计时 |
| `src/fft_common.c` | 旋转因子表与位反转排列 |
| `src/fft_scalar.c` | 参考内核，以 `-fno-tree-vectorize` 编译 |
| `src/fft_rvv.c` | RVV 内核 |
| `src/fft_math.h` | 本地 `sin`/`cos`/`sqrt` 实现 |

## 构建与运行

```sh
. ./env.sh
west build -b yuzukineko -d build/fft_rvv zephyr-components/examples/fft_rvv
```

镜像链接在 `0x40000000`，通过 PSRAM helper 与 FEL 加载，步骤见[编译与运行](zephyr-build-run.md)。控制台为 UART1（PB0/PB1），115200 8N1。

上述测量使用的镜像为 `build/fft_rvv/zephyr/zephyr.bin`，SHA-256 `a5244ae21d89b44906f6d9c31357c339f9e76d70af78eabae172937e36fb2b5d`。

`fft_scalar.c` 以 `-fno-tree-vectorize` 编译，避免编译器自动向量化。Zephyr 移植所用的交叉工具链未提供 `CONFIG_NEWLIB_LIBC` 或 `CONFIG_PICOLIBC`，因此示例包含所需的本地浮点函数实现。
