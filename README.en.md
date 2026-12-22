# Dişli Atölyesi · Gear Workshop

[Türkçe](README.md) · **English** · [Release history](https://github.com/umt9/sw-involute-gear-calculator/releases) · [Roadmap](ROADMAP.md#english)

Gear Workshop is a standalone app for calculating gear dimensions and inspecting the results in a 2D drawing. Find the center distance between two shafts, estimate the module of an existing gear, or save designs to a local project library.

## Choose a version

| Platform or task | Version | Download or open |
| --- | --- | --- |
| Windows x64 | v3.5.0 · Stable | [Windows executable](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.5.0/Disli-Atolyesi-Windows-x64.exe) |
| Offline web app | v3.5.0 · Stable | [Single HTML file](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.5.0/Disli-Atolyesi-Web.html) |
| Try the calculator online | v3.5.0 · Live site | [Open in your browser](https://umt9.github.io/sw-involute-gear-calculator/) |
| Android 8.0 or later | v3.5.0 · Stable | [Android APK](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.5.0/Disli-Atolyesi-Android.apk) |
| Try planetary gears | v3.6.0 · Preview 4 | [Android test APK](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0-preview.4/Disli-Atolyesi-Android-360-Test.apk) · [All preview downloads](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0-preview.4) |

**[v3.5.0](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.5.0) is available on all platforms.** If the browser still shows the previous version, close all tabs running the app and reopen the site. The Windows executable is unsigned and runs without installation. Open the offline HTML file in a current version of Chrome or Edge. The Android preview installs alongside the stable app.

![The v3.5.0 web app showing a 20-tooth pinion, a 40-tooth gear, a 60 mm center distance and a 2:1 ratio](screenshots/gear-pair-350-en.png)

## Try a gear pair

In **Gear pair**, set the module to **2 mm** and the pressure angle to **20°**. Enter **20** pinion teeth and **40** gear teeth. Leave profile shift and backlash at zero.

| Result | Value |
| --- | --- |
| Pinion and gear pitch diameters | 40 mm and 80 mm |
| Center distance | 60 mm |
| Input speed divided by output speed | 2:1 |

For every two turns of the pinion, the gear turns once in the opposite direction. To try **Identify gear**, enter an outside diameter of 44 mm and 20 teeth. The estimated module is 2 mm for a standard full-depth external spur gear with zero profile shift. Wear and profile shift can affect the estimate.

## Work with projects

- **Windows** supports spur, helical, internal and bevel gears. Use the workshop tools to find a gear pair or compare two saved projects.
- **In the v3.5.0 library**, search for `REDUKTOR` to find a project named “Redüktör”. Check its dimensions, duplicate it or export it without replacing your open draft.
- **To transfer a project**, use a `.gearjob` file for supported external spur gear pairs and measurements. Open Windows-specific projects in the desktop app. Use CSV to share a table of results.
- **To back up your work**, export important projects before switching devices or browser profiles. If another tab changes a draft, save your edits to a file before closing the tab that reported the conflict.

## Planetary gears · Preview 4

In [Preview 4](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0-preview.4), the ring is fixed, the sun is the input and the carrier is the output. A 20-tooth sun, four 20-tooth planets and a 60-tooth ring give a **4:1** ratio. Check the required mounting space separately from the ring outside diameter. A 50 mm ring with 0.5 mm clearance on each side needs 51 mm of space.

The drawings show geometry. Load capacity, manufacturing tolerances and suitability for printing require separate checks. 3D models and STL/3MF export are not yet available.

## Source and tests

The app code on `main` matches the live site. The Android package and live site followed the initial release. Use [the matching source revision](https://github.com/umt9/sw-involute-gear-calculator/tree/247e1c12eebe84ac9a18d91f266451495462f4a1) to build them.

[v3.5.0 Windows and offline HTML source](https://github.com/umt9/sw-involute-gear-calculator/tree/v3.5.0) · [Preview 4 source](https://github.com/umt9/sw-involute-gear-calculator/tree/v3.6.0-preview.4) · [Development and testing (Turkish)](DEVELOPMENT.md) · [Android build guide](android/README.md) · [MIT license](LICENSE)
