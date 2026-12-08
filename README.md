# Dişli Atölyesi

Dişli geometrisini hesaplamak ve SOLIDWORKS için evolvent denklemleri hazırlamak üzere geliştirilmiş bir atölye aracı. Telefonda iki dış düz dişliyi birlikte inceleyebilir, Windows uygulamasında tek dişlinin geometrisi üzerinde çalışabilirsiniz.

**[Tarayıcıda hesapla](https://umt9.github.io/sw-involute-gear-calculator/) · [Sürümleri indir](https://github.com/umt9/sw-involute-gear-calculator/releases) · [Geliştirme planı](ROADMAP.md)**

[![Modül 2 ve 20/40 diş için çalışan web hesaplayıcısı](screenshots/gear-pair-web.png)](https://umt9.github.io/sw-involute-gear-calculator/)

## İndir veya aç

| Platform | İçerik | Bağlantı |
| --- | --- | --- |
| Android 8+ | Çevrimdışı dişli çifti hesabı, açık/koyu tema ve CSV kaydetme. Güncel Android System WebView gerekir. | [Android APK](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.1.1/Disli-Atolyesi-Android.apk) |
| Windows x64 | Tek dosyalı masaüstü uygulaması, SOLIDWORKS denklemleri, açık/koyu tema | [Windows EXE](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.1.1/Disli-Atolyesi-Windows-x64.exe) |
| Tarayıcı | Kurulum gerektirmeyen mobil ve masaüstü hesaplayıcı | [Canlı hesaplayıcı](https://umt9.github.io/sw-involute-gear-calculator/) |

## Düz dişli çiftini deneyin

1. Modülü **2 mm**, pinyonu **20 diş**, çarkı **40 diş** ve basınç açısını **20°** seçin.
2. Bölüm çapları **40 mm** ve **80 mm**, eksenler arası mesafe **60 mm**, oran **2** çıkar. Pinyon iki tur dönerken çark ters yönde bir tur döner.
3. Bir diş sayısını değiştirerek sonucu ve şemayı karşılaştırın. **CSV indir** girişleri, sonuçları ve varsa diş dibi oyulması uyarısını kaydeder.

Web hesabı, profil kaydırmasız ve standart tam diş yüksekliğine sahip dış düz dişliler içindir. Ekrandaki diş çizimi şematiktir. Verilen kavrama oranı teoriktir. [Geometri referansı](https://sdp-si.com/D815/D815-Technical-Section.pdf#page=35)

## Windows ve SOLIDWORKS

C# / WPF masaüstü uygulamasında düz, helisel, iç ve konik dişli seçenekleri, Türkçe ve İngilizce arayüz, geometrik önizleme ve SOLIDWORKS denklem çıktısı bulunur. Yayımlanan 3.1.1 sürümünün konik dişli hesabı 45° koni açısı varsayar.

### Windows 3.2.0 çalışma kopyası

- **Tek Dişli** ekranında basınç açısını, helis açısını veya konik dişlinin bölüm konisi açısını girin. Önizlemede ölçeği ve referans dairelerini açarak çapları inceleyin.
- **SOLIDWORKS** panelinden X/Y ifadelerini kopyalayın. Dış düz dişlide T1/T2 aralığı ve yanağı yerleştirme açısı da bulunur. **DXF dışa aktar** milimetre birimli, kapalı dış düz dişli konturu üretir. Kontur, kesici takım kök radyüsü, mil deliği ve kama yuvası için ayrı modelleme gerektiren bir CAD referansıdır.
- **Atölye Araçları** üzerinden ölçülen dış çap ve diş sayısından modül adaylarını bulun, hedef ölçü ve toleranslara göre dişli çifti seçin ve iki yerel `.gearjob` kaydını karşılaştırın.

Mevcut [v3.0.0 Windows x64 ZIP paketini](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.0.0/GearCalculator-v3.0.0-win-x64.zip) kullanıyorsanız paketin tamamını çıkarıp içindeki GearCalculator.exe dosyasını açın.

## Geliştirme

Windows masaüstü uygulamasını [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) ile çalıştırabilirsiniz.

```powershell
dotnet run --project GearCalculator/GearCalculator.csproj -c Release
```

Android paketini yeniden üretmek için [APK derleme yönergelerini](android/README.md) izleyin. Windows için tek dosyalı sürüm oluşturma komutu aşağıdadır.

```powershell
dotnet publish GearCalculator/GearCalculator.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true
```

Web örneğini açmak için `docs/index.html` dosyasını bir tarayıcıda açın. Hesap testleri için Node.js kullanın.

```sh
node --test tests/web-calculator.test.js
```

**English** · The Windows app calculates individual gear dimensions and generates parametric involute equations for SOLIDWORKS. The browser calculator compares a standard external spur gear pair, draws a schematic, and exports the inputs and dimensions as CSV. [Open the web calculator](https://umt9.github.io/sw-involute-gear-calculator/)
