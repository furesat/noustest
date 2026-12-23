# noustest

Singra'nın Türkçe ve Almanca ana sayfası. Derleme yok; dosyalar olduğu gibi yayınlanır.

Sayfa tek bir düşüştür: kaydırdıkça kara deliğe yaklaşılır, ufuk geçilir, geride kalan evren tek bir noktaya küçülür. İki iplik (insan ve makine) o noktada birleşir ve nokta yazı imlecine dönüşür.

## Dosyalar
- `index.html`: yapı ve Türkçe metin.
- `page.js`: Almanca metin ve dil düğmesi. Bir metni değiştirirken `data-t` adıyla iki dili birlikte güncelle.
- `scene.js`: sahne. `WAY` tablosu kameranın her duraktaki yerini, açısını ve ışığını tutar; her sütun sayfadaki bir `data-stop` bölümüdür.
- `style.css`: tek yazı karakteri (Jost), siyah zemin, kart ve kutu yok.
- `still.jpg`, `still-tall.jpg`: WebGL yoksa veya "hareketi azalt" açıksa gösterilen sabit resim. Sahne değişirse yenilenmeli.
- `logo.svg`: logo. Yuvarlak yarı insan, altıgen yarı makine; ikisi aynı boşluğa oturur. `icon.svg` sekme, `icon.png` iPhone ana ekran simgesidir.
- `fonts/`: Jost, SIL Open Font License (`OFL.txt`). Dışarıdan yazı tipi yüklenmez.
