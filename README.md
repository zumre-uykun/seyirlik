# Seyirlik — Dizi ve Film Rehberi

**Canlı site:** https://zumre-uykun.github.io/seyirlik/
**GitHub deposu:** https://github.com/zumre-uykun/seyirlik

| | |
|---|---|
| Ders | CEN303 Web Mobil Programlama — Final Projesi |
| Öğrenci | Zümre Uykun — 231401040 |
| Teknolojiler | Saf HTML5, CSS3, JavaScript (ES2020). Hiçbir framework veya kütüphane yok. |
| Harici kaynaklar | Google Fonts (Archivo, Source Sans 3), TVmaze API ve Wikipedia API (ikisi de anahtarsız) |

---

## 1. Projenin amacı

Seyirlik; IMDb'de en yüksek puanı alan yerli ve yabancı dizileri, **filmleri** (Christopher Nolan filmleri, Pixar/DreamWorks animasyonları, Miyazaki ve Shinkai animeleri) ve klasik **anime** dizilerini bir araya getiren etkileşimli bir rehberdir: toplam **60 yapım (33 dizi, 27 film), 10 tür**. Kullanıcı öne çıkan yapımları döngüde izleyebilir, "Bu akşam ne izlesem?" seçicisiyle kendisine rastgele öneri alabilir, kataloğu dizi/film, yerli/yabancı ve türe göre süzebilir, bir afişe tıklayarak ayrıntı penceresini açabilir ve beğendiklerini **izleme listesine** ekleyebilir. Bilgiler projedeki `data/diziler.json` dosyasından gelir; **afişler iki ücretsiz ve anahtarsız API'den canlı olarak** yüklenir: dizilerde TVmaze, filmlerde Wikipedia. Listede olmayan bir dizi **Keşfet** sayfasında TVmaze kataloğunda aranabilir; **İletişim** sayfasındaki formla dizi ya da film önerisi gönderilebilir.

## 2. Sayfalar ve etkileşimler

| Sayfa | Dosya | Ne yapar? |
|---|---|---|
| Ana Sayfa | `index.html` | **Vitrin:** öne çıkan 6 yapım (yabancı dizi, yerli dizi ve film zirvesinden ikişer) 7 saniyede bir değişir; önceki/sonraki okları, noktalar, durdur/oynat düğmesi, ilerleme çubuğu; fare üzerindeyken ya da klavye odağı içindeyken bekler, sekme arka plandayken durur. **Bu akşam ne izlesem?:** biçim (dizi/film), yapım (yerli/yabancı), tür ve en düşük IMDb puanı (kaydırıcı) seçilir; kısa bir "çark" animasyonundan sonra rastgele bir öneri gelir, aynı yapım art arda gelmez. **Şeritler:** yabancı diziler, yerli diziler, filmler ve anime (film + dizi), hepsi IMDb puanına göre sıralı; yatay kaydırılabilir; ok düğmeleri başta/sonda pasifleşir. **Sayaçlar** ve **tür kartları**. |
| Dizi & Film | `diziler.html` | 60 yapım "Yerli diziler", "Yabancı diziler" ve "Yabancı filmler" başlıklı gruplarda. Canlı arama (Türkçe karakter duyarsız: "sahsiyet" → "Şahsiyet"; ülke, yönetmen ve türe göre de aranır, ör. "nolan", "miyazaki"), Hepsi/Dizi/Film ve Hepsi/Yerli/Yabancı seçimleri, 10 tür çipi, sıralama, "Yalnızca listem" anahtarı, **ızgara/liste görünümü** (seçim hatırlanır), `/` tuşuyla aramaya atlama. Seçimler adres çubuğuna yazılır (`diziler.html?bicim=film&tur=anime`). |
| Keşfet | `kesfet.html` | TVmaze Search API ile canlı dizi araması (TVmaze yalnızca dizileri kapsar): afiş, türler, yayın yılları, TVmaze puanı, kısa özet. Yükleniyor, hata (tekrar dene düğmesiyle), sonuç yok durumları; hızlı aramalar ve son 5 arama. |
| İletişim | `iletisim.html` | Dizi ya da film önerisi formu: HTML doğrulama nitelikleri + JavaScript doğrulaması, alan yanında hata mesajları, karakter sayacı, taslak kaydı, başarı mesajı. Konu "Dizi ya da film önerisi" seçilince ad alanı açılır ve zorunlu olur. |

