---
title: "RVV FFT 示例"
---

`zephyr-components/examples/fft_rvv` 演示了在 F101（VLEN = 128 bit）上用标量 C 与 RVV intrinsics 分别实现 1024 点复数 radix-2 DIT FFT，并做逐位一致性校验与实测对比（加速比 **1.62×**）。

## 1. 构建与运行

```sh
. ./env.sh
west build -b yuzukineko -d build/fft_rvv zephyr-components/examples/fft_rvv
```

镜像链接在 `0x40000000`，按[编译与运行](zephyr-build-run.md)的 RAM 启动流程加载，串口看 UART1（`PB0`/`PB1`，115200 8N1）。

`fft_scalar.c` 以 `-fno-tree-vectorize` 编译以防编译器自动向量化；由于交叉工具链未提供 `CONFIG_NEWLIB_LIBC` / `CONFIG_PICOLIBC`，示例内置了最小 `sin`/`cos`/`sqrt` 实现。

## 2. 验证项与实测结果

计时前先执行四项正确性校验：单位冲激响应全 bin 为 1、bin 37 单频峰值等于 `N`（其余为 0）、伪随机输入下标量与向量结果逐位一致，以及满足 Parseval 定理。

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

输出里的 `cycles` 是 24 MHz CLINT 定时器 tick（`CONFIG_SYS_CLOCK_HW_CYCLES_PER_SEC`），不是 CPU 时钟周期，关注两者比值即可。实测镜像 `build/fft_rvv/zephyr/zephyr.bin` 的 SHA-256 为 `a5244ae21d89b44906f6d9c31357c339f9e76d70af78eabae172937e36fb2b5d`。

## 3. 算法与向量实现

变换在 `re[N]`、`im[N]` 两个 `float` 数组上原地执行：先做一次共用位反转，再跑 10 个 stage（每个 stage 有 `groups = N / len` 组、每组 `half = len / 2` 个蝶形）。向量路径均采用 `e32, m4`（每向量 16 个单精度浮点），按哪个维度更长自动切路径：

- **前几个 stage（`groups >= half`）**：跨步读取各组同一 `j` 位置，旋转因子取标量：

```c
size_t vl = __riscv_vsetvl_e32m4((size_t)(groups - g));
size_t off = (size_t)g * (size_t)len + (size_t)j;
vfloat32m4_t ur = __riscv_vlse32_v_f32m4(re + off, stride, vl);
vfloat32m4_t vr = __riscv_vlse32_v_f32m4(re + off + half, stride, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vf_f32m4(vr, wr, vl),
	__riscv_vfmul_vf_f32m4(vi, wi, vl), vl);
```

- **后几个 stage（`groups < half`）**：按 `j` 单位步长连续读取，旋转因子同样向量加载：

```c
vfloat32m4_t wr = __riscv_vle32_v_f32m4(twr + j, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vv_f32m4(vr, wr, vl),
	__riscv_vfmul_vv_f32m4(vi, wi, vl), vl);
```

### 避坑：融合乘加（FMA）

在玄铁 GCC 14.1.1 下，用 `__riscv_vfmacc_*` / `__riscv_vfmsac_*` 写复数乘法会导致单频峰值从 bin 37 漂移到 bin 112；因此本示例保持分离的 `vfmul` 与 `vfadd`/`vfsub`。

## 4. 性能分析与源码文件

10 个 stage 每轮都读写 8 KiB 的 PSRAM 数组，前几个 stage 跨步访存、后几个 stage 组数较少，整体受访存带宽制约，因此加速比停在 1.62×。

| 文件 | 作用 |
| --- | --- |
| `src/main.c` | 信号生成、四项校验与计时 |
| `src/fft_common.c` | 旋转因子表与位反转排列 |
| `src/fft_scalar.c` | 标量参考实现（`-fno-tree-vectorize`） |
| `src/fft_rvv.c` | RVV 向量实现 |
| `src/fft_math.h` | 本地 `sin`/`cos`/`sqrt` 实现 |
