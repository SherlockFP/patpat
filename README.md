# ❄️ PATPAT

**Kartopu ol, büyü, Yeti'den kaç!** Three.js ile yapılmış, telefonda oynanan dikey bir mobil oyun.

## ▶ Hemen oyna
- **GitHub Pages:** https://sherlockfp.github.io/patpat/
- **Render:** https://patpat.onrender.com/

Telefonda linki açman yeterli. Tam ekran için tarayıcı menüsünden "Ana ekrana ekle" seçebilirsin.

## Modlar
| Mod | Ne? |
|---|---|
| 🗺️ **MACERA** | 10 act ve 100 bölüm. Her act ayrı bir dünyada geçer: Karlı Zirve, Çam Ormanı, Yeşil Tepe, Kapadokya, Kasaba, Çöl, Buz Mağarası, Şeker Diyarı, Neon Gece, Volkan. Her act'in sonunda Yeti boss'u var. Her bölümde 3 yıldızlık hedef bulunur. |
| ∞ **YETİ RUSH** | Şerit değiştirerek Yeti'den kaç. Mavi kar topladıkça büyür, çarptıkça küçülürsün. Kıl payı geçişlerle çarpanı yükselt ve kendi rekorunu geç. |
| ⛰️ **ÇIĞ** | 40 dağda büyü, kapıları kır ve kasabalara ulaş. İkinci dağdan itibaren sağa veya sola yönelerek iki güçten birini seçebilirsin. |
| **KARTOPU ARENA** | Tek başına veya çevrim içi odada oyna. Küçük kartoplarını yutarak büyü ve liderliği ele geçir. |
| 🏔️ **GÜNÜN DAĞI** | Herkese aynı dağ çıkar, sonucu emoji ile paylaşabilirsin. |

## Kontroller
- **Sağa / sola kaydır:** şerit değiştir.
- **Yukarı kaydır:** zıpla.
- **Aşağı kaydır:** eğil, havadayken yere çakıl.
- **Çift dokun:** kızak kalkanı.
- **ÇIĞ modu** — Parmağını sürükleyerek yönlendir. Kar Darbesi dolunca yukarı kaydır, düğmeye dokun veya boşluk tuşuna bas.

## Pist ipuçları

- **Yeti Rush** ilk inişte şerit değiştirme, zıplama ve eğilmeyi parkurda öğretir. Her başarılı hareket 5 kar tanesi kazandırır. Sonraki inişlerde beş farklı açılış düzeni vardır.
- **Kutup Akımı** için yeşil halkalardan başlayıp altın halkayla biten üçlü sırayı takip et. Üçünü de geçersen 15 kar tanesi ve 5 saniye mıknatıs kazanırsın. Halkayı kaçırmak can götürmez.
- **Çığ** modunda karşılıklı güçlerin yalnız birini alabilirsin. 55 nesne yutunca Kar Darbesi dolar. Engellerin yanından kıl payı geçmek 10 nesne değerindedir. Darbe 1,8 saniye boyunca çekim alanını genişletir, darbelerden korur ve yakındaki büyük nesneleri ezmeyi kolaylaştırır. Kapılar için gereken boyu yine tutturmalısın.
- **Macera** yıldızları parkurdaki kar tanelerini sayar. Yeti'nin verdiği ödül parası toplama hedefine eklenmez.

## Özellikler
- **Parkur:** spiral inişler, loop'lar, tirbuşonlar, kayak atlayışı (slow-mo), half-pipe, buz tüneli, raylar, halatlar ve çöken buz köprüleri.
- **Engeller:** üstüne doğru gelen kar ezicileri, Yeti'nin attığı kayalar, ritme göre kayan duvarlar, rüzgar ve sis.
- **Dünyalar:** 14 dünya. Aralarında Kapadokya, İstanbul Boğazı, Ay (düşük yerçekimi) ve Korsan Koyu var.
- **Kostümler:** 35 top ve 12 iz, 4 nadirlik seviyesinde. Köfte, Simit, İznik Çinisi, Nazar Boncuğu, Kara Sıvı, Kızıl Kaos ve daha fazlası.
- **İlerleme:** günlük ödüller, 59 başarım, görev setleri ve ×30'a kadar çıkan çarpan, sürpriz kutular, PATPAT harf avı, gizli sürprizler.
- **Görünüm:** Normal, Çizgi Film, Piksel ve Kartpostal modları.

## Geliştirme
```bash
npm install
npm run dev          # yerel sunucu (telefondan aynı Wi-Fi ile açılabilir)
npm run check        # kamera, fizik, ses, arayüz, bölüm ve ekonomi kontrolleri
npm run test:e2e     # Windows ve Chromium headless shell, gerekirse CHROME_PATH ayarla
npm run build:pages  # docs/ klasörüne derler (GitHub Pages)
```
Mobil (Capacitor 8, Android/iOS) kurulumu için [MOBILE.md](MOBILE.md) dosyasına bak. Tasarım belgeleri: [DESIGN.md](DESIGN.md), [RUNNER.md](RUNNER.md), [TRACK_FEATURES.md](TRACK_FEATURES.md).

## Krediler
- 3D modeller: [Kenney](https://kenney.nl) (CC0).
- Ses efektleri: Kenney ve rubberduck (OpenGameArt) (CC0).
- Müzik, kod ve prosedürel içerik: PATPAT.
- Lilita One, Juan Montoreano. [SIL Open Font License 1.1](public/fonts/Lilita-One-OFL.txt).
