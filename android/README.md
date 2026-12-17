# Dişli Atölyesi for Android

The 3.4.0 Android source is pending device testing. The latest stable Android APK is v3.3.0. The v3.4.0 release covers Windows and web.

The Android app packages the workshop screens from `docs/` and opens them offline. It supports Android 8.0 and later with an up-to-date Android System WebView.

- **Dişli Çifti** calculates a pair and exports CSV.
- **Ölçüden Tanı** ranks module candidates from outside diameter, tooth count and measurement tolerance.
- **Windows kaydı** saves the current pair or the selected module candidate as `.gearjob` through the Android document picker. Open it under **Atölye Araçları → Kayıtları Karşılaştır** in Dişli Atölyesi 3.2.0 for Windows.

## Build on Windows

Install a JDK (17 or newer), Android SDK Platform 35, and Android SDK Build-Tools 35.0.0. Set `JAVA_HOME` and `ANDROID_HOME` to their installation directories. Generate a signing key once and store it outside the repository. Keep the same key to install updates over an existing installation.

```powershell
keytool -genkeypair -keystore <path-to-local-key.p12> -alias gearcalculator -keyalg RSA -keysize 3072 -validity 10000
./android/build.ps1 -OutputPath <path-to-output.apk> -KeyStore <path-to-local-key.p12>
```

The build verifies the APK signature and alignment. For automation, pass the signing passwords in `GEAR_APK_STORE_PASSWORD` and, if different, `GEAR_APK_KEY_PASSWORD`.