**Bütün sayfalarda ortak:** üst menü, menüde izleme listesindeki yapım sayısını gösteren **Listem** rozeti, koyu/açık tema düğmesi, alt bilgi.

**Detay penceresi (`<dialog>`):** Bir afişe tıklanınca açılır. Büyük afiş, "Yabancı film" / "Yerli dizi" gibi rozetler, tür, yıllar, ülke, filmlerde yönetmen, IMDb puanı çubuğu, özet, "Listeme ekle" ve (dizilerde) "TVmaze'de ara" düğmeleri. ← → tuşlarıyla ya da Önceki/Sonraki düğmeleriyle aynı listedeki yapımlar arasında gezilir; Esc ya da dışarı tıklama ile kapanır.

**İzleme listesi ve bildirimler:** ♡ düğmesine basılınca yapım listeye eklenir, ekranın altında "Geri al" düğmeli bir bildirim çıkar. Liste değişince sayfadaki bütün kartlar, vitrin, detay penceresi ve menüdeki sayaç aynı anda güncellenir (`listedegisti` özel olayı).

### Afişler nasıl yükleniyor?

Afiş görselleri projeye **kopyalanmadı**; telifleri yapımcılara ait olduğu için depoda yer almazlar. Her kart önce Seyirlik'in kendi kapak tasarımıyla açılır (`img/yedek-afisler/`). Ardından gerçek afiş iki kaynaktan aranır. **Dizilerde** `js/diziler.js`, TVmaze'ye dizinin adını sorar, **ilk yayın yılı da tutan** sonucu seçer (aynı adlı başka dizilerle karışmasın diye) ve afişi yükler. **Filmlerde** (TVmaze filmleri kapsamaz) ve TVmaze'de afişi olmayan dizilerde (ör. Ezel) Wikipedia'nın anahtarsız MediaWiki API'sine (`prop=pageimages`) o yapımın maddesi sorulur; maddenin ana görseli, yani afiş kullanılır. Hangi maddeye bakılacağı `data/diziler.json` içindeki `vikipediSayfasi` alanında yazar (ör. `en:Inception`). Bulunan adresler 7 gün boyunca localStorage'da saklanır; sayfa tekrar açıldığında yeniden istek gitmez. Sunucuları yormamak için: afişler yalnızca kart ekrana yaklaşınca istenir (`IntersectionObserver`, 387); TVmaze istekleri sıraya konur (aynı anda en fazla 2); Wikipedia'ya her film için ayrı istek atılmaz, kısa sürede gelen istekler toplanıp **tek istekte en fazla 50 madde** sorulur (247). Wikimedia çok sık istek gelen adreslere geçici olarak "429 Too many requests" cevabı verebilir; bu durumda ya da internet yoksa, afiş bulunamazsa özel kapak kalır ve site çalışmaya devam eder. İstenirse `img/afisler/` klasörüne yerel bir afiş eklenip `data/diziler.json` içinde o yapımın `yerelAfis` alanına yolu yazılabilir (filmler dahil); bu durumda o yapım için hiçbir API'ye istek gönderilmez.

## 3. Klasör yapısı

