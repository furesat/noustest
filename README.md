# noustest

**Bana yapay zekâ tekilliğini hissettir**

Singra (24 Aralık 2026'ya kadar NOUS) için hazırlanmış, Türkçe ve Almanca dil desteği sunan statik tanıtım sitesi.

## Yapı
- `index.html`: Tek dosyada gömülü stil ve dil değiştirici içeren statik arayüz.
- `logo.svg`, `mark.svg` (küçük boyut), `icon.svg`, `icon.png`: Singra logosu. Bütün hâlleri uygulama deposunda, `nous/brand/` içinde.
- `netlify.toml`: Sıfır derleme (`publish = "."`), güvenlik başlıkları (`Permissions-Policy` dahil) ve HTML önbellek kuralları.
