# Dişli Atölyesi · özellik planı

**Önerilen amaç:** Atölyedeki bir ölçüyü veya tasarım hedefini, kontrol edilebilir dişli ölçülerine ve SOLIDWORKS’te kullanılabilecek geometriye dönüştürmek. Windows’taki **Tek Dişli** ve web ile Android’deki **Dişli Çifti** bu işin iki adımı.

## Mevcut uygulamada gördüklerimiz

- Windows’ta temel daireden SOLIDWORKS denklemleri üretiliyor. Görsel önizleme ise her dişi düz çizgi parçalarıyla gösteriyor. Modül, diş sayısı ve açı sonuçlarıyla çizimin varsayımlarını aynı yerde görmek zor.
- Windows’ta diş sayısı ondalıklı okunabiliyor, çizimde aşağı yuvarlanıyor. Örneğin 20,5 girişinde hesap ile çizim farklı diş sayılarını kullanabiliyor. Konik dişlide koni açısı 45° sabit.
- Telefonda çiftin iki diş sayısını önceden bilmek gerekiyor. CSV ile ölçüler taşınabiliyor. Windows tarafında aynı işi dosyadan açıp sürdürme akışı bulunmuyor.

## Birlikte seçilecek geliştirmeler

| Sıra | Özellik | Atölyede kullanım ve kabul örneği | Efor |
| --- | --- | --- | --- |
| 1 | Güvenilir hesap temeli | 20,5 diş girişinde tutarsız çizimi durdur. Normal ve alın düzlemindeki değerleri etiketle. Ortak bir dış düz dişli örneğinde Windows ve telefon aynı bölüm ve temel çaplarını vermeli. | Küçük–orta |
| 2A | Ölçülen dişliyi tanı | Dış çapı ve sayılan dişleri gir. Örneğin 44 mm ve 20 diş için, standart ve profil kaydırmasız dış düz dişli varsayımıyla 2 mm modül öner. Ölçüm toleransını ve aşınma/profil kaydırması belirsizliğini göster. | Orta |
| 2B | Sabit millere çift seç | Mil mesafesi, modül, hedef oran ve toleransı gir. 60 mm, 2 mm modül ve 2:1 oran için 20/40 çiftini bul. Alternatifleri mesafe ve oran hatasıyla sırala. | Orta |
| 3 | Telefondaki hesabı SOLIDWORKS’e taşı | Telefondan bir proje dosyası çıkar, Windows’ta aç, pinyonu veya çarkı seç. Birimleri, basınç açısını ve diş sayısını koruyarak denklemleri ve geçerli parametre aralığını kopyala. | Orta |
| 4 | Doğrulanmış CAD profili | İlk etapta yalnız standart dış düz dişli için evolvent yanak ve açıkça tanımlanmış kök geometrisi üret. DXF’yi SOLIDWORKS’e geri alıp kapalı konturu, birimi ve örnek çapları ölçerek doğrula. | Büyük |
| 5 | Atölye föyü ve karşılaştırma | İki adayı aynı tabloda karşılaştır. Seçilen çiftin girişlerini, varsayımlarını, çaplarını ve oranını tek sayfada yazdır. | Küçük–orta |

**Önerdiğim sıra:** Önce 1. Sonra en sık yapılan işe göre **2A veya 2B**, ardından seçilen işin sonucunu CAD’e taşıyan 3. DXF için doğrulanmış profil gerekir. Föy ve karşılaştırma, gerçek bir iş kaydında ihtiyaç görüldüğünde öne alınabilir.

Eforlar göreli tahmindir. Bu liste, birlikte karar vermek için hazırlanmış bir taslaktır.
