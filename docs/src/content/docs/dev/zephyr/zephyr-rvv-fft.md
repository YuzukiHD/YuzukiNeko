---
title: "RVV FFT example"
---

This page describes the 1024-point complex FFT example in `zephyr-components/examples/fft_rvv`. The example implements the transform in scalar C and with RVV intrinsics, verifies both implementations against known spectra, and measures their execution time on the F101.

## Implementation

The transform operates on two `float` arrays, `re[N]` and `im[N]`, and uses an in-place radix-2 decimation-in-time algorithm:

1. A bit-reversal permutation, applied by both implementations.
2. Ten stages. Stage `len` consists of `groups = N / len` groups of `half = len / 2` butterflies. The twiddle factor is determined by the butterfly index `j` and is identical in every group.
3. The vector implementation vectorizes the larger of the two dimensions: unit-stride vectors over `j` in the later stages, and strided vectors over the group index in the earlier stages.

## Verification

Four checks precede the timing measurements:

- A delta at `n = 0` transforms to 1 in every bin.
- A positive-frequency component at bin 37 transforms to `N` in bin 37 and to zero in the remaining bins.
- The scalar and vector implementations produce identical output for a pseudo-random input.
- The vector output satisfies Parseval's theorem.

## Measured results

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

The `cycles` values are CLINT timer ticks at 24 MHz (`CONFIG_SYS_CLOCK_HW_CYCLES_PER_SEC`), not CPU clock cycles; the ratio is the relevant quantity. The two implementations produce bit-identical output because they execute the same arithmetic operations in the same order. The only shared input is the twiddle table.

## Vector implementation

Both paths use `e32, m4` (16 single-precision elements per vector). The group path applies a scalar twiddle factor and reads the elements of a fixed `j` across groups with strided loads:

```c
size_t vl = __riscv_vsetvl_e32m4((size_t)(groups - g));
size_t off = (size_t)g * (size_t)len + (size_t)j;
vfloat32m4_t ur = __riscv_vlse32_v_f32m4(re + off, stride, vl);
vfloat32m4_t vr = __riscv_vlse32_v_f32m4(re + off + half, stride, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vf_f32m4(vr, wr, vl),
	__riscv_vfmul_vf_f32m4(vi, wi, vl), vl);
```

The j path handles the later stages, in which a group contains a contiguous sequence of butterflies. It uses unit-stride loads and vector twiddle factors:

```c
vfloat32m4_t wr = __riscv_vle32_v_f32m4(twr + j, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vv_f32m4(vr, wr, vl),
	__riscv_vfmul_vv_f32m4(vi, wi, vl), vl);
```

### Fused multiply-add

A fused multiply-add formulation of the complex product was evaluated. With the XuanTie GCC 14.1.1 toolchain, the `__riscv_vfmacc_*` and `__riscv_vfmsac_*` intrinsics compiled to the corresponding instructions but produced incorrect results: the single-tone test moved from bin 37 to bin 112. The implementation uses separate `vfmul` and `vfadd`/`vfsub` operations.

## Performance

Each of the ten stages reads and writes the complete 8 KiB signal, and the arrays reside in PSRAM. The early stages have short contiguous runs and require strided vector access; the later stages have longer runs but few remaining groups. The kernel is memory-bound. The measured speedup is 1.62x.

## Files

| File | Purpose |
| --- | --- |
| `src/main.c` | signal generation, correctness checks, timing |
| `src/fft_common.c` | twiddle table and bit-reversal permutation |
| `src/fft_scalar.c` | reference kernel, compiled with `-fno-tree-vectorize` |
| `src/fft_rvv.c` | RVV kernel |
| `src/fft_math.h` | local `sin`/`cos`/`sqrt` implementations |

## Build and run

```sh
. ./env.sh
west build -b yuzukineko -d build/fft_rvv zephyr-components/examples/fft_rvv
```

The image is linked at `0x40000000` and is loaded with the PSRAM helper and FEL as described in [building and running](zephyr-build-run.md). The console is UART1 (PB0/PB1) at 115200 8N1.

The application image used for the measurements above is `build/fft_rvv/zephyr/zephyr.bin`, SHA-256 `a5244ae21d89b44906f6d9c31357c339f9e76d70af78eabae172937e36fb2b5d`.

`fft_scalar.c` is compiled with `-fno-tree-vectorize` to prevent compiler autovectorization. The cross-compile toolchain used by the Zephyr port does not provide `CONFIG_NEWLIB_LIBC` or `CONFIG_PICOLIBC`, so the example contains local implementations of the required floating-point functions.
