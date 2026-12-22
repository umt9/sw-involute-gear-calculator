# Dişli Atölyesi · Yol haritası

[Başlangıç](README.md) · [English](#english) · [Tüm sürümler](https://github.com/umt9/sw-involute-gear-calculator/releases)

Dişli Atölyesi’nin amacı, ölçüleri veya hedef oranı girerek bir dişli düzeni seçmenizi, hareketini incelemenizi ve tasarımı aynı uygulamada geliştirmenizi sağlamaktır.

## Yayın düzeni

Her kararlı sürümde Windows x64 EXE, Android APK, çevrimdışı HTML ve canlı site aynı sürüm numarasını taşır. Ön sürümlerin üç indirilebilir paketi GitHub Releases üzerinden sunulur. İnceleme tamamlanana kadar canlı site kararlı sürümde kalır.

## Yayımlanan sürümler

| Sürüm | Neler değişti? |
| --- | --- |
| [v3.3.0](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.3.0) | Dış düz dişli çiftlerinde ortak hesaplama motoru, dengeli profil kaydırma ve diş boşluğu. |
| [v3.4.0](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.4.0) | Windows ve web için açık ve koyu tema, yerel projeler, geri alma ve yineleme. |
| [v3.4.1](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.4.1) | Hasarlı kitaplıklardan sağlam kayıtları kurtarma ve Windows’ta daha düşük bellek kullanımı. |
| [v3.5.0](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.5.0) | Windows, Android, [canlı site](https://umt9.github.io/sw-involute-gear-calculator/) ve çevrimdışı web için proje arama, kopyalama, ölçü özeti, kaydı açmadan dışa aktarma ve çakışan kayıtları koruma. |

## v3.6.0 · İnceleme aşamasında

[Önizleme 4](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0-preview.4) Windows x64, çevrimdışı HTML ve Android test paketi olarak yayımlandı. Bu sürümde planet sistemi, hedef oran araması, ölçü kilitleri, montaj alanı kontrolü ve etkileşimli 2B çizimler denenebilir.

### Kararlı sürümden önce yapılacak kontroller

- Fiziksel bir Android cihazda dokunma, çizim dışındaki kaydırma ve dosya aktarımı.
- Üç platformda aynı girdilerle oran önerileri, kilitler ve uyarılar. Örnek kontrolde 20/20/60 diş ve dört planet ile güneşin dört turuna taşıyıcının bir turu karşılık gelmeli.
- Montaj sınırı aşıldığında son geçerli çizimin korunması. Örneğin 51 mm alan gerektiren bir düzen 50 mm sınırına sığmamalı.
- Arayüz geri bildirimlerinin değerlendirilmesi ve başka bir yazılıma bağımlılık izlenimi veren eski ifadelerin kaldırılması.

## v4.0.0 · Planlanan

v3.6 incelemesinden sonra 3B geometri, üretim toleransları ve dilimleme yazılımlarına aktarılabilen STL/3MF dosyaları üzerinde çalışılması planlanıyor. Bu özellikler mevcut paketlerde bulunmuyor.

## English

Stable releases share one version number across Windows x64, Android, offline HTML and the live site. Previews provide all three downloads on GitHub Releases while the live site stays on the stable version.

[Getting started](README.en.md) · [Release history](https://github.com/umt9/sw-involute-gear-calculator/releases)

| Status | Scope |
| --- | --- |
| [v3.3.0](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.3.0) | Shared spur gear calculations, balanced profile shift and backlash. |
| [v3.4.0](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.4.0) and [v3.4.1](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.4.1) | Themes, local projects, undo and redo, recovery of readable records and lower memory use on Windows. |
| [v3.5.0 · Stable](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.5.0) | Search, duplicate, inspect and export saved projects. Available on Windows, Android, the live site and as a single offline HTML file. |
| [v3.6.0 · Preview 4](https://github.com/umt9/sw-involute-gear-calculator/releases/tag/v3.6.0-preview.4) | Planetary gears, target ratios, locked dimensions, mounting space checks and interactive 2D drawings. |
| v4.0.0 · Planned | 3D geometry, manufacturing tolerances and STL/3MF export for slicers after the v3.6 review. |

Before the stable v3.6 release, we plan to check touch controls and file transfers on a physical Android device, compare results across platforms and review the interface. A 20/20/60 gear set with four planets should give a 4:1 ratio with the ring fixed. A design requiring 51 mm must be rejected when the limit is 50 mm, with the last valid drawing still visible.
