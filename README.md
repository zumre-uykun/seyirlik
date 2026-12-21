# Seyirlik — Yerli ve Yabancı Dizi Rehberi

**Canlı site:** https://zumre-uykun.github.io/seyirlik/
**GitHub deposu:** https://github.com/zumre-uykun/seyirlik

| | |
|---|---|
| Ders | CEN303 Web Mobil Programlama — Final Projesi |
| Öğrenci | Zümre Uykun — 231401040 |
| Teknolojiler | Saf HTML5, CSS3, JavaScript (ES2020). Hiçbir framework veya kütüphane yok. |
| Harici kaynaklar | Google Fonts (Archivo, Source Sans 3), TVmaze API (anahtarsız) |

---

## 1. Projenin amacı

Seyirlik, IMDb'de en yüksek puanı alan **12 yerli ve 12 yabancı** diziyi bir araya getiren etkileşimli bir dizi rehberidir. Kullanıcı öne çıkan dizileri döngüde izleyebilir, "Bu akşam ne izlesem?" seçicisiyle kendisine rastgele dizi önerilmesini sağlayabilir, dizileri yerli/yabancı ve türe göre süzebilir, bir afişe tıklayarak ayrıntı penceresini açabilir ve beğendiklerini **izleme listesine** ekleyebilir. Dizi bilgileri projedeki `data/diziler.json` dosyasından gelir; **afişler ücretsiz ve anahtarsız TVmaze API'sinden canlı olarak** yüklenir. Listede olmayan bir dizi **Keşfet** sayfasında TVmaze kataloğunda aranabilir; **İletişim** sayfasındaki formla dizi önerisi gönderilebilir.

## 2. Sayfalar ve etkileşimler

| Sayfa | Dosya | Ne yapar? |
|---|---|---|
| Ana Sayfa | `index.html` | **Vitrin:** öne çıkan 6 dizi 7 saniyede bir değişir; önceki/sonraki okları, noktalar, durdur/oynat düğmesi, ilerleme çubuğu; fare üzerindeyken ya da klavye odağı içindeyken bekler, sekme arka plandayken durur. **Bu akşam ne izlesem?:** yapım (yerli/yabancı), tür ve en düşük IMDb puanı (kaydırıcı) seçilir; kısa bir "çark" animasyonundan sonra rastgele bir dizi önerilir, aynı dizi art arda gelmez. **Şeritler:** yabancı ve yerli zirve, yatay kaydırılabilir; ok düğmeleri başta/sonda pasifleşir. **Sayaçlar** ve **tür kartları**. |
| Diziler | `diziler.html` | 24 dizi "Yerli diziler" ve "Yabancı diziler" başlıklı iki grupta. Canlı arama (Türkçe karakter duyarsız: "sahsiyet" → "Şahsiyet"; ülkeye göre de aranır), Hepsi/Yerli/Yabancı seçimi, tür çipleri, sıralama, "Yalnızca listem" anahtarı, **ızgara/liste görünümü** (seçim hatırlanır), `/` tuşuyla aramaya atlama. Seçimler adres çubuğuna yazılır (`diziler.html?koken=yerli&tur=komedi`). |
| Keşfet | `kesfet.html` | TVmaze Search API ile canlı dizi araması: afiş, türler, yayın yılları, TVmaze puanı, kısa özet. Yükleniyor, hata (tekrar dene düğmesiyle), sonuç yok durumları; hızlı aramalar ve son 5 arama. |
| İletişim | `iletisim.html` | Dizi önerisi formu: HTML doğrulama nitelikleri + JavaScript doğrulaması, alan yanında hata mesajları, karakter sayacı, taslak kaydı, başarı mesajı. Konu "Dizi önerisi" seçilince "dizi adı" alanı açılır ve zorunlu olur. |

**Bütün sayfalarda ortak:** üst menü, menüde izleme listesindeki dizi sayısını gösteren **Listem** rozeti, koyu/açık tema düğmesi, alt bilgi.

**Detay penceresi (`<dialog>`):** Bir afişe tıklanınca açılır. Büyük afiş, yerli/yabancı ve tür rozetleri, yıllar, ülke, IMDb puanı çubuğu, özet, "Listeme ekle" ve "TVmaze'de ara" düğmeleri. ← → tuşlarıyla ya da Önceki/Sonraki düğmeleriyle aynı listedeki diziler arasında gezilir; Esc ya da dışarı tıklama ile kapanır.

