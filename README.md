# EdgeBackCustomizer

<img src="screenshots/logo.png" width="96" alt="EdgeBackCustomizer Logo" />

LSPosed module for customizing the edge back gesture on AOSP / Pixel System UI (Android 12 and up), built on the modern libxposed API (102).

**Website:** https://cq61tech.github.io/EdgeBackCustomizer/

## Features

- **Back Pill Appearance:** Theme or custom HSL colors, dual-color gradients with angle control, opacity, outer glow, corner roundness, outline stroke, vertical offset, and independent size / width / height scaling.
- **Arrow Styling:** Adjustable arrow size and stroke thickness.
- **Gesture Zones & Haptics:** Active zone height (bottom percentage), independent left/right edge toggles, edge trigger width, and haptic feedback toggle.
- **Companion App:** Material 3 with Monet dynamic colors, custom accent color, AMOLED dark mode, floating dock, custom `.ttf`/`.otf` font import, JSON backup/restore, and 18 languages.

## Requirements

- Android 12 or newer (AOSP / Pixel System UI)
- Root (Magisk or KernelSU) with Zygisk
- LSPosed or Vector supporting libxposed API 102

## Setup

1. Install the APK and enable **EdgeBackCustomizer** in LSPosed.
2. In the module's scope, tick **System UI** (`com.android.systemui`) and **EdgeBackCustomizer** (`io.github.cq61tech.edgebackcustomizer`).
3. Restart System UI using the button inside the app (or reboot).

> Reinstalling the app with a different signature or migrating from the legacy `com.edgeback.customizer` package ID resets the LSPosed scope; re-enable the module after installing v0.8.0+.

## Screenshots

<p align="center">
  <img src="screenshots/1.png" width="200" alt="Home Screen" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="screenshots/2.png" width="200" alt="Customize Pill" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="screenshots/3.png" width="200" alt="Gesture Zones" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="screenshots/4.png" width="200" alt="Settings" />
</p>

## Build

Push to `main` and GitHub Actions compiles a shrunk universal release APK (no native libraries). Locally: `gradle :app:assembleRelease` (JDK 17).

Rounded variable fonts (Nunito, Quicksand, Fredoka — SIL Open Font License 1.1) are fetched automatically during CI builds from Google Fonts.

## License

MIT License — see [LICENSE](LICENSE).