```
seyirlik/
├── index.html            Ana sayfa (vitrin, seçici, şeritler)
├── diziler.html          Dizi ve film kataloğu (arama, filtre, ızgara/liste)
├── kesfet.html           TVmaze araması
├── iletisim.html         İletişim / öneri formu
├── README.md
├── css/
│   └── style.css         Tek stil dosyası
├── js/
│   ├── tema.js           Kayıtlı temayı sayfa çizilmeden uygular
│   ├── ortak.js          Menü, tema, localStorage, izleme listesi, öğe oluşturma, durum kutuları, bildirimler
│   ├── diziler.js        data/diziler.json okuma (fetch), TVmaze ve Wikipedia afişleri, afiş kartı, detay penceresi
│   ├── anasayfa.js       Vitrin, seçici, dört şerit, sayaçlar, tür kartları
│   ├── liste.js          Dizi & Film sayfası: arama, filtre, sıralama, görünüm
│   ├── kesfet.js         TVmaze araması
│   ├── iletisim.js       Form doğrulama, taslak, gönderim
│   └── yedek-veri.js     Yalnızca file:// ile açılınca kullanılan yedek veri
├── data/
│   └── diziler.json      60 yapım (33 dizi, 27 film) + 10 tür + IMDb kaynak notu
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
| Anlamsal etiketler | index.html: `<header>` 22, `<nav>` 34, `<main>` 56, `<section>` 57, `<footer>` 226. diziler.html: `<fieldset>/<legend>` 77. iletisim.html: `<aside>` 126, `<details>/<summary>` 135. Kartlar JS ile `<article>` olarak oluşturulur: js/diziler.js 432; gruplar `<section>`: js/liste.js 131; detay penceresi `<dialog>`: js/diziler.js 528. satır |
| `meta viewport` | Her sayfanın 5. satırı |
| Doğrulama nitelikli form | iletisim.html: `required` + `minlength="3"` 70, `type="email"` 76, `<select required>` 82, `minlength="20" maxlength="500"` 99, zorunlu onay kutusu 105. kesfet.html: `required minlength="2"` 69. index.html: `type="range" min max step` 122 |
| Görsellerde anlamlı `alt` | Logo 25. JS ile oluşturulan afişler: kapak tasarımı 405, gerçek afiş gelince alt metin "… filminin/dizisinin afişi" olarak güncellenir 371, js/kesfet.js 96. Afişi olmayan sonuçlar için `role="img"` + `aria-label`: js/kesfet.js 129 |

### 4.2 CSS ve duyarlı tasarım

| Gereksinim | Nerede? |
|---|---|
| Tek harici stil dosyası | `css/style.css`; bağlantı her sayfanın 12. satırında. HTML'de `style=""` niteliği ya da `<style>` yok. |
| Flexbox | Üst bilgi `css/style.css` 554. satır, Yerli/Yabancı seçimi 402, çipler 446, araç çubuğu 1330, form 1959. satır |
| Grid | Vitrin 803, yatay şerit (`grid-auto-flow: column`) 1130, dizi ızgarası 1432, liste görünümü 1444, detay penceresi 1509, tür kartları 1755, alt bilgi 2129. satır |
| En az iki kırılma noktası | Mobil öncelikli, üç kırılma noktası: tablet `@media (min-width: 600px)` 2237, menü değişimi `768px` 2299, masaüstü `1024px` 2348. satır. Dizi ızgarası telefonda 2, tablette 4, masaüstünde 6 sütun. |
| Mobilde açılıp kapanan menü | CSS: kapalı menü 654, açık hâli 666, üç çizginin X'e dönüşmesi 641. JS: `js/ortak.js` 196. satır (Esc ile de kapanır) |
| CSS değişkenleri (`:root`) | `css/style.css` 26. satır; koyu tema aynı değişkenleri `.koyu-tema` içinde yeniden tanımlar 75. JS de değişken ayarlar: IMDb çubuğu `--oran` 596, vitrin arka planı `--vitrin-resim` 73 |
| Geçiş / animasyon | `--gecis` değişkeni 70, afiş kartı büyümesi 1201, menü açılması 663, vitrin solma geçişi 878, `@keyframes ilerle` (vitrin ilerleme çubuğu) 2202, `@keyframes belir-buyu` (detay penceresi, seçici sonucu) 2173, `@keyframes zipla` (Listem sayacı) 2196, `@keyframes don` (yükleniyor çarkı) 2184. `prefers-reduced-motion` desteği 2223. satır |
| `:hover` ve `:focus` | `:focus-visible` 168, düğme `:hover` 256, girdi `:focus` 359, afiş kartı `:hover, :focus-visible` 1212, radyo düğmesi odağı `:focus-visible + label` 440. satır |

### 4.3 JavaScript: DOM ve olaylar

| Gereksinim | Nerede? |
|---|---|
| Harici `.js` dosyaları, satır içi `onclick` yok | Bütün kod `js/` klasöründe; sayfalara `<script src>` ile bağlı (ör. index.html 15. satır). Hiçbir HTML dosyasında `onclick=` gibi satır içi olay niteliği yok. |
| `addEventListener` ile en az 3 farklı olay | **click**: `js/ortak.js` 166. satır; **submit**: `js/iletisim.js` 221, `js/anasayfa.js` 304; **input**: `js/liste.js` 209, kaydırıcı 300; **change**: `js/liste.js` dizi/film 212, yerli/yabancı 213; **keydown**: `/` kısayolu 244, detay penceresinde ← → 559; **mouseenter / mouseleave / focusin / focusout**: vitrin 186; **scroll**: şerit okları 352; **visibilitychange** 205; **reset** 236; **error** (afiş yüklenemezse) 98; özel olay **listedegisti** 76. satır |
| JSON'dan `createElement` ile dinamik içerik | Yardımcı `ogeOlustur` → `document.createElement`: `js/ortak.js` 85. satır. Afiş kartı 431, detay penceresi 499, vitrin 76, tür çipleri 52, yerli/yabancı grupları 129, bildirim 145. satır |
| Arama veya filtreleme | `js/liste.js` `listeyiCiz` 140. satır: dizi/film 147, yerli/yabancı 148, tür 149, metin araması 150, izleme listesi 151, sıralama 36. Dizi seçici filtresi: `js/anasayfa.js` 252. Türkçe karakter duyarsız arama: `js/diziler.js` 92. satır |
| `classList` ile görünüm değiştirme | Koyu tema 248; mobil menü 205; ızgara/liste görünümü `js/liste.js` 71; vitrin geçişi `js/anasayfa.js` 133; Listem sayacı zıplaması 191; form alanı göster/gizle `js/iletisim.js` 115. satır |

### 4.4 JavaScript: veri

| Gereksinim | Nerede? |
|---|---|
| `fetch` + `async/await` | Yerel JSON: `js/diziler.js` 37. satır (`await fetch` 39). Açık API (dizi afişleri, TVmaze): `js/diziler.js` 152. satır. Açık API (film afişleri, Wikipedia): `js/diziler.js` 200. satır. Açık API (arama): `js/kesfet.js` 134. satır (`await fetch` 156). `response.ok` kontrolü ve 12 saniyelik zaman aşımı (`AbortController`) var. |
| Yükleniyor durumu ekranda | `durumGoster(..., 'yukleniyor', ...)`: `js/liste.js` 186, `js/anasayfa.js` 394, `js/kesfet.js` 152. satır. Dönen çark: `css/style.css` 1696. Afiş beklenirken kart soluk görünür 1182. |
| Hata durumu ekranda | "Tekrar dene" düğmeli hata kutusu: `js/ortak.js` 111. satır; kullanımları `js/liste.js` 200, `js/anasayfa.js` 412, `js/kesfet.js` 182. "Sonuç bulunamadı" durumu: `js/kesfet.js` 164, `js/liste.js` 175. satır |
| `localStorage` | Hepsi try/catch içindeki `Depo` nesnesiyle (`js/ortak.js` 26. satır): **izleme listesi** 57, **tema** 249, **ızgara/liste görünümü** 75, **form taslağı** 129 / geri yükleme 146, **son aramalar** 35, **afiş önbelleği** 135. satır |

### 4.5 JavaScript: form

| Gereksinim | Nerede? |
|---|---|
| Gönderimde JS doğrulaması (`preventDefault`) | `js/iletisim.js` `formuGonder` 168. satır, `olay.preventDefault()` 170. satır. Kurallar HTML niteliklerinden okunur (`required`, `minLength`, `maxLength`, `type="email"`): `alanHatasiBul` 44. satır. Ek kurallar: e-posta deseni 35, ad + soyad kontrolü 66. JS çalışıyorsa `form.noValidate = true` 215; JS kapalıysa tarayıcının kendi doğrulaması devrede kalır. |
| Hata mesajı ilgili alanın yanında | Her alanın altında `<p class="alan-hatasi" id="...Hata">` var (ör. iletisim.html 71. satır), alan `aria-describedby` ile ona bağlı. JS: `alaniGoster` 78. satır. Hatalı alan kırmızı çerçeve alır, ilk hatalı alana odaklanılır, formun altında "Gönderilemedi: 3 alanı düzeltmen gerekiyor." özeti çıkar. |
| Başarılı gönderimde geri bildirim | `js/iletisim.js` 196. satır: kullanıcının adı, konusu ve e-postasıyla kişiselleştirilmiş onay kutusu; form temizlenir, taslak silinir. Kutu: iletisim.html 119. satır |

### 4.6 Güvenli kodlama

| Gereksinim | Nerede? |
|---|---|
| Kullanıcı girdisi `textContent` ile | Projede **hiç `innerHTML` yok**. Bütün metinler `ogeOlustur` içinde `textContent` ile yazılır: `js/ortak.js` 91. satır. Kullanıcının yazdığı metnin ekrana döndüğü yerler: arama "sonuç yok" mesajı `js/liste.js` 171, Keşfet hata kutusu, form başarı mesajı `js/iletisim.js` 196. satır. Testte `<img src=x onerror=alert(1)>` yazıldığında metin olarak göründüğü doğrulandı. |
| Dış veriye karşı önlem | TVmaze'den gelen afiş adresi yalnızca `https://static.tvmaze.com/uploads/images/...` biçimindeyse, Wikipedia'dan gelen adres yalnızca `https://upload.wikimedia.org/wikipedia/...` biçimindeyse kullanılır (18, 25, 11); testte `javascript:` ve başka alan adındaki adreslerin reddedildiği doğrulandı. bağlantı yalnızca `https://www.tvmaze.com/shows/...` biçimindeyse oluşturulur (12). TVmaze özetlerindeki HTML etiketleri `DOMParser` ile ayrıştırılıp yalnızca düz metin alınır, `<script>` içerikleri atılır: `js/kesfet.js` 62. Dış bağlantılarda `rel="noopener noreferrer"`. |
| API anahtarı depoda yok | Kullanılan TVmaze ve Wikipedia API'leri **anahtarsızdır**; depoda hiçbir anahtar, şifre ya da gizli bilgi yoktur. |