**İzleme listesi ve bildirimler:** ♡ düğmesine basılınca dizi listeye eklenir, ekranın altında "Geri al" düğmeli bir bildirim çıkar. Liste değişince sayfadaki bütün kartlar, vitrin, detay penceresi ve menüdeki sayaç aynı anda güncellenir (`listedegisti` özel olayı).

### Afişler nasıl yükleniyor?

Afiş görselleri projeye **kopyalanmadı**; telifleri yapımcılara ait olduğu için depoda yer almazlar. Her kart önce Seyirlik'in kendi kapak tasarımıyla açılır (`img/yedek-afisler/`). Ardından `js/diziler.js`, TVmaze'ye dizinin adını sorar, **ilk yayın yılı da tutan** sonucu seçer (aynı adlı başka dizilerle karışmasın diye) ve afişi yükler. Bulunan adres 7 gün boyunca localStorage'da saklanır; sayfa tekrar açıldığında TVmaze'ye yeniden istek gitmez. İstekler sıraya konur (aynı anda en fazla 2). İnternet yoksa ya da TVmaze'de afiş yoksa özel kapak kalır. İstenirse `img/afisler/` klasörüne yerel bir afiş eklenip `data/diziler.json` içinde o dizinin `yerelAfis` alanına yolu yazılabilir; bu durumda o dizi için TVmaze'ye istek gönderilmez.

## 3. Klasör yapısı

```
seyirlik/
├── index.html            Ana sayfa (vitrin, dizi seçici, şeritler)
├── diziler.html          Dizi kataloğu (arama, filtre, ızgara/liste)
├── kesfet.html           TVmaze araması
├── iletisim.html         İletişim / dizi önerisi formu
├── README.md
├── css/
│   └── style.css         Tek stil dosyası
├── js/
│   ├── tema.js           Kayıtlı temayı sayfa çizilmeden uygular
│   ├── ortak.js          Menü, tema, localStorage, izleme listesi, öğe oluşturma, durum kutuları, bildirimler
│   ├── diziler.js        data/diziler.json okuma (fetch), TVmaze afişleri, afiş kartı, detay penceresi
│   ├── anasayfa.js       Vitrin, dizi seçici, şeritler, sayaçlar, tür kartları
│   ├── liste.js          Diziler sayfası: arama, filtre, sıralama, görünüm
│   ├── kesfet.js         TVmaze araması
│   ├── iletisim.js       Form doğrulama, taslak, gönderim
│   └── yedek-veri.js     Yalnızca file:// ile açılınca kullanılan yedek veri
├── data/
│   └── diziler.json      24 dizi (12 yerli, 12 yabancı) + 5 tür + IMDb kaynak notu
└── img/
    ├── logo.svg, favicon.svg
    ├── afisler/          İsteğe bağlı yerel afişler (BENIOKU.txt)
    ├── yedek-afisler/    Seyirlik'in kendi kapak tasarımları (SVG)
    └── ekran-goruntuleri/
```

## 4. Gereksinimlerin karşılandığı yerler

Satır numaraları teslim edilen dosyalara göredir.

### 4.1 HTML yapısı

| Gereksinim | Nerede? |
|---|---|
| En az 3 ayrı sayfa | 4 sayfa: `index.html`, `diziler.html`, `kesfet.html`, `iletisim.html` |
| Tüm sayfalarda ortak gezinme menüsü | Aynı `<nav class="ana-menu">` dört sayfada: index.html 34, diziler.html 34, kesfet.html 33, iletisim.html 33. satır. Bulunulan sayfa `aria-current="page"` ile işaretli: diziler.html 37. satır |
| Anlamsal etiketler | index.html: `<header>` 22, `<nav>` 34, `<main>` 56, `<section>` 57, `<footer>` 181. diziler.html: `<fieldset>/<legend>` 77. iletisim.html: `<aside>` 126, `<details>/<summary>` 135. Kartlar JS ile `<article>` olarak oluşturulur: js/diziler.js 252; gruplar `<section>`: js/liste.js 116; detay penceresi `<dialog>`: js/diziler.js 341. satır |
| `meta viewport` | Her sayfanın 5. satırı |
| Doğrulama nitelikli form | iletisim.html: `required` + `minlength="3"` 70, `type="email"` 76, `<select required>` 82, `minlength="20" maxlength="500"` 99, zorunlu onay kutusu 105. kesfet.html: `required minlength="2"` 69. index.html: `type="range" min max step` 111 |
| Görsellerde anlamlı `alt` | Logo 25. JS ile oluşturulan afişler: kapak tasarımı 230, TVmaze afişi gelince alt metin güncellenir 213, js/kesfet.js 96. Afişi olmayan sonuçlar için `role="img"` + `aria-label`: js/kesfet.js 129 |

