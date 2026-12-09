# Dişli Atölyesi for Android

The Android app packages the spur gear calculator from `docs/` and opens it offline. Its minimum Android version is 8.0 (API 26). Use **CSV indir** next to the calculation results to select a destination in the Android file picker.

The 1.0.2 release candidate updates the calculator for the WebView shipped with the Android 8.0 test image. See the [release notes](../CHANGELOG.md) for the candidate scope.

## Build on Windows

Install a JDK (17 or newer), Android SDK Platform 35, and Android SDK Build-Tools 35.0.0. Set `JAVA_HOME` and `ANDROID_HOME` to their installation directories. Generate a signing key once and store it outside the repository. Keep the same key to install updates over an existing installation.

```powershell
keytool -genkeypair -keystore <path-to-local-key.p12> -alias gearcalculator -keyalg RSA -keysize 3072 -validity 10000
./android/build.ps1 -OutputPath <path-to-output.apk> -KeyStore <path-to-local-key.p12>
```

The build verifies the APK signature and alignment. For automation, pass the signing passwords in `GEAR_APK_STORE_PASSWORD` and, if different, `GEAR_APK_KEY_PASSWORD`.
