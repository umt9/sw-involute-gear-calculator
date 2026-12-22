# Dişli Atölyesi · Android

[Türkçe](../README.md) · [English](../README.en.md)

| Paket / Package | Sürüm / Version | İndir / Download |
| --- | --- | --- |
| Kararlı / Stable | [v3.5.0](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.5.0) | [APK](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.5.0/Disli-Atolyesi-Android.apk) |
| Test / Preview | [v3.6.0 Preview 4](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0-preview.4) | [Test APK](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0-preview.4/Disli-Atolyesi-Android-360-Test.apk) |

Android 8.0 veya üzeri ve güncel bir Android System WebView gerekir. v3.3.0’dan v3.5.0’a güncelleme Android emülatöründe (API 37) sınandı. Güncellemeden önce önemli projelerinizi `.gearjob` dosyası olarak dışa aktarın. Önizleme 4, kararlı Android sürümünden ayrı kurulur.

## Using the app

The Android app bundles the calculator from `docs/` for offline use. It requires Android 8.0 or later and an up-to-date Android System WebView. The stable app and Preview 4 can be installed side by side. Back up projects before updating a previous preview.

- **Gear pair** calculates the geometry of two external spur gears. Export the results as CSV.
- **Identify gear** suggests standard modules based on the outside diameter, tooth count and measurement tolerance.
- Use the Android document picker to save supported pairs and measurements as `.gearjob` files. On Windows, open them in the project comparison tool.
- **Preview 4** adds planetary gears and target ratios. Touch and scrolling were tested in an emulator. Physical device testing is still pending for this preview.

## Build on Windows

For the signed v3.5.0 APK, use [the Android source revision](https://github.com/umt9/sw-involute-gear-calculator/tree/247e1c12eebe84ac9a18d91f266451495462f4a1) (version code 12). The initial v3.5.0 tag predates the Android release. The upgrade from v3.3.0 was tested on an API 37 emulator. Physical device testing is pending. The preview APK uses a separate application ID. The build script uses the manifest in your checkout and your own signing key. A local build cannot update an official installation signed with a different key.

Install JDK 17 or later, Android SDK Platform 35 and Android SDK Build-Tools 35.0.0. Set `JAVA_HOME` and `ANDROID_HOME` to their installation directories. Run the following commands from the repository root in PowerShell. Generate the key only once and keep it outside the repository.

```powershell
$key = Join-Path $HOME 'gear-workshop-local.p12'
keytool -genkeypair -keystore $key -storetype PKCS12 -alias gearcalculator -keyalg RSA -keysize 3072 -validity 10000
```

For subsequent builds, reuse the same key.

```powershell
$key = Join-Path $HOME 'gear-workshop-local.p12'
./android/build.ps1 -OutputPath ./android/build/local.apk -KeyStore $key
```

The script checks the APK signature and alignment. For automated builds, use `GEAR_APK_STORE_PASSWORD` and, if needed, `GEAR_APK_KEY_PASSWORD`. Keep the signing key and passwords private.