### 4.2 CSS ve duyarlı tasarım

| Gereksinim | Nerede? |
|---|---|
| Tek harici stil dosyası | `css/style.css`; bağlantı her sayfanın 12. satırında. HTML'de `style=""` niteliği ya da `<style>` yok. |
| Flexbox | Üst bilgi `css/style.css` 554. satır, Yerli/Yabancı seçimi 402, çipler 446, araç çubuğu 1330, form 1959. satır |
| Grid | Vitrin 803, yatay şerit (`grid-auto-flow: column`) 1130, dizi ızgarası 1432, liste görünümü 1444, detay penceresi 1509, tür kartları 1755, alt bilgi 2129. satır |
| En az iki kırılma noktası | Mobil öncelikli, üç kırılma noktası: tablet `@media (min-width: 600px)` 2237, menü değişimi `768px` 2299, masaüstü `1024px` 2348. satır. Dizi ızgarası telefonda 2, tablette 4, masaüstünde 6 sütun. |
| Mobilde açılıp kapanan menü | CSS: kapalı menü 654, açık hâli 666, üç çizginin X'e dönüşmesi 641. JS: `js/ortak.js` 196. satır (Esc ile de kapanır) |
| CSS değişkenleri (`:root`) | `css/style.css` 26. satır; koyu tema aynı değişkenleri `.koyu-tema` içinde yeniden tanımlar 75. JS de değişken ayarlar: IMDb çubuğu `--oran` 409, vitrin arka planı `--vitrin-resim` 62 |
| Geçiş / animasyon | `--gecis` değişkeni 70, afiş kartı büyümesi 1201, menü açılması 663, vitrin solma geçişi 878, `@keyframes ilerle` (vitrin ilerleme çubuğu) 2202, `@keyframes belir-buyu` (detay penceresi, seçici sonucu) 2173, `@keyframes zipla` (Listem sayacı) 2196, `@keyframes don` (yükleniyor çarkı) 2184. `prefers-reduced-motion` desteği 2223. satır |
| `:hover` ve `:focus` | `:focus-visible` 168, düğme `:hover` 256, girdi `:focus` 359, afiş kartı `:hover, :focus-visible` 1212, radyo düğmesi odağı `:focus-visible + label` 440. satır |

### 4.3 JavaScript: DOM ve olaylar

| Gereksinim | Nerede? |
|---|---|
| Harici `.js` dosyaları, satır içi `onclick` yok | Bütün kod `js/` klasöründe; sayfalara `<script src>` ile bağlı (ör. index.html 15. satır). Hiçbir HTML dosyasında `onclick=` gibi satır içi olay niteliği yok. |
| `addEventListener` ile en az 3 farklı olay | **click**: `js/ortak.js` 166. satır; **submit**: `js/iletisim.js` 221, `js/anasayfa.js` 291; **input**: `js/liste.js` 192, kaydırıcı 287; **change**: `js/liste.js` 195; **keydown**: `/` kısayolu 226, detay penceresinde ← → 372; **mouseenter / mouseleave / focusin / focusout**: vitrin 175; **scroll**: şerit okları 337; **visibilitychange** 194; **reset** 218; **error** (afiş yüklenemezse) 98; özel olay **listedegisti** 76. satır |
| JSON'dan `createElement` ile dinamik içerik | Yardımcı `ogeOlustur` → `document.createElement`: `js/ortak.js` 85. satır. Afiş kartı 251, detay penceresi 317, vitrin 65, tür çipleri 44, yerli/yabancı grupları 114, bildirim 145. satır |
| Arama veya filtreleme | `js/liste.js` `listeyiCiz` 125. satır: yerli/yabancı 131, tür 132, metin araması 133, izleme listesi 134, sıralama 32. Dizi seçici filtresi: `js/anasayfa.js` 241. Türkçe karakter duyarsız arama: `js/diziler.js` 82. satır |
| `classList` ile görünüm değiştirme | Koyu tema 248; mobil menü 205; ızgara/liste görünümü `js/liste.js` 63; vitrin geçişi `js/anasayfa.js` 122; Listem sayacı zıplaması 191; form alanı göster/gizle `js/iletisim.js` 115. satır |

