---
title: "RVV FFT example"
---

`zephyr-components/examples/fft_rvv` implements a 1024-point complex radix-2 DIT FFT on F101 (VLEN = 128 bits) in both scalar C and RVV intrinsics, verifies bit-exact agreement, and benchmarks both paths (**1.62×** speedup).

## 1. Build and run

```sh
. ./env.sh
west build -b yuzukineko -d build/fft_rvv zephyr-components/examples/fft_rvv
```

The image links at `0x40000000`. Load via the RAM workflow in [Building and running](zephyr-build-run.md) and watch UART1 (`PB0`/`PB1`, 115200 8N1).

`fft_scalar.c` compiles with `-fno-tree-vectorize` to prevent auto-vectorization. Because the cross toolchain omits `CONFIG_NEWLIB_LIBC` / `CONFIG_PICOLIBC`, the sample bundles minimal `sin`/`cos`/`sqrt` helpers.

## 2. Verification and benchmark results

Before timing, four checks run: unit impulse gives 1 in every bin, single-tone bin 37 peaks at `N` (0 elsewhere), pseudo-random scalar and RVV outputs match bit-for-bit, and Parseval's theorem holds.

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

`cycles` counts 24 MHz CLINT ticks (`CONFIG_SYS_CLOCK_HW_CYCLES_PER_SEC`), not CPU cycles—compare the ratio. Measured binary `build/fft_rvv/zephyr/zephyr.bin` SHA-256: `a5244ae21d89b44906f6d9c31357c339f9e76d70af78eabae172937e36fb2b5d`.

## 3. Algorithm and vector implementation

The transform operates in place on `re[N]` and `im[N]` (`float`): shared bit-reversal followed by 10 stages (`groups = N / len`, `half = len / 2`). Both vector paths use `e32, m4` (16 floats per vector) and vectorize along whichever dimension is wider:

- **Early stages (`groups >= half`)**: strided loads across groups at fixed `j` with scalar twiddles:

```c
size_t vl = __riscv_vsetvl_e32m4((size_t)(groups - g));
size_t off = (size_t)g * (size_t)len + (size_t)j;
vfloat32m4_t ur = __riscv_vlse32_v_f32m4(re + off, stride, vl);
vfloat32m4_t vr = __riscv_vlse32_v_f32m4(re + off + half, stride, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vf_f32m4(vr, wr, vl),
	__riscv_vfmul_vf_f32m4(vi, wi, vl), vl);
```

- **Later stages (`groups < half`)**: unit-stride loads along `j` with vector twiddle loads:

```c
vfloat32m4_t wr = __riscv_vle32_v_f32m4(twr + j, vl);
vfloat32m4_t tr = __riscv_vfsub_vv_f32m4(
	__riscv_vfmul_vv_f32m4(vr, wr, vl),
	__riscv_vfmul_vv_f32m4(vi, wi, vl), vl);
```

### Pitfall: fused multiply-add (FMA)

Under XuanTie GCC 14.1.1, rewriting the complex multiply with `__riscv_vfmacc_*` / `__riscv_vfmsac_*` shifts the tone peak from bin 37 to bin 112. The sample intentionally uses separate `vfmul` and `vfadd`/`vfsub`.

## 4. Performance analysis and files

Every stage reads and writes the 8 KiB arrays in PSRAM; early stages are strided and later stages have fewer groups, making the kernel memory-bound at 1.62× speedup.

| File | Role |
| --- | --- |
| `src/main.c` | Signal generation, four correctness checks, timing |
| `src/fft_common.c` | Twiddle table and bit-reversal |
| `src/fft_scalar.c` | Reference scalar kernel (`-fno-tree-vectorize`) |
| `src/fft_rvv.c` | RVV vectorized kernel |
| `src/fft_math.h` | Local `sin`/`cos`/`sqrt` helpers |
