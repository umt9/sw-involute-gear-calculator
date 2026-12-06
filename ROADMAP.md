# GearCalculator geliştirme planı

## İlk örnek · telefondan atölye hesabı

Modül, iki diş sayısı ve basınç açısıyla bir dış düz dişli çifti hesaplanır. Girişler ve sonuçlar aynı ekranda kalır. Şemadaki iki renk pinyon ile çarkı ayırır. Açık ve koyu temalarda ölçüler ve birimler aynı konumdadır. CSV, tekrar hesap yapmadan ölçüleri çalışma dosyasına taşır.

Referans örnek 2 mm modül, 20/40 diş ve 20° basınç açısıdır. Oran 2, eksen mesafesi 60 mm, teorik kavrama oranı yaklaşık 1,635 olmalıdır. Web testleri bu sonuçları, sınır durumlarını ve CSV biçimini denetler.

## Sonraki geliştirmeler

| Öncelik | Kullanıcının yapabileceği iş | Tamamlanma ölçütü |
| --- | --- | --- |
| 1 · Masaüstü hesabını güvenilir kıl | Geçersiz diş sayısını, şaft ölçüsünü veya uygunsuz açıyı ilgili alanda görebilmek | Kesirli diş sayısı ve geometrinin dışına taşan delik reddedilir. Helisel hesapta normal ve alın düzlemi değerleri ayrı gösterilir. Her dişli türünün kaynaklı referans hesabı testi geçer. |
| 2 · Hedef ölçüden çift seçmek | Atölyedeki sabit eksen mesafesi ve istenen devir oranı için uygun diş çiftlerini bulmak | Kullanıcı modülü, toleransı ve hedef oranı girer. Uyan tam sayı çiftleri, oran hatası ve mesafe farkıyla sıralanır. |
| 3 · Hesabı CAD’e aktarmak | Seçilen çifti CAD ortamında ölçüleriyle açmak | Evolvent yanakları ve kök bölgesi için varsayımlar raporda görünür. DXF, milimetre biriminde SOLIDWORKS’e geri alınarak ölçüler doğrulanır. |
| 4 · İş kayıtlarını karşılaştırmak | İki tasarımı kaydedip aynı tabloda karşılaştırmak | Kayıt yeniden açıldığında girişler, birimler ve hesap sürümü korunur. Yazdırılabilir rapor iki tasarımın farklarını gösterir. |

Önce referans hesaplarını genişletmek, ardından DXF geliştirmek önemli. Bugünkü şematik önizlemeyi doğrudan DXF olarak dışa aktarmak, kesilecek diş profilini yanlış temsil eder.