### 4.4 JavaScript: veri

| Gereksinim | Nerede? |
|---|---|
| `fetch` + `async/await` | Yerel JSON: `js/diziler.js` 27. satır (`await fetch` 29). Açık API (afişler): `js/diziler.js` 125. satır. Açık API (arama): `js/kesfet.js` 134. satır (`await fetch` 156). `response.ok` kontrolü ve 12 saniyelik zaman aşımı (`AbortController`) var. |
| Yükleniyor durumu ekranda | `durumGoster(..., 'yukleniyor', ...)`: `js/liste.js` 169, `js/anasayfa.js` 382, `js/kesfet.js` 152. satır. Dönen çark: `css/style.css` 1696. Afiş beklenirken kart soluk görünür 1182. |
| Hata durumu ekranda | "Tekrar dene" düğmeli hata kutusu: `js/ortak.js` 111. satır; kullanımları `js/liste.js` 183, `js/anasayfa.js` 400, `js/kesfet.js` 182. "Sonuç bulunamadı" durumu: `js/kesfet.js` 164, `js/liste.js` 158. satır |
| `localStorage` | Hepsi try/catch içindeki `Depo` nesnesiyle (`js/ortak.js` 26. satır): **izleme listesi** 57, **tema** 249, **ızgara/liste görünümü** 67, **form taslağı** 129 / geri yükleme 146, **son aramalar** 35, **afiş önbelleği** 113. satır |

### 4.5 JavaScript: form

| Gereksinim | Nerede? |
|---|---|
| Gönderimde JS doğrulaması (`preventDefault`) | `js/iletisim.js` `formuGonder` 168. satır, `olay.preventDefault()` 170. satır. Kurallar HTML niteliklerinden okunur (`required`, `minLength`, `maxLength`, `type="email"`): `alanHatasiBul` 44. satır. Ek kurallar: e-posta deseni 35, ad + soyad kontrolü 66. JS çalışıyorsa `form.noValidate = true` 215; JS kapalıysa tarayıcının kendi doğrulaması devrede kalır. |
| Hata mesajı ilgili alanın yanında | Her alanın altında `<p class="alan-hatasi" id="...Hata">` var (ör. iletisim.html 71. satır), alan `aria-describedby` ile ona bağlı. JS: `alaniGoster` 78. satır. Hatalı alan kırmızı çerçeve alır, ilk hatalı alana odaklanılır, formun altında "Gönderilemedi: 3 alanı düzeltmen gerekiyor." özeti çıkar. |
| Başarılı gönderimde geri bildirim | `js/iletisim.js` 196. satır: kullanıcının adı, konusu ve e-postasıyla kişiselleştirilmiş onay kutusu; form temizlenir, taslak silinir. Kutu: iletisim.html 119. satır |

### 4.6 Güvenli kodlama

| Gereksinim | Nerede? |
|---|---|
| Kullanıcı girdisi `textContent` ile | Projede **hiç `innerHTML` yok**. Bütün metinler `ogeOlustur` içinde `textContent` ile yazılır: `js/ortak.js` 91. satır. Kullanıcının yazdığı metnin ekrana döndüğü yerler: arama "sonuç yok" mesajı `js/liste.js` 154, Keşfet hata kutusu, form başarı mesajı `js/iletisim.js` 196. satır. Testte `<img src=x onerror=alert(1)>` yazıldığında metin olarak göründüğü doğrulandı. |
| Dış veriye karşı önlem | TVmaze'den gelen afiş adresi yalnızca `https://static.tvmaze.com/uploads/images/...` biçimindeyse kullanılır (16, 11); bağlantı yalnızca `https://www.tvmaze.com/shows/...` biçimindeyse oluşturulur (12). TVmaze özetlerindeki HTML etiketleri `DOMParser` ile ayrıştırılıp yalnızca düz metin alınır, `<script>` içerikleri atılır: `js/kesfet.js` 62. Dış bağlantılarda `rel="noopener noreferrer"`. |
| API anahtarı depoda yok | Kullanılan TVmaze API'si **anahtarsızdır**; depoda hiçbir anahtar, şifre ya da gizli bilgi yoktur. |