### 4.7 Kod yönetimi ve yayına alma

| Gereksinim | Nerede? |
|---|---|
| GitHub deposu, anlamlı commit'ler | https://github.com/zumre-uykun/seyirlik (commit geçmişi depoda) |
| Klasör yapısı `css/`, `js/`, `img/` | Bkz. 3. bölüm. Ayrıca veri için `data/`. Dosya ve fonksiyon adları Türkçe ve açıklayıcı (`afisKartiOlustur`, `formuGonder`, `listeyiCiz`, `tvmazeAfisiniBul`). |
| Yayına alma | GitHub Pages: https://zumre-uykun.github.io/seyirlik/ |

## 5. Erişilebilirlik

Klavyeyle tam kullanım (görünür odak çerçevesi, "İçeriğe geç" bağlantısı, `/` kısayolu, detay penceresinde ← → ve Esc), radyo grupları için `<fieldset>/<legend>`, düğmelerde `aria-pressed` / `aria-expanded`, değişen içerik için `aria-live`, vitrinde durdur düğmesi ve `prefers-reduced-motion` açıkken otomatik geçiş ile animasyonların kapanması.

## 6. Kullanılan veri kaynakları ve API

- **`data/diziler.json`** — Projeyle birlikte gelen 60 yapım (33 dizi, 27 film) ve 10 tür. Özetler bu proje için yazıldı. IMDb puanları kullanıcı oylarıyla değiştiği için Aralık 2026'da derlenmiş yaklaşık değerlerdir: yabancı diziler IMDb Top 250 TV listesinden (https://www.imdb.com/chart/toptv/) ve dizilerin IMDb sayfalarından, yerli diziler Onedio'nun 19.09.2026 tarihli "IMDb Puanı En Yüksek 20 Yerli Dizi" derlemesinden, Christopher Nolan filmleri IMDb puanlarını aktaran haberlerden (2026 yapımı Odyssey için yaz 2026 IMDb puanı), Studio Ghibli filmleri IMDb editörlerinin Ghibli sıralamasından, animasyon filmleri ile Supernatural, Kurtlar Vadisi Pusu ve Prens IMDb sayfa ve listelerinden alındı. Belgesel dizileri listeye alınmadı.
- **TVmaze API** — `https://api.tvmaze.com/search/shows?q=...` Ücretsiz, anahtar gerektirmez, tarayıcıdan doğrudan çağrılabilir. Hem Keşfet araması hem de dizi afişleri buradan gelir; TVmaze filmleri kapsamaz. Veriler CC BY-SA lisanslıdır; kaynak alt bilgide belirtilmiştir. Belgeler: https://www.tvmaze.com/api
- **Wikipedia (MediaWiki) API** — `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&titles=...&pilicense=any&origin=*` Ücretsiz, anahtar gerektirmez; `origin=*` tarayıcıdan doğrudan çağrılmasını sağlar. Film afişleri (ve TVmaze'de afişi olmayan birkaç yerli dizinin görseli) buradan gelir. Afişlerin telif hakkı yapımcılarına aittir; görseller projeye kopyalanmaz, Wikipedia'nın sunucusundan gösterilir ve detay penceresinde maddeye bağlantı verilir. Belgeler: https://www.mediawiki.org/wiki/API:Pageimages
- **Google Fonts** — Archivo (başlıklar) ve Source Sans 3 (metin).

## 7. Çalıştırma

- **Canlı adres:** yukarıdaki GitHub Pages bağlantısı.
- **Yerelde:** Klasörü VS Code ile açın, `index.html` üzerinde sağ tık → **Open with Live Server**.
- **İnternet erişimi kısıtlı ortamlarda** (ör. bazı okul ağları, çevrimdışı bilgisayarlar ya da dış bağlantılara izin vermeyen önizleme araçları): TVmaze ve Wikipedia'ya ulaşılamaz. Bu bir hata değildir; site bunu yakalar, afişlerin yerinde Seyirlik'in kendi kapakları kalır, Keşfet sayfası da anlaşılır bir hata mesajı ve "Tekrar dene" düğmesi gösterir. Gerçek afişler için siteyi canlı adresten açın.
- **Zip'ten çift tıklayarak (file://):** Tarayıcılar bu modda `fetch` ile yerel JSON okunmasına izin vermez. Site bunu algılar, `js/yedek-veri.js` dosyasındaki aynı veriyi yükler ve sayfada "yedek veri kullanılıyor" bilgisini gösterir. Böylece index.html doğrudan açıldığında da bütün etkileşimler çalışır. İnternet bağlantısı varsa afişler ve Keşfet araması bu modda da çalışır.

## 8. Test

Site Chromium tarayıcısında otomatik olarak test edildi (102 kontrol, hepsi geçti): 360 px, 768 px ve 1366 px genişlikte dört sayfanın hiçbirinde yatay kaydırma oluşmuyor; vitrin (önceki/sonraki, noktalar, durdur, otomatik geçiş, film slaytı), seçici (dizi/film ve puan filtresi, art arda aynı yapım gelmemesi, uygun yapım yok mesajı), dört şerit ve okları, detay penceresi (← →, Esc, listeye ekleme, puan çubuğu, filmlerde yönetmen, gizlenen TVmaze bağlantısı ve Wikipedia bağlantısı), izleme listesi ve "Geri al" bildirimi, kartlar arası eşitleme, dizi/film ve yerli/yabancı grupları, yönetmene göre arama ("nolan", "miyazaki"), tür çipleri, sıralama, ızgara/liste görünümü ve hatırlanması, `/` kısayolu, tema kalıcılığı, mobil menü, form doğrulaması ve taslak, TVmaze hata/boş sonuç durumları, aynı adlı dizide doğru yılın seçilmesi, afiş önbelleği, film afişlerinin Wikipedia'dan gelmesi, TVmaze'de afişi olmayan dizide Wikipedia'ya geçilmesi, Wikipedia'da afiş yoksa özel kapağın kalması, Wikipedia isteklerinin toplu gönderilmesi ve yönlendirmelerin çözülmesi, afişlerin yalnızca ekrana yaklaşınca istenmesi, güvensiz görsel adreslerinin reddedilmesi, yerel afişler için istek gitmemesi, hareket azaltma tercihi, veri dosyası 404 dönünce hata kutusu ve "Tekrar dene", file:// modu kontrol edildi. Tarayıcı konsolunda JavaScript hatası yok.

## 9. Ekran görüntüleri

> Not: Aşağıdaki görüntüler, TVmaze'ye ve Wikipedia'ya erişimi olmayan bir test ortamında alındığı için afişlerin yerinde Seyirlik'in kendi kapak tasarımları görünüyor. Canlı sitede dizi afişleri TVmaze'den, film afişleri Wikipedia'dan yüklenir.

**Masaüstü — vitrin**
![Ana sayfadaki vitrin: Breaking Bad öne çıkarılmış, IMDb puanı, özet ve düğmeler](img/ekran-goruntuleri/masaustu-ana-sayfa.png)

**Masaüstü — film ve anime şeritleri**
![Filmler ve anime şeritleri](img/ekran-goruntuleri/masaustu-film-anime.png)

**Masaüstü — "Bu akşam ne izlesem?" seçicisi**
![Seçici formu ve önerilen yapım kartı](img/ekran-goruntuleri/masaustu-dizi-secici.png)

**Masaüstü — yabancı dizilerde zirve şeridi**
![Yatay kaydırılabilir afiş şeridi](img/ekran-goruntuleri/masaustu-seritler.png)

**Masaüstü — dizi ve film kataloğu**
![Araç çubuğu, biçim/yapım seçimleri, tür çipleri ve Yerli diziler grubu](img/ekran-goruntuleri/masaustu-diziler.png)

**Masaüstü — detay penceresi**
![The Dark Knight filminin detay penceresi: yönetmen, IMDb çubuğu, özet ve düğmeler](img/ekran-goruntuleri/masaustu-detay-penceresi.png)

**Masaüstü — liste görünümü**
![Yapımların özetleriyle birlikte satır satır gösterildiği liste görünümü](img/ekran-goruntuleri/masaustu-liste-gorunumu.png)

**Masaüstü — koyu tema, yalnızca anime**
![Koyu temada anime filmleri ve dizileri](img/ekran-goruntuleri/masaustu-koyu-tema.png)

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
- **Yapay zekâ:** Projede Anthropic'in **Claude** yapay zekâ asistanı kullanıldı. Claude; final projesi yönergesini madde madde çıkardı, site planını ve arayüz tasarımını önerdi, HTML/CSS/JavaScript kodunun ilk sürümünü yazdı, sonradan istediğim Christopher Nolan filmlerini, Miyazaki/Shinkai anime filmlerini, animasyon filmlerini (Kung Fu Panda, Ice Age, Madagascar, Zootopia vb.) ve The Mentalist, The 100, Dexter, Kara Liste, Supernatural, Kurtlar Vadisi Pusu, Prens gibi dizileri ekledi, film afişleri için Wikipedia API'sini bağladı, IMDb puanlarını web aramasıyla derledi, kendi kapak tasarımlarını bir Python betiğiyle üretti, otomatik tarayıcı testlerini çalıştırdı, ekran görüntülerini aldı ve bu README'nin taslağını hazırladı.
- **Benim katkım:** Projenin konusunu ben belirledim: ilk sürüm bir kitap sitesiydi, dizi ve film rehberi olmasını istedim. Dizilerin yerli ve yabancı olarak ayrılmasını, IMDb puanı en yüksek yapımların listelenmesini ve sitenin etkileşimli, profesyonel görünen bir arayüze sahip olmasını istedim. Listeye girecek yapımları ben seçtim: Christopher Nolan filmleri, The Mentalist, The 100, Dexter, The Blacklist, Supernatural, Kurtlar Vadisi Pusu, Prens, Miyazaki ve Shinkai'nin anime filmleri ile Kung Fu Panda, Ice Age, Madagascar ve Zootopia gibi animasyon filmleri. Arayüzde yapılacak değişikliklere ben karar verdim; örneğin yabancı yapımların orijinal adlarıyla kalmasını ve ana sayfada yönetmene göre değil türe göre ayrım yapılmasını istedim. Siteyi yayına aldıktan sonra film afişlerinin görünmediğini fark ettim; tarayıcının geliştirici araçlarındaki Network sekmesinden istekleri kontrol edip sonuçları paylaştım, sorunun Wikipedia'nın istek sınırından kaynaklandığı bu şekilde bulundu ve düzeltildi. GitHub deposunu kendim oluşturdum, değişiklikleri GitHub Desktop ile commit'leyip depoya gönderdim, GitHub Pages ayarını yaparak siteyi yayına aldım ve her güncellemeden sonra siteyi canlı adresten kontrol ettim. Kodu satır satır okuyup ne yaptığını anladım; siteyi telefonumda ve bilgisayarımda test ettim.
