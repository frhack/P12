[![P12 — 160 mm enclosure with three viewing angles](assets/p12.jpg)](https://frhack.github.io/P12/?lang=en)

# P12

[Explore the case](https://frhack.github.io/P12/?lang=en) · [Italiano](README.it.md) · [Discuss the design](https://github.com/frhack/P12/issues)

P12 is a desktop enclosure for a Pico-ITX board. The two rear corners of the cube double as a stand. Both sit flush at 0°. Move the small wedge under the screen for 15°, or turn the case over and attach the large wedge to the rear for 30°. The electronics remain on the same frame throughout.

| [Segnale · 0°](https://frhack.github.io/P12/?lang=en&screen=off) | [Aurora · 15°](https://frhack.github.io/P12/?lang=en&color=aurora&angle=15) | [Laguna · 30°](https://frhack.github.io/P12/?lang=en&color=laguna&angle=30) |
| --- | --- | --- |
| ![Segnale](assets/segnale-0.webp) | ![Aurora](assets/aurora-15.webp) | ![Laguna](assets/laguna-30.webp) |

## Moving the wedges

[Open the 3D viewer](https://frhack.github.io/P12/?lang=en&view=3d) and drag to rotate. Select another angle to see the wedges change position. You can pause and scrub through the sequence. The animation shows how the parts move. The locking mechanism is still under development.

The [thermostat demo](https://frhack.github.io/P12/?lang=en&view=3d&screen=thermostat) matches the colours of the case and wedges. Tap − or + on the display or press Page Down or Page Up to adjust the setting in half-degree steps.

[![P12 on a desk at 15°](assets/room-15.webp)](https://frhack.github.io/P12/?lang=en&room=15#rooms)

Compare all nine finishes on a [shelf](https://frhack.github.io/P12/?lang=en#rooms), a [desk](https://frhack.github.io/P12/?lang=en&color=aurora&room=15#rooms) and a [coffee table](https://frhack.github.io/P12/?lang=en&color=laguna&room=30#rooms). The page and the 3D viewer share your selection.

## Inside the case

[![Exploded view of P12](assets/exploded.webp)](https://frhack.github.io/P12/?lang=en#inside)

| Part | Design dimensions and proposed hardware |
| --- | --- |
| Enclosure | 160 × 160 × 160 mm with both wedges in place |
| Board | 100 × 72 mm Pico-ITX on a 118 × 124 mm open frame |
| Reference platform | Intel Core Series 3 (Wildcat Lake) · [congatec conga-PC300](https://www.congatec.com/en/products/pico-itx/conga-pc300/) with an Intel Core 5 320. Fit and cooling still need to be tested in P12. |
| Front | 7.6″ square touchscreen, 135.36 mm active side, camera window |
| Audio | Two microphones spaced 104 mm apart and a 38 mm speaker with a front duct |
| Cooling | Finned heatsink, 60 mm fan and two sets of five through-slots |
| Power | External supply with a rear USB-C PD module |

**Design concept.** These are CAD renders. The board layout is indicative. The wedge locks, wiring, stability under touch, thermal performance and acoustics need testing on a physical prototype.

If you have a board in mind, [open an issue](https://github.com/frhack/P12/issues/new) with its dimensions, connector positions and cooling requirements. The most useful drawings show where the cables need to bend.

## About this repository

This repository publishes the presentation site in Italian and English. It contains rendered views and the website source. The 3D viewer uses simplified exterior surfaces that are accessible to the browser. CAD and fabrication files remain private. To preview, serve the repository root with `python3 -m http.server 8000`. Changes to `main` deploy through GitHub Pages.

The original design and presentation are shared for review. No reuse licence has been granted. [Space Grotesk](assets/space-grotesk-LICENSE.txt) and [IBM Plex Mono](assets/ibm-plex-mono-LICENSE.txt) retain their SIL Open Font licences.

The viewer includes [Three.js and OrbitControls](assets/three-LICENSE.txt). The room studies use CC0 textures from Poly Haven by Jenelle van Heerden, colormass and Rico Cilliers. The violin image is an AI-generated illustration inspired by a Stradivari.