### 4.7 Kod yönetimi ve yayına alma

| Gereksinim | Nerede? |
|---|---|
| GitHub deposu, anlamlı commit'ler | https://github.com/zumre-uykun/seyirlik (commit geçmişi depoda) |
| Klasör yapısı `css/`, `js/`, `img/` | Bkz. 3. bölüm. Ayrıca veri için `data/`. Dosya ve fonksiyon adları Türkçe ve açıklayıcı (`afisKartiOlustur`, `formuGonder`, `listeyiCiz`, `tvmazeAfisiniBul`). |
| Yayına alma | GitHub Pages: https://zumre-uykun.github.io/seyirlik/ |

## 5. Erişilebilirlik

Klavyeyle tam kullanım (görünür odak çerçevesi, "İçeriğe geç" bağlantısı, `/` kısayolu, detay penceresinde ← → ve Esc), radyo grupları için `<fieldset>/<legend>`, düğmelerde `aria-pressed` / `aria-expanded`, değişen içerik için `aria-live`, vitrinde durdur düğmesi ve `prefers-reduced-motion` açıkken otomatik geçiş ile animasyonların kapanması.

## 6. Kullanılan veri kaynakları ve API

- **`data/diziler.json`** — Projeyle birlikte gelen 24 dizi ve 5 tür. Özetler bu proje için yazıldı. IMDb puanları kullanıcı oylarıyla değiştiği için yaklaşık değerlerdir: yabancı diziler IMDb Top 250 TV listesinden (https://www.imdb.com/chart/toptv/), yerli diziler Onedio'nun 19.09.2026 tarihli "IMDb Puanı En Yüksek 20 Yerli Dizi" derlemesinden alındı. Belgesel dizileri listeye alınmadı.
- **TVmaze API** — `https://api.tvmaze.com/search/shows?q=...` Ücretsiz, anahtar gerektirmez, tarayıcıdan doğrudan çağrılabilir. Hem Keşfet araması hem de dizi afişleri buradan gelir. Veriler CC BY-SA lisanslıdır; kaynak alt bilgide belirtilmiştir. Belgeler: https://www.tvmaze.com/api
- **Google Fonts** — Archivo (başlıklar) ve Source Sans 3 (metin).

## 7. Çalıştırma

- **Canlı adres:** yukarıdaki GitHub Pages bağlantısı.
- **Yerelde:** Klasörü VS Code ile açın, `index.html` üzerinde sağ tık → **Open with Live Server**.
- **Zip'ten çift tıklayarak (file://):** Tarayıcılar bu modda `fetch` ile yerel JSON okunmasına izin vermez. Site bunu algılar, `js/yedek-veri.js` dosyasındaki aynı veriyi yükler ve sayfada "yedek veri kullanılıyor" bilgisini gösterir. Böylece index.html doğrudan açıldığında da bütün etkileşimler çalışır. İnternet bağlantısı varsa afişler ve Keşfet araması bu modda da çalışır.

## 8. Test

Site Chromium tarayıcısında otomatik olarak test edildi (84 kontrol, hepsi geçti): 360 px, 768 px ve 1366 px genişlikte dört sayfanın hiçbirinde yatay kaydırma oluşmuyor; vitrin (önceki/sonraki, noktalar, durdur, otomatik geçiş), dizi seçici (filtre, art arda aynı dizi gelmemesi, uygun dizi yok mesajı), şerit okları, detay penceresi (← →, Esc, listeye ekleme, puan çubuğu), izleme listesi ve "Geri al" bildirimi, kartlar arası eşitleme, yerli/yabancı grupları, arama, tür çipleri, sıralama, ızgara/liste görünümü ve hatırlanması, `/` kısayolu, tema kalıcılığı, mobil menü, form doğrulaması ve taslak, TVmaze hata/boş sonuç durumları, aynı adlı dizide doğru yılın seçilmesi, afiş önbelleği, yerel afiş, hareket azaltma tercihi, veri dosyası 404 dönünce hata kutusu ve "Tekrar dene", file:// modu kontrol edildi. Tarayıcı konsolunda JavaScript hatası yok.

## 9. Ekran görüntüleri

> Not: Aşağıdaki görüntüler, TVmaze'ye erişimi olmayan bir test ortamında alındığı için afişlerin yerinde Seyirlik'in kendi kapak tasarımları görünüyor. Canlı sitede afişler TVmaze'den yüklenir.

**Masaüstü — vitrin**
![Ana sayfadaki vitrin: Breaking Bad öne çıkarılmış, IMDb puanı, özet ve düğmeler](img/ekran-goruntuleri/masaustu-ana-sayfa.png)

**Masaüstü — "Bu akşam ne izlesem?" seçicisi**
![Dizi seçici formu ve önerilen dizi kartı](img/ekran-goruntuleri/masaustu-dizi-secici.png)

**Masaüstü — yabancı dizilerde zirve şeridi**
![Yatay kaydırılabilir afiş şeridi](img/ekran-goruntuleri/masaustu-seritler.png)

**Masaüstü — dizi kataloğu**
![Araç çubuğu, tür çipleri ve Yerli diziler grubu](img/ekran-goruntuleri/masaustu-diziler.png)

**Masaüstü — detay penceresi**
![Şahsiyet dizisinin detay penceresi: IMDb çubuğu, özet ve düğmeler](img/ekran-goruntuleri/masaustu-detay-penceresi.png)

**Masaüstü — liste görünümü**
![Dizilerin özetleriyle birlikte satır satır gösterildiği liste görünümü](img/ekran-goruntuleri/masaustu-liste-gorunumu.png)

**Masaüstü — koyu tema, yalnızca yabancı diziler**
![Koyu temada yabancı diziler](img/ekran-goruntuleri/masaustu-koyu-tema.png)

**Masaüstü — form doğrulama hataları**
![İletişim formunda alanların altında kırmızı hata mesajları](img/ekran-goruntuleri/masaustu-form-hatalari.png)

**Masaüstü — Keşfet**
![TVmaze arama kutusu ve hızlı arama düğmeleri](img/ekran-goruntuleri/masaustu-kesfet.png)

**Tablet — dizi kataloğu (dört sütun)**
![Tablet genişliğinde dizi kataloğu](img/ekran-goruntuleri/tablet-diziler.png)

**Telefon**

| Ana sayfa | Menü açık | Katalog | Detay | Koyu tema | Form gönderildi |
|---|---|---|---|---|---|
| ![Telefonda vitrin](img/ekran-goruntuleri/telefon-ana-sayfa.png) | ![Telefonda açılmış menü](img/ekran-goruntuleri/telefon-menu-acik.png) | ![Telefonda iki sütunlu katalog](img/ekran-goruntuleri/telefon-diziler.png) | ![Telefonda detay penceresi](img/ekran-goruntuleri/telefon-detay-penceresi.png) | ![Telefonda koyu tema](img/ekran-goruntuleri/telefon-koyu-tema.png) | ![Telefonda başarı mesajı](img/ekran-goruntuleri/telefon-form-basarili.png) |

## 10. Yapay zekâ, şablon ve kaynak kullanımı beyanı

- **Hazır şablon:** Kullanılmadı. Tasarım ve kod bu proje için sıfırdan yazıldı.
- **Video / eğitim:** Ders slaytları (HTML, CSS, JavaScript, fetch/async-await, güvenlik konuları), MDN Web Docs ve W3Schools başvuru kaynağı olarak kullanıldı.
- **Yapay zekâ:** Projede Anthropic'in **Claude** yapay zekâ asistanı kullanıldı. Claude; final projesi yönergesini madde madde çıkardı, site planını ve arayüz tasarımını önerdi, HTML/CSS/JavaScript kodunun ilk sürümünü yazdı, IMDb puanlarını web aramasıyla derledi, kendi kapak tasarımlarını bir Python betiğiyle üretti, otomatik tarayıcı testlerini çalıştırdı, ekran görüntülerini aldı ve bu README'nin taslağını hazırladı.
- **Benim katkım:** _(Teslimden önce kendi cümlelerinle doldur. Örnek: konuyu ve dizileri seçtim, yerli/yabancı ayrımını ve etkileşimli arayüzü istedim, kodu satır satır okuyup ne yaptığını anladım, … değişikliklerini yaptım, siteyi telefonumda ve bilgisayarımda test ettim, GitHub deposunu kurup commit'leri yaptım ve GitHub Pages'te yayınladım.)_
