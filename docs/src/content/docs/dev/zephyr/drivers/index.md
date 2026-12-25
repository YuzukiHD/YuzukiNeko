---
title: "Zephyr drivers overview"
---

All F101 Zephyr drivers follow standard Zephyr devicetree bindings and subsystem APIs. Review the three-layer devicetree model and the driver table below before writing peripheral code.

## 1. Three-layer devicetree model and pinctrl

```mermaid
flowchart LR
    SOC["SoC DTSI<br/>sun252i_f101.dtsi<br/>Declares all SoC peripherals (mostly disabled)"] --> BOARD["Board DTS<br/>yuzukineko.dts<br/>Enables onboard devices & console"]
    BOARD --> APP["App overlay<br/>app.overlay<br/>Enables project-specific buses & pins"]
```

- **Pin multiplexing (pinctrl)**: every enabled peripheral needs its `pinctrl-0` binding—check [Pin multiplexing (MUX)](../../../hardware/mux.md) and [GPIO pinctrl](gpio.md#pin-multiplexing-pinctrl).
- **4.5.0 driver API changes**: F101 GPIO compatible moves to `allwinner,sun252i-f101-gpio`, AUDIO/SDHC/VDEC adopt `DEVICE_API`, and `uart_irq_update()` returns `void`—details in [Zephyr 4.2.2 and 4.5.0](../zephyr-4-5.md).

## 2. Driver index

Every driver page covers devicetree nodes, Kconfig options, per-API examples, and a full runnable demo (`zephyr-components/examples/*_api`):

### Core buses

| Driver | Typical nodes | Capabilities |
| --- | --- | --- |
| [GPIO](gpio.md) | `gpioa`–`gpiof` | 6 banks, input/output, pull-up/down, interrupts, pinctrl guide |
| [UART](uart.md) | `uart0`–`uart5` | Polling, interrupt RX/TX, runtime line config |
| [I2C](i2c.md) | `i2c0`–`i2c2` | Read/write, repeated start, bus scanning |
| [SPI](spi.md) | `spi0`–`spi1` | Full-duplex, cmd+data, DMA, multi-CS and modes |
| [PWM](pwm.md) | `pwm0` | Period/duty cycle, polarity, devicetree consumers |

### Display and media

| Driver | Typical nodes | Capabilities |
| --- | --- | --- |
| [Display controller](display.md) | DE / TCON / RGB / MIPI DSI | Display pipeline, parallel RGB & MIPI DSI bring-up guide, layer APIs |
| [Analog backlight (PWM-BL)](pwm-bl.md) | `pwm_bl` | Dedicated sink-current analog backlight dimming |
| [G2D 2D acceleration](g2d.md) | `g2d` | Hardware fill, format convert, scale, rotate, alpha blend |
| [Audio (codec / I2S / S/PDIF)](audio.md) | `codec` / `i2s0` / `spdif` | On-chip DAC/ADC, I2S0, S/PDIF, and loopback |
| [Video decoding (VDEC)](vdec.md) | `vdec` | Hardware JPEG, PNG, MJPEG, and H.264 decoding |

### Storage and USB

| Driver | Typical nodes | Capabilities |
| --- | --- | --- |
| [SDHC card controller](sdhc.md) | `smhc0` / `smhc2` | Low-level SD/MMC commands (for FAT mounting see [SD stack](../components/sd.md)) |
| [USB device](usb.md) | `usbotg` | Basic CherryUSB device setup and CDC ACM echo (full stack in [CherryUSB](../components/cherryusb.md)) |

Clocks/resets, DMA, watchdog, hwinfo (SID eFuse), SPIF NOR (XIP and sampling tuning), and GT967 capacitive touch are also built into the board support.
