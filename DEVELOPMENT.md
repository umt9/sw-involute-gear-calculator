# Dişli Atölyesi · Geliştirme ve testler

[Başlangıç](README.md) · [Android derleme kılavuzu](android/README.md) · [Sürüm geçmişi](https://github.com/umt9/sw-involute-gear-calculator/releases)

İndirdiğiniz sürümü incelemek için ilgili Git etiketini seçin. Uygulamanın bulunduğu `docs/` klasörü canlı siteye kaynak sağlar. Aşağıdaki komutları depo kökünden çalıştırın.

## Hesaplama varsayımları

- Dış düz dişli çiftinde profil kaydırması dengelidir (x₂ = −x₁). Merkez mesafesi değişmez. x₁ için geçerli aralık −0,5 ile 0,5’tir. Toplam çevresel boşluk j için her iki dişlinin bölüm dairesindeki diş kalınlığından j/2 çıkarılır.
- Modül 2 mm, diş sayıları 20 ve 40, x₁ = 0,2 ve j = 0,1 mm için diş üstü çapları 44,8 mm ve 83,2 mm’dir. Sıfır ayarlı çiftler v1, profil kaydırması veya boşluk içeren çiftler v2 kayıt biçimini kullanır.
- Diş sayısını binlik ayırıcı olmadan girin. Örneğin `1000` geçerlidir. Modül ve uzunluklar için virgül veya nokta kullanılabilir. Şema temsilidir ve kavrama oranı teoriktir.
- v3.5.0 web sürümünde Dişli Çifti ekranı 3 ile 10.000 arasında diş sayısı kabul eder. Şema 240 dişe kadar dişleri çizer. Daha büyük dişlilerde çaplar gösterilir. Windows’ta desteklenen aralık 3 ile 2.000 diştir. Basınç açısı 0°’den büyük ve 45°’den küçük olmalıdır.
- Ölçümde eşit uzaklıktaki standart modüllerden küçüğü önce listelenir. Dış düz dişli çifti aramasında çakışan yanaklar elenir. İç dişli düzeninde bu kontrol yalnızca pinyona uygulanır.
- Windows’un DXF çıktısı, dış düz dişlinin milimetre cinsinden kapalı referans konturudur. Kesici takımın oluşturduğu kök radyüsü, mil deliği ve kama yuvası ayrıca modellenmelidir.

## Ortak hesaplama motoru

Web ve Android, `docs/app.js` içindeki `spurLayout`, `contactSegment`, `spurGeometry` ve `hasFlankClearance` işlevlerini kullanır. Ortak sayısal ifadeleri değiştirdikten sonra `node shared/generate.js` ile Windows için C# karşılığını üretin. Üretilen dosyayı aynı değişikliğe ekleyin.

Yanakların uçta veya kökte sayısal olarak çakışmasını önlemek için ortak kontrol 10⁻¹² radyanlık bir eşik kullanır. Bu eşik üretim boşluğunu belirlemez.

## Derleme

Windows masaüstü uygulamasını [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) ile çalıştırabilirsiniz. Planet ve devir hesabı için Microsoft Edge WebView2 çalışma zamanı gerekir.

```powershell
dotnet run --project GearCalculator/GearCalculator.csproj -c Release
```

Android paketini yeniden üretmek için [APK derleme yönergelerini](android/README.md) izleyin. Windows için tek dosyalı sürüm oluşturma komutu aşağıdadır.

```powershell
dotnet publish GearCalculator/GearCalculator.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true
```

Web örneğini açmak için `docs/index.html` dosyasını bir tarayıcıda açın. Hesap testleri için Node.js kullanın. Çevrimdışı paket komutu için henüz var olmayan bir dosya adı seçin.

```sh
node shared/generate.js --check
node --test tests/*.test.js
node tools/package-web.cjs Disli-Atolyesi-Web.html
```

Windows'ta proje kökünden geometri, kayıt, arayüz ve platformlar arası aktarım kontrollerini çalıştırabilirsiniz. Son örnekte yeni bir geçici klasör kullanılır. Android paketini sınamak için `export-jobs.js` komutuna ikinci argüman olarak APK'dan çıkarılan `assets/app.js` yolunu verin. Bu kontrol dosya seçicinin JavaScript tarafını taklit eder. Gerçek cihazda dosya kaydetmeyi ayrıca kontrol edin.

```powershell
dotnet run --project tests/desktop/DesktopGeometry.csproj -c Release
$samples = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
node tests/export-jobs.js $samples
dotnet run --project tests/workshop/WorkshopTests.csproj -c Release -- $samples
dotnet run --project tests/windows/WindowsChecks.csproj -c Release -- $samples
```

Android aktarımını sınamak için ayrı bir klasörde iki örnek hazırlayın. Modülü 2 mm, basınç açısı 20° ve diş sayıları 20/40 olan çifti `pair-0.gearjob` adıyla kaydedin. 20 diş ve 44,08 ± 0,08 mm dış çap ölçümü için 2 mm modülü seçip sonucu `measurement.gearjob` adıyla kaydedin. WindowsChecks komutuna bu klasörün yolunu verin. WPF testi iki dosyayı karşılaştırma ekranında açar ve sonucu denetler. Windows dosya seçicisini otomatikleştirmez.

### Tekrarlanabilir çapraz test

Sabit başlangıç değeriyle 11.613 dişli çifti ve 2.006 ölçüm oluşturun. 45 çift profil sınırının iki yanını ve sınırın kendisini denetler. Altı ölçüm özellikle tolerans sınırlarını ve eşit uzaklıktaki adayları sınar. Windows motoru geçerli web kayıtlarını kendi dosya okuyucusuyla açar. İki tarafta profil reddi, çaplar, adım, oran, merkez mesafesi, oyulma uyarısı ve modül sıralaması karşılaştırılır. Sayısal fark sınırı, beklenen değerin mutlak değeri ile 1’in büyük olanının 10⁻¹⁰ katıdır.

```powershell
$cases = Join-Path ([IO.Path]::GetTempPath()) "$([guid]::NewGuid()).ndjson"
node tests/stress/cases.js $cases
dotnet run --project tests/stress/StressChecks.csproj -c Release -- $cases
```

Test ayrıca 80 aramada ilk 30 sonucu tam sıralamayla karşılaştırır, önizleme ve DXF konturlarının yönü ile çaplarını denetler. Performans değerleri makine yüküne göre değişir. Bellek ölçüsü işlem başına yönetilen bellek tahsisidir. Çizim örnekleri gerektiğinde üretilir. DXF, ekrandaki sadeleştirmeden bağımsız olarak yüksek çözünürlüklü dış profili kullanır.

## Yayın kontrolü

1. Kararlı sürüm için Windows x64 EXE, imzalı Android APK ve tek dosyalık HTML hazırlayın. Canlı sitenin önbellek sürümünü ve paket sürümlerini eşitleyin.
2. Android imzasını önceki kararlı APK ile karşılaştırın, sürüm kodunu artırın ve uygulamayı kaldırmadan güncellemeyi sınayın. Emülatör ve fiziksel cihaz sonuçlarını ayrı yazın.
3. Her paketi açın. 2 mm modül, 20° basınç açısı ve 20/40 diş ile bölüm çaplarının 40/80 mm, merkez mesafesinin 60 mm ve oranın 2:1 olduğunu doğrulayın. Önceki sürümden bir örnek kaydı içe ve dışa aktarın.
4. Sürüm sayfasında üç paketin indirme bağlantılarını ve SHA-256 özetlerini kontrol edin. Türkçe ve İngilizce belgelerdeki sürüm bilgilerini aynı anda güncelleyin.
5. Kararlı sürümde GitHub Pages yayınının tamamlanmasını bekleyin. Canlı sitede güncellemeyi, kayıtların korunduğunu ve çevrimdışı yeniden açılışı doğrulayın. Ön sürümlerde canlı siteyi değiştirmeyin.
