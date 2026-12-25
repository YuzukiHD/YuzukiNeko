---
title: "3D-printed enclosures"
---

YuzukiNeko has two separate 3D-printed enclosures: one for a standalone core board, and one for the YuzukiCube-M base board. They have completely different dimensions and cutouts and are not interchangeable.

| Enclosure | Fits | File | License |
| --- | --- | --- | --- |
| Core board enclosure | Standalone YuzukiNeko core board | `YuzukiNeko_case.3mf` | CC BY-NC-SA, adapted from dj.santos |
| Base board enclosure | YuzukiCube-M base board | `3DShell_PCB2.zip` (top + bottom STL) | CC0 1.0 |

Both files are also linked in [Hardware downloads](download.md) alongside schematics, Gerbers, and BOMs.

## Core board enclosure

Download [`03_Shell_3D/YuzukiNeko_case.3mf`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/03_Shell_3D/YuzukiNeko_case.3mf), adapted from dj.santos's Raspberry Pi Pico case (BY-NC-SA).

### Previews

![Assembled enclosure, USB-C end](figures/assembled.webp)

![Assembled enclosure, microSD end](figures/tf_end.webp)

![Inside of the top shell](figures/inside.webp)

![Exploded view](figures/exploded.webp)

![Flat bottom shell with chamfered pin tips](figures/bottom_supports.webp)

![Symmetric side grip](figures/side_grip.webp)

### Printing notes

- Drop the `.3mf` straight into your slicer; the bottom shell sits flat with chamfered cutouts and normally prints without supports.
- Check alignment with the USB-C and microSD openings with a dry fit before snapping the shell shut.

## Base board enclosure

The base board enclosure comes from the YuzukiCube-M V1.0 design. [`3DShell_PCB2.zip`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_PCB2.zip) contains both the top (`3DShell_3DShell_PCB2_T.stl`) and bottom (`3DShell_3DShell_PCB2_B.stl`) halves; the bottom half is also available standalone as [`3DShell_3DShell_PCB2_B.stl`](https://github.com/YuzukiHD/YuzukiNeko/blob/main/04_BaseBoard/V1.0/04_3D/3DShell_3DShell_PCB2_B.stl).

There are no preview photos for the base board shell in the repository yet—inspect orientation in your slicer before printing and dry-fit both halves. The core board case will not fit the base board because the module is soldered onto a larger carrier with perimeter connectors.

## Licensing

The core board enclosure derives from a **CC BY-NC-SA** design—follow its attribution, non-commercial, and share-alike terms (it is not CC0). The base board enclosure lives under `04_BaseBoard/V1.0/` and follows the hardware design's **CC0 1.0** license.
