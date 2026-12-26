# noustest

**Bana yapay zekâ tekilliğini hissettir**

Singra'nın (24 Aralık 2026'ya kadar NOUS) Türkçe ve Almanca ana sayfası. Derleme yok; dosyalar olduğu gibi yayınlanır.

Sayfa tek bir düşüştür: kaydırdıkça kara deliğe yaklaşılır, ufuk geçilir, geride kalan evren tek bir noktaya küçülür. İki iplik (insan ve makine) o noktada birleşir ve nokta yazı imlecine dönüşür.

## Dosyalar
- `index.html`: yapı ve Almanca metin; Türkçe çeviriler data-tr alanlarında.
- `page.js`: dil geçişi; Almanca varsayılan. Bir metni değiştirirken `data-t` adıyla iki dili birlikte güncelle.
- `scene.js`: sahne. `WAY` tablosu kameranın her duraktaki yerini, açısını ve ışığını tutar; her sütun sayfadaki bir `data-stop` bölümüdür.
- `style.css`: tek yazı karakteri (Jost), siyah zemin, kart ve kutu yok.
- `still.jpg`, `still-tall.jpg`: WebGL yoksa veya "hareketi azalt" açıksa gösterilen sabit resim. Sahne değişirse yenilenmeli.
- `logo.svg`: logo. Ortadaki ışık insan; her halka bir öncekinden doğar, büyür ve soğur, hepsi aynı noktaya değer. `icon.svg` (sekme) ve `icon.png` (iPhone ana ekranı) aynı logonun siyah zeminli hâlidir. Bütün hâlleri uygulama deposunda, `nous/brand/` içinde.
- `halka.js`: sayfanın en altındaki logo dıştan gelen düze yakın çizgilerden oluşur; çizgiler tek noktada buluşup içe doğru halkalara kıvrılır. Logo ekrana girince oynar, "hareketi azalt" açıksa logo sabit durur. Kaynağı uygulama deposunda `nous/brand/efekt/`.
- `singra-helfer.js`: sağ alttaki Singra sohbeti. Dosya uygulama deposundan (`nous/src/site_widget/`) değiştirilmeden gelir; cevabı Furkan'ın Mac'indeki yerel model verir, konuşmalar Singra › İşler › Site sohbetleri sayfasındadır. Mac kapalıysa pencere bunu söyler ve e-posta adresini gösterir.
- `fonts/`: Jost, SIL Open Font License (`OFL.txt`). Dışarıdan yazı tipi yüklenmez.

- `netlify.toml`: başlıklar ve `/app` yönlendirmesi (Singra Online'ın kapısı).
- `funktionen/index.html`, `features.css`, `features.js`: Almanca ve Türkçe özellikler sayfası; ana sayfanın animasyonundan bağımsız.
