---
title: "RVV FFT example"
---

`zephyr-components/examples/fft_rvv` computes a 1024-point complex FFT twice, once with scalar C and once with RVV intrinsics, checks both results against known spectra, and measures the two kernels on the board. It is the largest worked example of the interfaces described in [RISC-V vector extension (RVV)](zephyr-riscv-vector.md).

## What it does

The sample keeps the signal as two `float` arrays, `re[N]` and `im[N]`, and implements an in-place radix-2 decimation-in-time FFT:

1. Bit-reversal permutation, shared by both kernels.
2. Ten stages. Stage `len` has `half = len / 2` butterflies per group and `groups = N / len` groups; the twiddle is indexed by the butterfly number `j` and is the same in every group.
3. The vector kernel picks the larger dimension for vectorization: unit-stride vectors over `j` for the late stages, strided vectors over the groups for the early stages.

Before timing, the sample checks:

- A delta at `n = 0` must transform to 1 in every bin.
- A single positive-frequency tone at bin 37 must transform to `N` in bin 37 and zero elsewhere.
- A random signal must produce the same output from the scalar and vector kernels.
- Parseval's theorem must hold on the vector output.

## Output on the board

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

The printed `cycles` are CLINT timer ticks at 24 MHz (`CONFIG_SYS_CLOCK_HW_CYCLES_PER_SEC`), not CPU clock cycles. Use the ratio, not the absolute values. The two transforms produce bit-identical output because the kernels perform the same arithmetic in the same order; the only common mode is the twiddle table.

## Build and run

```sh
. ./env.sh
west build -b yuzukineko -d build/fft_rvv zephyr-components/examples/fft_rvv
```

The image is linked at `0x40000000`. Load it with the PSRAM helper and FEL as described in [building and running](zephyr-build-run.md); the console is UART1, PB0/PB1, 115200 8N1.

The application image used for the measurements above is `build/fft_rvv/zephyr/zephyr.bin`, SHA-256 `a5244ae21d89b44906f6d9c31357c339f9e76d70af78eabae172937e36fb2b5d`.

## Vector kernels

The kernel works on 16 floats per vector (`e32, m4`) in both paths. The group path is used when `groups >= half`; it loads the same `j` of every group with a strided access and needs only a scalar twiddle:

```c
size_t vl = __riscv_vsetvl_e32m4((size_t)(groups - g));
size_t off = (size_t)g * (size_t)len + (size_t)j;
vfloat32m4_t ur = __riscv_vlse32_v_f32m4(re + off, stride, vl);
vfloat32m4_t vr = __riscv_vlse32_v_f32m4(re + off + half, stride, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vf_f32m4(vr, wr, vl),
	__riscv_vfmul_vf_f32m4(vi, wi, vl), vl);
```

The j path is used for the late stages, where a group holds a long run of butterflies; it uses unit-stride loads and a vector twiddle:

```c
vfloat32m4_t wr = __riscv_vle32_v_f32m4(twr + j, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vv_f32m4(vr, wr, vl),
	__riscv_vfmul_vv_f32m4(vi, wi, vl), vl);
```

### Fused multiply-add is not used

Writing the complex product as a fused multiply-add is the obvious next step, but on this C907 with the XuanTie GCC 14.1.1 toolchain the `__riscv_vfmacc_*` / `__riscv_vfmsac_*` intrinsics compiled to the expected instructions and still produced a wrong spectrum: a single tone moved from bin 37 to bin 112. Separate `vfmul` plus `vfadd` / `vfsub` is correct and is what the example uses. Treat the vector fused multiply-add intrinsics as unusable on this toolchain until that is investigated.

## Why the speedup is modest

The FFT touches the whole 8 KiB signal on every stage, ten times, and the arrays live in PSRAM. The early stages have short contiguous runs, so their vectorization is strided; the late stages are longer but only a few groups remain. The result is a memory-bound kernel, and 1.6× is what the F101's PSRAM and the C907 vector unit deliver for this shape. Raising `N` increases the arithmetic intensity per stage only slightly; the same code scales to larger sizes if the buffers fit.

## Files

| File | Purpose |
| --- | --- |
| `src/main.c` | signal generation, correctness checks, timing |
| `src/fft_common.c` | twiddle table and bit-reversal permutation |
| `src/fft_scalar.c` | reference kernel, compiled with `-fno-tree-vectorize` |
| `src/fft_rvv.c` | RVV kernel |
| `src/fft_math.h` | local `sin`/`cos`/`sqrt` helpers (the minimal libc has no libm) |

The scalar file is compiled with `-fno-tree-vectorize` so GCC cannot turn it into RVV code behind the benchmark's back. The Zephyr toolchain variant does not expose `CONFIG_NEWLIB_LIBC`/`CONFIG_PICOLIBC`, so the sample carries its own small float math instead of enabling a full libm.
