# Dişli Atölyesi

**Türkçe** · [English](README.en.md) · [Sürüm geçmişi](https://github.com/umt9/sw-involute-gear-calculator/releases) · [Yol haritası](ROADMAP.md)

Dişli Atölyesi, dişli ölçülerini hesaplayıp sonuçları 2B çizim üzerinde inceleyebileceğiniz bağımsız bir uygulamadır. İki mil arasındaki mesafeyi hesaplayabilir, elinizdeki bir dişlinin modülünü tahmin edebilir ve farklı tasarımları proje kitaplığında saklayabilirsiniz.

## Hangi sürümü seçmeliyim?

| Kullanım | Sürüm | Bağlantı |
| --- | --- | --- |
| Windows x64 | v3.5.0 · Kararlı | [EXE’yi indir](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.5.0/Disli-Atolyesi-Windows-x64.exe) |
| Çevrimdışı web | v3.5.0 · Kararlı | [Tek HTML dosyasını indir](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.5.0/Disli-Atolyesi-Web.html) |
| Kurulum yapmadan denemek için | v3.5.0 · Canlı site | [Tarayıcıda aç](https://umt9.github.io/sw-involute-gear-calculator/) |
| Android 8.0 ve üzeri | v3.5.0 · Kararlı | [APK’yı indir](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.5.0/Disli-Atolyesi-Android.apk) |
| Planet sistemini denemek için | v3.6.0 · Önizleme 4 | [Android test APK’sı](https://github.com/umt9/sw-involute-gear-calculator/releases/download/v3.6.0-preview.4/Disli-Atolyesi-Android-360-Test.apk) · [Windows ve HTML dâhil tüm paketler](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0-preview.4) |

**[v3.5.0](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.5.0) tüm platformlarda kullanılabilir.** Tarayıcıda önceki sürüm açıksa uygulamanın tüm sekmelerini kapatıp siteyi yeniden açın. Windows uygulaması kurulum gerektirmez ve dijital imzası yoktur. HTML dosyasını güncel Chrome veya Edge ile açın. Android test uygulaması kararlı sürümden ayrı kurulur.

![v3.5.0 web sürümünde 20 ve 40 dişli iki çark, 60 mm merkez mesafesi ve 2:1 oran](screenshots/gear-pair-350-tr.png)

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
- **v3.5.0 kitaplığında** `REDUKTOR` aramasıyla “Redüktör” projesini bulun. Ölçü özetini kontrol edin, kopyasını oluşturun veya açık taslağı değiştirmeden dışa aktarın.
- **Cihaz değiştirirken** desteklenen dış düz dişli çiftlerini ve ölçüm kayıtlarını `.gearjob` dosyasıyla taşıyın. Windows’a özgü kayıtları Windows’ta açın. CSV dosyası hesap sonuçlarını paylaşmak içindir.
- **Yedek alırken** kayıtların cihazda ve tarayıcı profilinde tutulduğunu unutmayın. Başka bir sekme taslağı değiştirdiyse çakışma uyarısı veren sekmeyi kapatmadan önce girişlerinizi dosyaya kaydedin.

## Planet sistemi · Önizleme 4

[Önizlemede](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0-preview.4) halka sabit, güneş giriş, taşıyıcı çıkıştır. Güneş için 20, her planet için 20, halka için 60 diş ve dört planet seçildiğinde oran **4:1** olur. Halka dış çapını ve montaj için gereken alanı ayrı ayrı kontrol edin. Örneğin 50 mm dış çapa iki yanda 0,5 mm boşluk eklenince 51 mm alan gerekir.

Çizimler geometrik inceleme içindir. Yük kapasitesi, üretim toleransları ve baskıya uygunluk ayrıca değerlendirilmelidir. 3B model ve STL/3MF dışa aktarımı henüz sunulmuyor.

## Kaynak kodu ve testler

`main` dalındaki uygulama kodu canlı siteyle aynı sürümdedir. Android paketi ve canlı site sonradan eklendiği için [bu iki sürümün kaynak koduna](https://github.com/umt9/sw-involute-gear-calculator/tree/247e1c12eebe84ac9a18d91f266451495462f4a1) ayrı bir bağlantıdan ulaşabilirsiniz.

[v3.5.0 Windows ve HTML kaynak kodu](https://github.com/umt9/sw-involute-gear-calculator/tree/v3.5.0) · [Önizleme 4 kaynak kodu](https://github.com/umt9/sw-involute-gear-calculator/tree/v3.6.0-preview.4) · [Geliştirme ve testler](DEVELOPMENT.md) · [Android](android/README.md) · [MIT lisansı](LICENSE)
