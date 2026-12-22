# Dişli Atölyesi

**Türkçe** · [English](README.en.md) · [Sürüm geçmişi](https://github.com/umt9/sw-involute-gear-calculator/releases) · [Yol haritası](ROADMAP.md)

Dişli Atölyesi, dişli ölçülerini hesaplayıp sonuçları 2B çizim üzerinde inceleyebileceğiniz bağımsız bir uygulamadır. İki mil arasındaki mesafeyi hesaplayabilir, elinizdeki bir dişlinin modülünü tahmin edebilir ve farklı tasarımları proje kitaplığında saklayabilirsiniz.

## Hangi sürümü seçmeliyim?

| Kullanım | Sürüm | Bağlantı |
| --- | --- | --- |
| Windows x64 | v3.6.0 · Kararlı | [EXE’yi indir](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0/Disli-Atolyesi-Windows-x64.exe) |
| Çevrimdışı web | v3.6.0 · Kararlı | [Tek HTML dosyasını indir](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0/Disli-Atolyesi-Web.html) |
| Kurulum yapmadan denemek için | v3.6.0 · Canlı site | [Tarayıcıda aç](https://umt9.github.io/sw-involute-gear-calculator/) |
| Android 8.0 ve üzeri | v3.6.0 · Kararlı | [APK’yı indir](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0/Disli-Atolyesi-Android.apk) |

[Kararlı sürüm ve SHA-256 özetleri](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0) · [Önceki kararlı sürüm](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.5.0)

Windows uygulaması dijital imza taşımaz ve Microsoft Edge WebView2 çalışma zamanını kullanır. Tek HTML dosyasını Chrome veya Edge ile açın. Sitede eski sürümü görüyorsanız uygulamanın tüm sekmelerini kapatıp yeniden açın. Android’de v3.5.0’ı kaldırmadan güncelleyebilirsiniz. Ayrı kurulan önizlemedeki projeleri taşımak için önce dosyaya aktarın.

## Hedef oran ve devir hesabı

**Atölye Araçları → Devir hesabı** ekranında 1.500 dev/dk giriş ve 375 dev/dk çıkış seçtiğinizde hedef **4:1** olur. Hedefi Dişli Çifti veya Planet Sistemi ekranına aktarın. Kilitlemek istediğiniz ölçüleri seçin ve en fazla üç öneriyi karşılaştırın. Yaklaşık bir oranı uygulamadan önce sapmasını kontrol edin.

**Planet Sistemi** ekranında halka sabit, güneş giriş, taşıyıcı çıkıştır. 20 dişli güneş, 20’şer dişli dört planet ve 60 dişli halka ile güneş dört tur döndüğünde taşıyıcı bir tur döner. Fiziksel dış çapa her iki yandaki boşluk eklenir. 50 mm dış çap ve iki yanda 0,5 mm boşluk için 51 mm gerekir. Bu düzen 50 mm montaj sınırına sığmaz.

![4:1 planet düzeni, 47,75 mm dış çap ve 48,75 mm montaj alanı](screenshots/planet-360.png)

## İlk hesabınızı yapın

**Dişli Çifti** ekranında modülü **2 mm**, basınç açısını **20°**, pinyonun diş sayısını **20**, çarkın diş sayısını **40** olarak girin. Profil kaydırmasını ve diş boşluğunu sıfırda bırakın.

| Sonuç | Değer |
| --- | --- |
| Pinyon ve çarkın bölüm çapları | 40 mm ve 80 mm |
| Eksenler arası mesafe | 60 mm |
| Giriş devrinin çıkış devrine oranı | 2:1 |

Pinyon iki tur döndüğünde çark ters yönde bir tur döner. **Ölçüden Tanı** ekranında ise 44 mm dış çap ve 20 diş için tahmini modül 2 mm’dir. Bu tahmin, standart diş yüksekliğine sahip, profil kaydırmasız bir dış düz dişli varsayar. Aşınma ve profil kaydırması sonucu etkileyebilir.

## Projelerle çalışın

- **Windows’ta** Tek Dişli ekranında düz, helisel, iç ve konik dişlileri inceleyin. Atölye Araçları ile dişli çifti arayın ve iki kaydı karşılaştırın.
- **Proje kitaplığında** `REDUKTOR` aramasıyla “Redüktör” projesini bulun. Ölçü özetini kontrol edin, kopyasını oluşturun veya açık taslağı değiştirmeden dışa aktarın.
- **Cihaz değiştirirken** desteklenen dış düz dişli çiftlerini ve ölçüm kayıtlarını `.gearjob` dosyasıyla taşıyın. Windows’a özgü kayıtları Windows’ta açın. CSV dosyası hesap sonuçlarını paylaşmak içindir.
- **Yedek alırken** kayıtların cihazda ve tarayıcı profilinde tutulduğunu unutmayın. Başka bir sekme taslağı değiştirdiyse çakışma uyarısı veren sekmeyi kapatmadan önce girişlerinizi dosyaya kaydedin.
- **Planet projeleri** için de `.gearjob` kullanın. Dosya uygulanan ölçüleri taşır. Hedef oran ve devir arama tercihleri yerel kayıtta kalır.

Çizimler geometrik inceleme içindir. Yük kapasitesi, üretim toleransları ve baskıya uygunluk ayrıca değerlendirilmelidir. 3B model ve STL/3MF dışa aktarımı henüz sunulmuyor.

[v3.6.0 kaynak kodu](https://github.com/umt9/sw-involute-gear-calculator/tree/v3.6.0) · [Geliştirme ve testler](DEVELOPMENT.md) · [Android](android/README.md) · [MIT lisansı](LICENSE)
