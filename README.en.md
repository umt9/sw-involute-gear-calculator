# Dişli Atölyesi · Gear Workshop

[Türkçe](README.md) · **English** · [Release history](https://github.com/umt9/sw-involute-gear-calculator/releases) · [Roadmap](ROADMAP.md#english)

Gear Workshop is a standalone app for calculating gear dimensions and inspecting the results in a 2D drawing. Find the center distance between two shafts, estimate the module of an existing gear, or save designs to a local project library.

## Choose a version

| Platform or task | Version | Download or open |
| --- | --- | --- |
| Windows x64 | v3.6.0 · Stable | [Windows executable](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0/Disli-Atolyesi-Windows-x64.exe) |
| Offline web app | v3.6.0 · Stable | [Single HTML file](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0/Disli-Atolyesi-Web.html) |
| Try the calculator online | v3.6.0 · Live site | [Open in your browser](https://umt9.github.io/sw-involute-gear-calculator/) |
| Android 8.0 or later | v3.6.0 · Stable | [Android APK](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0/Disli-Atolyesi-Android.apk) |

[Stable release and SHA-256 checksums](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0) · [Previous stable version](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.5.0)

The Windows executable is unsigned and uses the Microsoft Edge WebView2 Runtime. Open the offline HTML in Chrome or Edge. If the site still shows the previous version, close all app tabs and reopen the site. On Android, install over v3.5.0 to keep your projects. Export any projects you want to transfer from the separate preview app.

## Target ratios and speed

In the workshop speed calculator, enter 1,500 rpm at the input and 375 rpm at the output to get **4:1**. Send the target to the gear pair or planetary calculator. Lock the dimensions you need to keep and compare up to three suggestions. Check the deviation before applying an approximate ratio.

With the ring fixed, the sun drives the carrier. A 20-tooth sun, four 20-tooth planets and a 60-tooth ring give one carrier revolution for every four sun revolutions. Add clearance on both sides of the ring. A 50 mm outside diameter with 0.5 mm clearance on each side requires 51 mm and exceeds a 50 mm mounting limit.

![Planetary set with a 4:1 ratio, 47.75 mm outside diameter and 48.75 mm mounting space](screenshots/planet-360.png)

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
- **In the project library**, search for `REDUKTOR` to find a project named “Redüktör”. Check its dimensions, duplicate it or export it without replacing your open draft.
- **To transfer a project**, use a `.gearjob` file for supported external spur gear pairs and measurements. Open Windows-specific projects in the desktop app. Use CSV to share a table of results.
- **To back up your work**, export important projects before switching devices or browser profiles. If another tab changes a draft, save your edits to a file before closing the tab that reported the conflict.
- **Planetary projects** also use `.gearjob`. The file carries the applied dimensions. Target ratio and speed search preferences stay in the local project.

The drawings show geometry. Load capacity, manufacturing tolerances and suitability for printing require separate checks. 3D models and STL/3MF export are not yet available.

[v3.6.0 source](https://github.com/umt9/sw-involute-gear-calculator/tree/v3.6.0) · [Development and tests](DEVELOPMENT.md) · [Android](android/README.md) · [MIT license](LICENSE)
