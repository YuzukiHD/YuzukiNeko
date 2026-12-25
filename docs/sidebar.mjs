// Site navigation tree with a strict, consistent hierarchy:
//   Level 1: 5 top-level pillars (Getting started / Hardware & downloads / Boot, flashing & testing / Software development / Reference)
//   Level 2: Section overview + domain subgroups (or OS ecosystems under Software development)
//   Level 3: Consistent functional categories inside each ecosystem (Getting started / Apps by domain / Drivers by domain / Components)
// Every leaf group holds 2–8 pages so no flat 12–17 item walls remain anywhere.
//
// `label` is English (root locale); `translations['zh-CN']` is Simplified Chinese.
export const sidebar = [
  {
    "label": "Getting started",
    "translations": { "zh-CN": "开始使用" },
    "collapsed": false,
    "items": [
      {
        "label": "Overview",
        "translations": { "zh-CN": "项目简介" },
        "slug": "index"
      },
      {
        "label": "Quickstart",
        "translations": { "zh-CN": "上手指南" },
        "slug": "quickstart"
      },
      {
        "label": "Beginner's guide",
        "translations": { "zh-CN": "零基础入门" },
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "translations": { "zh-CN": "入门总览" },
            "slug": "beginner"
          },
          {
            "label": "1. Meet the boards",
            "translations": { "zh-CN": "1. 认识板子" },
            "slug": "beginner/hardware"
          },
          {
            "label": "2. Core board wiring",
            "translations": { "zh-CN": "2. 核心板接线" },
            "slug": "beginner/core-board"
          },
          {
            "label": "3. Base board wiring",
            "translations": { "zh-CN": "3. 底板接线" },
            "slug": "beginner/base-board"
          },
          {
            "label": "4. Install xfel and enter FEL",
            "translations": { "zh-CN": "4. 安装 xfel 与进入 FEL" },
            "slug": "beginner/xfel"
          },
          {
            "label": "5. First NOR flash walkthrough",
            "translations": { "zh-CN": "5. 首次烧录 NOR Flash" },
            "slug": "beginner/nor-flash"
          }
        ]
      }
    ]
  },
  {
    "label": "Hardware & downloads",
    "translations": { "zh-CN": "硬件与资料" },
    "collapsed": false,
    "items": [
      {
        "label": "Overview",
        "translations": { "zh-CN": "硬件总览" },
        "slug": "hardware"
      },
      {
        "label": "Core board reference",
        "translations": { "zh-CN": "核心板参考" },
        "collapsed": true,
        "items": [
          {
            "label": "Board overview",
            "translations": { "zh-CN": "板卡概览" },
            "slug": "hardware/overview"
          },
          {
            "label": "Pinout",
            "translations": { "zh-CN": "引脚排布" },
            "slug": "hardware/pinout"
          },
          {
            "label": "Pin multiplexing (MUX)",
            "translations": { "zh-CN": "引脚复用 (MUX)" },
            "slug": "hardware/mux"
          },
          {
            "label": "Common peripheral groups",
            "translations": { "zh-CN": "常用外设引脚组合" },
            "slug": "hardware/groups"
          },
          {
            "label": "Errata and revisions",
            "translations": { "zh-CN": "勘误与版本差异" },
            "slug": "hardware/errata"
          }
        ]
      },
      {
        "label": "Base board & enclosures",
        "translations": { "zh-CN": "底板与外壳" },
        "collapsed": true,
        "items": [
          {
            "label": "YuzukiCube-M base board",
            "translations": { "zh-CN": "YuzukiCube-M 底板" },
            "slug": "hardware/baseboard"
          },
          {
            "label": "3D-printed enclosures",
            "translations": { "zh-CN": "3D 打印外壳" },
            "slug": "hardware/shell"
          }
        ]
      },
      {
        "label": "Hardware downloads",
        "translations": { "zh-CN": "硬件资料下载" },
        "slug": "hardware/download"
      }
    ]
  },
  {
    "label": "Boot, flashing & testing",
    "translations": { "zh-CN": "启动、烧录与调试" },
    "collapsed": false,
    "items": [
      {
        "label": "Overview",
        "translations": { "zh-CN": "启动与烧录总览" },
        "slug": "boot"
      },
      {
        "label": "Download & storage",
        "translations": { "zh-CN": "下载与存储" },
        "collapsed": true,
        "items": [
          {
            "label": "FEL download mode & tools",
            "translations": { "zh-CN": "FEL 下载模式与工具" },
            "slug": "boot/fel"
          },
          {
            "label": "SPI NOR layout & backup",
            "translations": { "zh-CN": "SPI NOR 布局与备份" },
            "slug": "boot/flash-layout"
          }
        ]
      },
      {
        "label": "RAM boot & bootloaders",
        "translations": { "zh-CN": "引导与内存启动" },
        "collapsed": true,
        "items": [
          {
            "label": "PSRAM init & RAM boot",
            "translations": { "zh-CN": "PSRAM 初始化与 RAM 启动" },
            "slug": "boot/psram-init"
          },
          {
            "label": "Bootloader & multi-OS boot",
            "translations": { "zh-CN": "引导程序配置与多系统启动" },
            "slug": "boot/bootloader"
          }
        ]
      },
      {
        "label": "Agent-assisted RAM testing",
        "translations": { "zh-CN": "Agent 辅助 RAM 测试" },
        "slug": "boot/agent-ram-test"
      }
    ]
  },
  {
    "label": "Software development",
    "translations": { "zh-CN": "软件开发" },
    "collapsed": false,
    "items": [
      {
        "label": "Choosing a system",
        "translations": { "zh-CN": "系统选型与对比" },
        "slug": "dev"
      },
      {
        "label": "Zephyr",
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "translations": { "zh-CN": "概览" },
            "slug": "dev/zephyr"
          },
          {
            "label": "Setup & build",
            "translations": { "zh-CN": "入门与构建" },
            "collapsed": true,
            "items": [
              {
                "label": "1. Build environment",
                "translations": { "zh-CN": "1. 配置开发环境" },
                "slug": "dev/zephyr/zephyr-setup-env"
              },
              {
                "label": "2. Get source",
                "translations": { "zh-CN": "2. 获取 Zephyr 代码" },
                "slug": "dev/zephyr/zephyr-get-source"
              },
              {
                "label": "3. Build & run (RAM / XIP)",
                "translations": { "zh-CN": "3. 编译与运行 (RAM / XIP)" },
                "slug": "dev/zephyr/zephyr-build-run"
              },
              {
                "label": "4. Standalone NOR & UF2",
                "translations": { "zh-CN": "4. 独立启动与 UF2 烧录" },
                "slug": "dev/zephyr/zephyr-uf2"
              },
              {
                "label": "5. Versions (4.2.2 & 4.5.0)",
                "translations": { "zh-CN": "5. Zephyr 4.2.2 与 4.5.0" },
                "slug": "dev/zephyr/zephyr-4-5"
              }
            ]
          },
          {
            "label": "RISC-V Vector (RVV)",
            "translations": { "zh-CN": "向量扩展 (RVV)" },
            "collapsed": true,
            "items": [
              {
                "label": "RVV guide",
                "translations": { "zh-CN": "RVV 开发指南" },
                "slug": "dev/zephyr/zephyr-riscv-vector"
              },
              {
                "label": "RVV FFT example",
                "translations": { "zh-CN": "RVV FFT 示例" },
                "slug": "dev/zephyr/zephyr-rvv-fft"
              }
            ]
          },
          {
            "label": "Applications overview",
            "translations": { "zh-CN": "应用总览" },
            "slug": "dev/zephyr/apps"
          },
          {
            "label": "Apps · Media & casting",
            "translations": { "zh-CN": "应用 · 媒体与投屏" },
            "collapsed": true,
            "items": [
              {
                "label": "NekoBox",
                "translations": { "zh-CN": "NekoBox 媒体与游戏盒" },
                "slug": "dev/zephyr/apps/nekobox"
              },
              {
                "label": "Bilibili client",
                "translations": { "zh-CN": "Bilibili 视频客户端" },
                "slug": "dev/zephyr/apps/bilibili"
              },
              {
                "label": "MP4 player",
                "translations": { "zh-CN": "MP4 视频播放器" },
                "slug": "dev/zephyr/apps/mp4-player"
              },
              {
                "label": "Android mirroring (scrcpy)",
                "translations": { "zh-CN": "安卓投屏 (Scrcpy)" },
                "slug": "dev/zephyr/apps/android-mirror"
              },
              {
                "label": "Miracast wireless display",
                "translations": { "zh-CN": "Miracast 无线显示" },
                "slug": "dev/zephyr/apps/miracast"
              },
              {
                "label": "iOS mirroring (AirPlay)",
                "translations": { "zh-CN": "iOS 投屏 (AirPlay)" },
                "slug": "dev/zephyr/apps/ios-mirror"
              },
              {
                "label": "USB secondary display",
                "translations": { "zh-CN": "USB 副屏" },
                "slug": "dev/zephyr/apps/usb-display"
              }
            ]
          },
          {
            "label": "Apps · Games & emulators",
            "translations": { "zh-CN": "应用 · 游戏与模拟器" },
            "collapsed": true,
            "items": [
              {
                "label": "Doom",
                "translations": { "zh-CN": "Doom 毁灭战士" },
                "slug": "dev/zephyr/apps/doom"
              },
              {
                "label": "mGBA (GBA)",
                "translations": { "zh-CN": "mGBA (GBA 模拟器)" },
                "slug": "dev/zephyr/apps/mgba"
              },
              {
                "label": "gpSP (GBA dynarec)",
                "translations": { "zh-CN": "gpSP (动态重编译 GBA)" },
                "slug": "dev/zephyr/apps/gpsp"
              },
              {
                "label": "NES / Famicom",
                "translations": { "zh-CN": "NES (FC 模拟器)" },
                "slug": "dev/zephyr/apps/nes"
              },
              {
                "label": "Windows 95 (Bochs)",
                "translations": { "zh-CN": "Win95 (Bochs x86)" },
                "slug": "dev/zephyr/apps/win95"
              }
            ]
          },
          {
            "label": "Apps · UI, scripting & AI",
            "translations": { "zh-CN": "应用 · 界面、脚本与 AI" },
            "collapsed": true,
            "items": [
              {
                "label": "LVGL GUI",
                "translations": { "zh-CN": "LVGL 图形界面" },
                "slug": "dev/zephyr/apps/lvgl"
              },
              {
                "label": "LiteHTML renderer",
                "translations": { "zh-CN": "LiteHTML 网页渲染" },
                "slug": "dev/zephyr/apps/html"
              },
              {
                "label": "MicroPython",
                "translations": { "zh-CN": "MicroPython 脚本" },
                "slug": "dev/zephyr/apps/micropython"
              },
              {
                "label": "PocketJS apps",
                "translations": { "zh-CN": "PocketJS 应用" },
                "slug": "dev/zephyr/apps/pocketjs"
              },
              {
                "label": "ncnn inference",
                "translations": { "zh-CN": "ncnn 神经网络推理" },
                "slug": "dev/zephyr/apps/ncnn"
              }
            ]
          },
          {
            "label": "Drivers overview",
            "translations": { "zh-CN": "驱动总览" },
            "slug": "dev/zephyr/drivers"
          },
          {
            "label": "Drivers · Core buses",
            "translations": { "zh-CN": "驱动 · 基础总线" },
            "collapsed": true,
            "items": [
              {
                "label": "GPIO",
                "slug": "dev/zephyr/drivers/gpio"
              },
              {
                "label": "UART",
                "slug": "dev/zephyr/drivers/uart"
              },
              {
                "label": "I2C",
                "slug": "dev/zephyr/drivers/i2c"
              },
              {
                "label": "SPI",
                "slug": "dev/zephyr/drivers/spi"
              },
              {
                "label": "PWM",
                "slug": "dev/zephyr/drivers/pwm"
              }
            ]
          },
          {
            "label": "Drivers · Display & media",
            "translations": { "zh-CN": "驱动 · 显示与多媒体" },
            "collapsed": true,
            "items": [
              {
                "label": "Display controller",
                "translations": { "zh-CN": "显示控制器" },
                "slug": "dev/zephyr/drivers/display"
              },
              {
                "label": "Analog backlight (PWM-BL)",
                "translations": { "zh-CN": "模拟背光 (PWM-BL)" },
                "slug": "dev/zephyr/drivers/pwm-bl"
              },
              {
                "label": "G2D 2D acceleration",
                "translations": { "zh-CN": "G2D 2D 加速" },
                "slug": "dev/zephyr/drivers/g2d"
              },
              {
                "label": "Audio (codec / I2S / S/PDIF)",
                "translations": { "zh-CN": "音频 (Codec / I2S / S/PDIF)" },
                "slug": "dev/zephyr/drivers/audio"
              },
              {
                "label": "Video decoding (VDEC)",
                "translations": { "zh-CN": "视频解码 (VDEC)" },
                "slug": "dev/zephyr/drivers/vdec"
              }
            ]
          },
          {
            "label": "Drivers · Storage & USB",
            "translations": { "zh-CN": "驱动 · 存储与 USB" },
            "collapsed": true,
            "items": [
              {
                "label": "SDHC card controller",
                "translations": { "zh-CN": "SDHC 卡控制器" },
                "slug": "dev/zephyr/drivers/sdhc"
              },
              {
                "label": "USB device",
                "translations": { "zh-CN": "USB 设备" },
                "slug": "dev/zephyr/drivers/usb"
              }
            ]
          },
          {
            "label": "Components & stacks",
            "translations": { "zh-CN": "组件与协议栈" },
            "collapsed": true,
            "items": [
              {
                "label": "Components overview",
                "translations": { "zh-CN": "组件总览" },
                "slug": "dev/zephyr/components"
              },
              {
                "label": "CherryUSB stack",
                "translations": { "zh-CN": "CherryUSB 协议栈" },
                "slug": "dev/zephyr/components/cherryusb"
              },
              {
                "label": "SD card & FAT stack",
                "translations": { "zh-CN": "SD 卡与 FAT 协议栈" },
                "slug": "dev/zephyr/components/sd"
              },
              {
                "label": "AIC8800 Wi-Fi",
                "slug": "dev/zephyr/components/aic8800-wifi"
              },
              {
                "label": "AIC8800 Bluetooth",
                "translations": { "zh-CN": "AIC8800 蓝牙" },
                "slug": "dev/zephyr/components/aic8800-bt"
              },
              {
                "label": "DLNA media renderer",
                "translations": { "zh-CN": "DLNA 媒体接收器" },
                "slug": "dev/zephyr/components/dlna"
              },
              {
                "label": "AAC decoder",
                "translations": { "zh-CN": "AAC 解码器" },
                "slug": "dev/zephyr/components/aac"
              },
              {
                "label": "MP4 demuxer",
                "translations": { "zh-CN": "MP4 解封装" },
                "slug": "dev/zephyr/components/mp4"
              },
              {
                "label": "PocketJS runtime",
                "translations": { "zh-CN": "PocketJS 运行时" },
                "slug": "dev/zephyr/components/pocketjs"
              }
            ]
          }
        ]
      },
      {
        "label": "Arduino",
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "translations": { "zh-CN": "概览" },
            "slug": "dev/arduino"
          },
          {
            "label": "Getting started & API",
            "translations": { "zh-CN": "入门与 API" },
            "collapsed": true,
            "items": [
              {
                "label": "Install & upload sketches",
                "translations": { "zh-CN": "安装与上传 sketch" },
                "slug": "dev/arduino/install"
              },
              {
                "label": "Example sketches",
                "translations": { "zh-CN": "示例 sketch" },
                "slug": "dev/arduino/examples"
              },
              {
                "label": "Arduino API & pins",
                "translations": { "zh-CN": "Arduino API 与引脚" },
                "slug": "dev/arduino/api"
              }
            ]
          },
          {
            "label": "Peripheral libraries",
            "translations": { "zh-CN": "外设库" },
            "collapsed": true,
            "items": [
              {
                "label": "Libraries overview",
                "translations": { "zh-CN": "外设库总览" },
                "slug": "dev/arduino/libraries"
              },
              {
                "label": "Display, DBI & G2D",
                "translations": { "zh-CN": "显示、DBI 与 G2D" },
                "slug": "dev/arduino/libraries/display"
              },
              {
                "label": "Audio, I2S & S/PDIF",
                "translations": { "zh-CN": "音频、I2S 与 S/PDIF" },
                "slug": "dev/arduino/libraries/audio"
              },
              {
                "label": "SD & USB",
                "translations": { "zh-CN": "SD 与 USB" },
                "slug": "dev/arduino/libraries/storage-usb"
              },
              {
                "label": "Video decoding",
                "translations": { "zh-CN": "视频解码" },
                "slug": "dev/arduino/libraries/video"
              }
            ]
          },
          {
            "label": "Core & internals",
            "translations": { "zh-CN": "核心与进阶" },
            "collapsed": true,
            "items": [
              {
                "label": "Prebuilt core & sketch ABI",
                "translations": { "zh-CN": "预编译核心与 sketch ABI" },
                "slug": "dev/arduino/core"
              },
              {
                "label": "Building the core & release",
                "translations": { "zh-CN": "构建核心与发行包" },
                "slug": "dev/arduino/core-build"
              },
              {
                "label": "Status & known limits",
                "translations": { "zh-CN": "状态与已知限制" },
                "slug": "dev/arduino/limits"
              }
            ]
          }
        ]
      },
      {
        "label": "RT-Thread",
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "translations": { "zh-CN": "概览" },
            "slug": "dev/rt-thread"
          },
          {
            "label": "Setup & architecture",
            "translations": { "zh-CN": "入门与架构" },
            "collapsed": true,
            "items": [
              {
                "label": "Environment & source",
                "translations": { "zh-CN": "环境与源码" },
                "slug": "dev/rt-thread/setup"
              },
              {
                "label": "Building & RAM boot",
                "translations": { "zh-CN": "构建与 RAM 启动" },
                "slug": "dev/rt-thread/build-run"
              },
              {
                "label": "Device model & integration",
                "translations": { "zh-CN": "设备模型与应用接入" },
                "slug": "dev/rt-thread/architecture"
              },
              {
                "label": "Regression & known limits",
                "translations": { "zh-CN": "回归与已知限制" },
                "slug": "dev/rt-thread/testing"
              }
            ]
          },
          {
            "label": "Drivers · System & buses",
            "translations": { "zh-CN": "驱动 · 系统与总线" },
            "collapsed": true,
            "items": [
              {
                "label": "System drivers",
                "translations": { "zh-CN": "系统驱动" },
                "slug": "dev/rt-thread/drivers/system"
              },
              {
                "label": "GPIO & pinctrl",
                "translations": { "zh-CN": "GPIO 与引脚复用" },
                "slug": "dev/rt-thread/drivers/gpio"
              },
              {
                "label": "UART",
                "slug": "dev/rt-thread/drivers/uart"
              },
              {
                "label": "I2C",
                "slug": "dev/rt-thread/drivers/i2c"
              },
              {
                "label": "SPI",
                "slug": "dev/rt-thread/drivers/spi"
              },
              {
                "label": "PWM & backlight",
                "translations": { "zh-CN": "PWM 与背光" },
                "slug": "dev/rt-thread/drivers/pwm"
              },
              {
                "label": "GPADC",
                "slug": "dev/rt-thread/drivers/adc"
              },
              {
                "label": "RTC",
                "slug": "dev/rt-thread/drivers/rtc"
              }
            ]
          },
          {
            "label": "Drivers · Display & media",
            "translations": { "zh-CN": "驱动 · 显示与多媒体" },
            "collapsed": true,
            "items": [
              {
                "label": "Display",
                "translations": { "zh-CN": "显示" },
                "slug": "dev/rt-thread/drivers/display"
              },
              {
                "label": "GT967 touch",
                "translations": { "zh-CN": "GT967 触摸" },
                "slug": "dev/rt-thread/drivers/touch"
              },
              {
                "label": "G2D acceleration",
                "translations": { "zh-CN": "G2D 加速" },
                "slug": "dev/rt-thread/drivers/g2d"
              },
              {
                "label": "Video decoding",
                "translations": { "zh-CN": "视频解码" },
                "slug": "dev/rt-thread/drivers/vdec"
              },
              {
                "label": "Audio",
                "translations": { "zh-CN": "音频" },
                "slug": "dev/rt-thread/drivers/audio"
              }
            ]
          },
          {
            "label": "Drivers · Storage & USB",
            "translations": { "zh-CN": "驱动 · 存储与 USB" },
            "collapsed": true,
            "items": [
              {
                "label": "SPIF NOR & XIP",
                "translations": { "zh-CN": "SPIF NOR 与 XIP" },
                "slug": "dev/rt-thread/drivers/spif-nor"
              },
              {
                "label": "SD/MMC & FAT",
                "translations": { "zh-CN": "SD/MMC 与 FAT" },
                "slug": "dev/rt-thread/drivers/sdmmc"
              },
              {
                "label": "USB & USB display",
                "translations": { "zh-CN": "USB 与 USB 副屏" },
                "slug": "dev/rt-thread/drivers/usb"
              }
            ]
          }
        ]
      },
      {
        "label": "ESP-IDF",
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "translations": { "zh-CN": "概览" },
            "slug": "dev/esp-idf"
          },
          {
            "label": "Setup & architecture",
            "translations": { "zh-CN": "入门与架构" },
            "collapsed": true,
            "items": [
              {
                "label": "Environment & source",
                "translations": { "zh-CN": "环境与源码" },
                "slug": "dev/esp-idf/setup"
              },
              {
                "label": "Building, loading & running",
                "translations": { "zh-CN": "构建、加载与运行" },
                "slug": "dev/esp-idf/build-run"
              },
              {
                "label": "Port architecture",
                "translations": { "zh-CN": "移植架构" },
                "slug": "dev/esp-idf/architecture"
              },
              {
                "label": "Verification & known limits",
                "translations": { "zh-CN": "验证与已知限制" },
                "slug": "dev/esp-idf/testing"
              }
            ]
          },
          {
            "label": "Drivers · System & buses",
            "translations": { "zh-CN": "驱动 · 系统与总线" },
            "collapsed": true,
            "items": [
              {
                "label": "System, clocks & memory",
                "translations": { "zh-CN": "系统、时钟与内存" },
                "slug": "dev/esp-idf/drivers/system"
              },
              {
                "label": "GPIO & pin multiplexing",
                "translations": { "zh-CN": "GPIO 与引脚复用" },
                "slug": "dev/esp-idf/drivers/gpio"
              },
              {
                "label": "UART & console",
                "translations": { "zh-CN": "UART 与控制台" },
                "slug": "dev/esp-idf/drivers/uart"
              },
              {
                "label": "I2C & GT967 touch",
                "translations": { "zh-CN": "I2C 与 GT967 触摸" },
                "slug": "dev/esp-idf/drivers/i2c-touch"
              },
              {
                "label": "GPTimer, LEDC & GPADC",
                "translations": { "zh-CN": "GPTimer、LEDC 与 GPADC" },
                "slug": "dev/esp-idf/drivers/timers-adc"
              }
            ]
          },
          {
            "label": "Drivers · Display & media",
            "translations": { "zh-CN": "驱动 · 显示与多媒体" },
            "collapsed": true,
            "items": [
              {
                "label": "Display & backlight",
                "translations": { "zh-CN": "显示与背光" },
                "slug": "dev/esp-idf/drivers/display"
              },
              {
                "label": "I2S & on-chip codec",
                "translations": { "zh-CN": "I2S 与片内 codec" },
                "slug": "dev/esp-idf/drivers/audio"
              },
              {
                "label": "DMA, PPA & JPEG",
                "translations": { "zh-CN": "DMA、PPA 与 JPEG" },
                "slug": "dev/esp-idf/drivers/dma-accel"
              }
            ]
          },
          {
            "label": "Drivers · Storage & wireless",
            "translations": { "zh-CN": "驱动 · 存储与无线" },
            "collapsed": true,
            "items": [
              {
                "label": "SPI, NOR, partitions & NVS",
                "translations": { "zh-CN": "SPI、NOR、分区与 NVS" },
                "slug": "dev/esp-idf/drivers/spi-storage"
              },
              {
                "label": "SD/MMC & SDIO",
                "translations": { "zh-CN": "SD/MMC 与 SDIO" },
                "slug": "dev/esp-idf/drivers/sdmmc"
              },
              {
                "label": "AIC8800 Wi-Fi",
                "slug": "dev/esp-idf/drivers/wifi"
              }
            ]
          }
        ]
      },
      {
        "label": "Linux",
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "translations": { "zh-CN": "概览" },
            "slug": "dev/linux"
          },
          {
            "label": "Images & building",
            "translations": { "zh-CN": "镜像与构建" },
            "collapsed": true,
            "items": [
              {
                "label": "Prebuilt Linux images",
                "translations": { "zh-CN": "Linux 预编译镜像" },
                "slug": "dev/linux/linux-prebuilt"
              },
              {
                "label": "Linux + Buildroot",
                "slug": "dev/linux/linux-buildroot"
              },
              {
                "label": "Manual build (RV32)",
                "translations": { "zh-CN": "手动构建 (RV32)" },
                "slug": "dev/linux/linux-manual"
              },
              {
                "label": "Manual build (RV64I)",
                "translations": { "zh-CN": "手动构建 (RV64I)" },
                "slug": "dev/linux/linux-manual-rv64"
              }
            ]
          },
          {
            "label": "Userspace & apps",
            "translations": { "zh-CN": "用户态与应用" },
            "collapsed": true,
            "items": [
              {
                "label": "Buildroot packages",
                "translations": { "zh-CN": "Buildroot 软件包" },
                "slug": "dev/linux/apps/buildroot-packages"
              },
              {
                "label": "BusyBox shell & applets",
                "translations": { "zh-CN": "BusyBox 与小工具" },
                "slug": "dev/linux/apps/busybox"
              },
              {
                "label": "Common commands",
                "translations": { "zh-CN": "常用命令" },
                "slug": "dev/linux/apps/linux-commands"
              }
            ]
          },
          {
            "label": "Drivers · System & buses",
            "translations": { "zh-CN": "驱动 · 系统与总线" },
            "collapsed": true,
            "items": [
              {
                "label": "CCU clocks & resets",
                "translations": { "zh-CN": "CCU 时钟与复位" },
                "slug": "dev/linux/drivers/clock"
              },
              {
                "label": "MBUS & SRAM",
                "translations": { "zh-CN": "MBUS 与 SRAM" },
                "slug": "dev/linux/drivers/mbus-sram"
              },
              {
                "label": "PINCTRL & GPIO",
                "translations": { "zh-CN": "PINCTRL 与 GPIO" },
                "slug": "dev/linux/drivers/pinctrl-gpio"
              },
              {
                "label": "UART",
                "slug": "dev/linux/drivers/uart"
              },
              {
                "label": "I2C",
                "slug": "dev/linux/drivers/i2c"
              },
              {
                "label": "SPI & DMA",
                "translations": { "zh-CN": "SPI 与 DMA" },
                "slug": "dev/linux/drivers/spi"
              }
            ]
          },
          {
            "label": "Drivers · Display & media",
            "translations": { "zh-CN": "驱动 · 显示与多媒体" },
            "collapsed": true,
            "items": [
              {
                "label": "Display (DE / TCON / DSI)",
                "translations": { "zh-CN": "显示 (DE / TCON / DSI)" },
                "slug": "dev/linux/drivers/display"
              },
              {
                "label": "G2D 2D acceleration",
                "translations": { "zh-CN": "G2D 2D 加速" },
                "slug": "dev/linux/drivers/g2d"
              },
              {
                "label": "VE video decoding",
                "translations": { "zh-CN": "VE 视频解码" },
                "slug": "dev/linux/drivers/vdec"
              }
            ]
          },
          {
            "label": "Drivers · Storage & USB",
            "translations": { "zh-CN": "驱动 · 存储与 USB" },
            "collapsed": true,
            "items": [
              {
                "label": "SPIF NOR flash",
                "translations": { "zh-CN": "SPIF NOR Flash" },
                "slug": "dev/linux/drivers/spif-nor"
              },
              {
                "label": "SMHC microSD",
                "translations": { "zh-CN": "SMHC microSD 卡" },
                "slug": "dev/linux/drivers/mmc"
              },
              {
                "label": "USB host & device",
                "translations": { "zh-CN": "USB 主机与设备" },
                "slug": "dev/linux/drivers/usb"
              }
            ]
          },
          {
            "label": "Boot & build components",
            "translations": { "zh-CN": "底层组件" },
            "collapsed": true,
            "items": [
              {
                "label": "OpenSBI firmware",
                "translations": { "zh-CN": "OpenSBI 固件" },
                "slug": "dev/linux/components/opensbi"
              },
              {
                "label": "SyterKit bootloader",
                "translations": { "zh-CN": "SyterKit 引导程序" },
                "slug": "dev/linux/components/syterkit"
              },
              {
                "label": "Buildroot external tree",
                "translations": { "zh-CN": "Buildroot 外部树" },
                "slug": "dev/linux/components/buildroot-external"
              }
            ]
          }
        ]
      },
      {
        "label": "Asterinas (RustSBI)",
        "collapsed": true,
        "items": [
          {
            "label": "Run prebuilt image",
            "translations": { "zh-CN": "运行预编译镜像" },
            "slug": "dev/asterinas/rustsbi-asterinas"
          },
          {
            "label": "Build from source",
            "translations": { "zh-CN": "从源码构建" },
            "slug": "dev/asterinas/asterinas-build"
          }
        ]
      },
      {
        "label": "UEFI (EDK II · EVB only)",
        "translations": { "zh-CN": "UEFI (EDK II · 仅 EVB)" },
        "collapsed": true,
        "items": [
          {
            "label": "Overview",
            "translations": { "zh-CN": "概览" },
            "slug": "dev/uefi"
          },
          {
            "label": "Building & running",
            "translations": { "zh-CN": "构建与运行" },
            "slug": "dev/uefi/build-run"
          },
          {
            "label": "Boot chain",
            "translations": { "zh-CN": "启动链" },
            "slug": "dev/uefi/boot-chain"
          },
          {
            "label": "Platform firmware",
            "translations": { "zh-CN": "平台固件" },
            "slug": "dev/uefi/platform"
          },
          {
            "label": "Graphics output",
            "translations": { "zh-CN": "图形输出" },
            "slug": "dev/uefi/display"
          },
          {
            "label": "Debugging",
            "translations": { "zh-CN": "调试" },
            "slug": "dev/uefi/debug"
          },
          {
            "label": "Status & known limits",
            "translations": { "zh-CN": "状态与已知限制" },
            "slug": "dev/uefi/limits"
          }
        ]
      }
    ]
  },
  {
    "label": "Reference",
    "translations": { "zh-CN": "参考" },
    "collapsed": false,
    "items": [
      {
        "label": "FAQ",
        "translations": { "zh-CN": "常见问题" },
        "slug": "faq"
      },
      {
        "label": "Contributing",
        "translations": { "zh-CN": "参与贡献" },
        "slug": "contributing"
      },
      {
        "label": "License",
        "translations": { "zh-CN": "许可证" },
        "slug": "license"
      }
    ]
  }
];
