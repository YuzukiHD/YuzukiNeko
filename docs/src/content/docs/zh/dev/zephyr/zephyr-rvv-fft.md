---
title: "RVV FFT 示例"
---

`zephyr-components/examples/fft_rvv` 把 1024 点复数 FFT 算两遍，一遍用标量 C，一遍用 RVV intrinsics；两份结果都对照已知频谱检查，然后在板子上计时。这是 [RISC-V 向量扩展（RVV）](zephyr-riscv-vector.md)里那些接口目前最大的完整示例。

## 做什么

信号用 `re[N]`、`im[N]` 两个 `float` 数组保存，FFT 是原地 radix-2 DIT：

1. 位反转排列，两个内核共用。
2. 十个 stage。stage `len` 每组有 `half = len / 2` 个蝶形、共 `groups = N / len` 组；旋转因子只跟蝶形序号 `j` 有关，每组相同。
3. 向量内核选更大的维度做向量化：后几个 stage 对 `j` 做单位步长向量，前几个 stage 对组做跨步向量。

计时之前，示例检查：

- `n = 0` 的冲激必须变换成每个 bin 都是 1。
- bin 37 的单频正频率信号必须在 bin 37 得到 `N`，其余为 0。
- 随机信号下，标量和向量内核的输出必须一致。
- 向量输出必须满足 Parseval 定理。

## 板上的输出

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

打印的 `cycles` 是 24 MHz 的 CLINT 定时器 tick（`CONFIG_SYS_CLOCK_HW_CYCLES_PER_SEC`），不是 CPU 时钟周期。看比值，不要看绝对值。两个内核的算术顺序相同，输出逐位一致；共同项只有旋转因子表。

## 构建和运行

```sh
. ./env.sh
west build -b yuzukineko -d build/fft_rvv zephyr-components/examples/fft_rvv
```

镜像链接在 `0x40000000`，用 PSRAM helper 和 FEL 加载，步骤见[编译与运行](zephyr-build-run.md)；控制台是 UART1，PB0/PB1，115200 8N1。

上面这组数据对应的镜像为 `build/fft_rvv/zephyr/zephyr.bin`，SHA-256 `a5244ae21d89b44906f6d9c31357c339f9e76d70af78eabae172937e36fb2b5d`。

## 向量内核

两条路径都用 `e32, m4`，一个向量装 16 个 float。`groups >= half` 时走组路径：同一 `j` 在所有组里的元素用跨步访问读取，旋转因子是标量：

```c
size_t vl = __riscv_vsetvl_e32m4((size_t)(groups - g));
size_t off = (size_t)g * (size_t)len + (size_t)j;
vfloat32m4_t ur = __riscv_vlse32_v_f32m4(re + off, stride, vl);
vfloat32m4_t vr = __riscv_vlse32_v_f32m4(re + off + half, stride, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vf_f32m4(vr, wr, vl),
	__riscv_vfmul_vf_f32m4(vi, wi, vl), vl);
```

后几个 stage 一组里有很长的连续蝶形，走 `j` 路径：单位步长读取，旋转因子也按向量读：

```c
vfloat32m4_t wr = __riscv_vle32_v_f32m4(twr + j, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vv_f32m4(vr, wr, vl),
	__riscv_vfmul_vv_f32m4(vi, wi, vl), vl);
```

### 没有使用融合乘加

复数乘法写成融合乘加是顺理成章的下一步，但在这颗 C907 加玄铁 GCC 14.1.1 上，`__riscv_vfmacc_*` / `__riscv_vfmsac_*` 编出了预期的指令，结果却是错的：单频信号从 bin 37 跑到了 bin 112。拆成 `vfmul` 加 `vfadd` / `vfsub` 是正确的，示例用的就是这种写法。在查清原因之前，把向量融合乘加 intrinsics 当作不可用。

## 为什么加速比不高

每个 stage 都要把整个 8 KiB 信号读写一遍，一共十遍，数组在 PSRAM 里。前几个 stage 的连续段很短，只能跨步向量化；后几个 stage 连续段长，但剩下的组数不多。这是访存受限的内核，F101 的 PSRAM 和 C907 向量单元在这个形状下就是 1.6× 左右。加大 `N` 只会稍微提高每个 stage 的算术密度；缓冲区放得下时，这套代码可以照原样扩到大尺寸。

## 文件

| 文件 | 用途 |
| --- | --- |
| `src/main.c` | 信号生成、正确性检查、计时 |
| `src/fft_common.c` | 旋转因子表和位反转排列 |
| `src/fft_scalar.c` | 参考内核，用 `-fno-tree-vectorize` 编译 |
| `src/fft_rvv.c` | RVV 内核 |
| `src/fft_math.h` | 自带的 `sin`/`cos`/`sqrt`（minimal libc 没有 libm） |

`fft_scalar.c` 单独加 `-fno-tree-vectorize`，避免 GCC 在基准测试背后把标量代码自动向量化。Zephyr 的 cross-compile 工具链没有暴露 `CONFIG_NEWLIB_LIBC`/`CONFIG_PICOLIBC`，所以示例自带一套小的浮点数学，而不是引入完整 libm。
