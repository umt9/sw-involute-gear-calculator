# Dişli Atölyesi

Dişli geometrisini hesaplamak ve SOLIDWORKS için evolvent denklemleri hazırlamak üzere geliştirilmiş bir atölye aracı. Telefonda iki dış düz dişliyi birlikte inceleyebilir, Windows uygulamasında tek dişlinin geometrisi üzerinde çalışabilirsiniz.

**[Tarayıcıda hesapla](https://umt9.github.io/sw-involute-gear-calculator/) · [Sürümleri indir](https://github.com/umt9/sw-involute-gear-calculator/releases) · [Geliştirme planı](ROADMAP.md)**

[![Modül 2 ve 20/40 diş için çalışan web hesaplayıcısı](screenshots/gear-pair-web.png)](https://umt9.github.io/sw-involute-gear-calculator/)

## İndir veya aç

| Platform | İçerik | Bağlantı |
| --- | --- | --- |
| Android 8+ (v3.3.0) | Çevrimdışı dişli çifti hesabı, açık/koyu tema ve CSV kaydetme. Güncel Android System WebView gerekir. | [Android APK](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.3.0/Disli-Atolyesi-Android.apk) |
| Windows x64 | Tek dosyalı masaüstü uygulaması, SOLIDWORKS denklemleri, açık/koyu tema | [Windows EXE](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.4.1/Disli-Atolyesi-Windows-x64.exe) |
| Tarayıcı | Kurulum gerektirmeyen mobil ve masaüstü hesaplayıcı | [Canlı hesaplayıcı](https://umt9.github.io/sw-involute-gear-calculator/) |

## Düz dişli çiftini deneyin

1. Modülü **2 mm**, pinyonu **20 diş**, çarkı **40 diş** ve basınç açısını **20°** seçin.
2. Bölüm çapları **40 mm** ve **80 mm**, eksenler arası mesafe **60 mm**, oran **2** çıkar. Pinyon iki tur dönerken çark ters yönde bir tur döner.
3. Bir diş sayısını değiştirerek sonucu ve şemayı karşılaştırın. **CSV indir** girişleri, sonuçları ve varsa diş dibi oyulması uyarısını kaydeder.

Dış düz çiftlerde profil kaydırması dengelidir (x₂ = −x₁). Merkez mesafesi sabit kalır. x₁ aralığı −0,5 ile 0,5 arasındadır. Toplam çevresel boşluk j, iki bölüm dairesindeki diş kalınlıklarından j/2 çıkarılarak uygulanır. Örneğin 20/40 çiftinde x₁=0,2 ve j=0,1 mm için tepe çapları 44,8 ve 83,2 mm olur. Bu ayarlar için kayıt biçimi v2 kullanılır. Sıfır ayarlı kayıtlar v1 biçimini korur. Ekrandaki diş çizimi şematiktir. Verilen kavrama oranı teoriktir. [Geometri referansı](https://sdp-si.com/D815/D815-Technical-Section.pdf#page=35)

## Windows ve SOLIDWORKS

C# / WPF masaüstü uygulamasında düz, helisel, iç ve konik dişli seçenekleri, Türkçe ve İngilizce arayüz, geometrik önizleme ve SOLIDWORKS denklem çıktısı bulunur. Yayımlanan 3.1.1 sürümünün konik dişli hesabı 45° koni açısı varsayar.

### 3.4.1 · Kayıt kurtarma ve çizim performansı

Windows ve web kitaplıklarında bir kayıt hasarlıysa okunabilen projeleri salt okunur açabilirsiniz. Ölçüm adaylarında geri al ve yinele düzeltildi. İngilizce CSV ve ayar etiketleri güncellendi. Windows büyük dişli profillerini daha az bellekle oluşturur. Android APK bu sürüme dahil değildir.

### 3.4.0 · Graphite ve yerel projeler

Bu sürüm Windows x64 ve web için yayımlandı. Android için son kararlı paket v3.3.0 olarak kalıyor.

- Windows’ta tek dosyalık EXE’yi ayrı bir klasöre indirip çalıştırın. Tek Dişli ve Atölye aynı yerel kitaplığı kullanır. Hesaplanmış projeleri A ve B olarak karşılaştırabilirsiniz. SOLIDWORKS denklemleri Gelişmiş bölümündedir.
- Web’de Projelerim ile adlandırılmış kayıt oluşturun. Taslaklar tarayıcının yerel depolamasında saklanır. Dil seçimi sayfayı yeniler. Uygulama ilk başarılı önbelleklemeden sonra çevrimdışı çalışır. İndirilen HTML tek başına açılabilir.
- Cihazlar arasında aktarım için .gearjob kullanın. Web, desteklenen dış düz dişli çiftlerini ve listelenen modül adaylarıyla eşleşen ölçümleri açar. Windows’a özgü diğer kayıtları masaüstünde açın.
- Windows EXE dosyası imzasızdır. Yayın dosyalarının SHA-256 özetleri SHA256SUMS.txt içindedir.

### 3.3.0 · Ortak hesaplama motoru

Dış düz dişli çiftinin hesap kaynağı `docs/app.js` içindeki `spurLayout`, `contactSegment`, `spurGeometry` ve `hasFlankClearance` fonksiyonlarıdır. Web ve Android bu kodu doğrudan kullanır. Windows için `node shared/generate.js` ile C# karşılığını üretin. Formülleri değiştirdiğinizde yalnızca bu fonksiyonlardaki ortak sayısal ifadeleri düzenleyin. Üretilen dosyayı da commit edin.

Yanakların uçta veya kökte sayısal olarak çakışmasını önlemek için ortak kontrol 10⁻¹² radyanlık bir eşik kullanır. Bu değer üretim boşluğunu belirlemez. Web testleri üretilen Windows dosyasının güncelliğini de denetler.

3.3.0 R3 kayıtlarını açar. Diğer dişli türleri ve CAD profili mevcut motoru kullanmaya devam eder.

### Kullanım

Windows EXE imzasızdır. Android uygulaması önceki yayınla aynı sertifikayı kullanır.

- Diş sayılarını ayırıcı olmadan yazın. Örneğin `1000` geçerlidir, `1.000` reddedilir. Modül ve ölçülerde virgül veya nokta kullanılabilir.
- Web ve Android'de **Dişli Çifti** ekranı 3–10000 dişi destekler. Şema 240 dişe kadar dişleri çizer. Daha büyük dişlilerde yalnızca çapları gösterir.
- **Ölçüden Tanı** ekranında dış çapı, diş sayısını ve toleransı girin. Önerilen modülü seçin. Her iki ekrandan **.gearjob indir** ile alınan `.gearjob` dosyasını Windows'ta **Atölye Araçları → Kayıtları Karşılaştır** ekranında açın. Windows için sınırlar 3–2000 diş ve 0° < α < 45° olup çakışan düz dişli profilleri kaydedilemez.

- **Tek Dişli** ekranında basınç açısını, helis açısını veya konik dişlinin bölüm konisi açısını girin. Önizlemede ölçeği ve referans dairelerini açarak çapları inceleyin.
- **SOLIDWORKS** panelinden X/Y ifadelerini kopyalayın. Dış düz dişlide T1/T2 aralığı ve yanağı yerleştirme açısı da bulunur. **DXF dışa aktar** milimetre birimli, kapalı dış düz dişli konturu üretir. Kontur, kesici takım kök radyüsü, mil deliği ve kama yuvası için ayrı modelleme gerektiren bir CAD referansıdır.
- **Atölye Araçları** üzerinden ölçülen dış çap ve diş sayısından modül adaylarını bulun, hedef ölçü ve toleranslara göre dişli çifti seçin ve iki yerel `.gearjob` kaydını karşılaştırın.
- Çift araması, seçilen basınç açısında yanakları çakışan dış düz dişlileri eler. İç dişli düzeninde bu kontrol yalnızca pinyona uygulanır. Sonuçlar nominal ölçülere dayanır. Yük taşıma ve diş girişimi ayrıca doğrulanmalıdır.
- Ölçüm kaydını açtığınızda beklenen çapla ölçülen çap arasındaki farkı ve tolerans kararını görürsünüz. Eşit uzaklıktaki standart modüllerde küçük modül önce listelenir.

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
node shared/generate.js --check
node --test tests/web-calculator.test.js
```

Windows'ta proje kökünden geometri, kayıt, arayüz ve platformlar arası aktarım kontrollerini çalıştırabilirsiniz. Son örnekte yeni bir geçici klasör kullanılır. Android paketini sınamak için `export-jobs.js` komutuna ikinci argüman olarak APK'dan çıkarılan `assets/app.js` yolunu verin. Bu kontrol dosya seçicinin JavaScript tarafını taklit eder. Gerçek cihazda dosya kaydetmeyi ayrıca kontrol edin.

```powershell
dotnet run --project tests/desktop/DesktopGeometry.csproj -c Release
$samples = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
node tests/export-jobs.js $samples
dotnet run --project tests/workshop/WorkshopTests.csproj -c Release -- $samples
dotnet run --project tests/windows/WindowsChecks.csproj -c Release -- $samples
```

Android aktarımını sınamak için m=2, 20° ve 20/40 dişli çiftini `pair-0.gearjob`, 20 dişli ve 44,08 ±0,08 mm ölçümü seçili modül 2 ile `measurement.gearjob` olarak ayrı bir klasöre alın. Son komutta bu klasörü kullanın. WPF testi iki dosyayı karşılaştırma ekranında açar ve sonucu denetler. Windows dosya seçicisini otomatikleştirmez.

### Tekrarlanabilir çapraz test

Sabit başlangıç değeriyle 11.613 dişli çifti ve 2.006 ölçüm oluşturun. 45 çift profil sınırının iki yanını ve sınırın kendisini denetler. Altı ölçüm özellikle tolerans sınırlarını ve eşit uzaklıktaki adayları sınar. Windows motoru geçerli web kayıtlarını kendi dosya okuyucusuyla açar. İki tarafta profil reddi, çaplar, adım, oran, merkez mesafesi, oyulma uyarısı ve modül sıralaması karşılaştırılır. Sayısal fark sınırı, beklenen değerin mutlak değeri ile 1’in büyük olanının 10⁻¹⁰ katıdır.

```powershell
$cases = Join-Path ([IO.Path]::GetTempPath()) "$([guid]::NewGuid()).ndjson"
node tests/stress/cases.js $cases
dotnet run --project tests/stress/StressChecks.csproj -c Release -- $cases
```

Test ayrıca 80 aramada ilk 30 sonucu tam sıralamayla karşılaştırır, önizleme ve CAD konturlarının yönü ile çaplarını denetler. Performans değerleri makine yüküne göre değişir. Bellek ölçüsü işlem başına yönetilen bellek tahsisidir. Çizim örnekleri gerektiğinde üretilir. DXF, ekrandaki sadeleştirmeden bağımsız olarak yüksek çözünürlüklü dış profili kullanır.

**English** · The Windows app calculates individual gear dimensions and generates parametric involute equations for SOLIDWORKS. The browser calculator compares a standard external spur gear pair, draws a schematic, and exports the inputs and dimensions as CSV. [Open the web calculator](https://umt9.github.io/sw-involute-gear-calculator/)
