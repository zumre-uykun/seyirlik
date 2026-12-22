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

Seyirlik, IMDb'de en yüksek puanı alan yerli ve yabancı dizileri, **filmleri** (Christopher Nolan filmleri, Toy Story, Shrek, Ice Age, Kung Fu Panda, Zootopia gibi animasyonlar, Miyazaki ve Shinkai animeleri) ve klasik **anime** dizilerini bir araya getiren etkileşimli bir rehber. Listede toplam **60 yapım (33 dizi, 27 film) ve 10 tür** var. Ziyaretçi öne çıkan yapımları vitrinde izleyebilir, "Bu akşam ne izlesem?" seçicisiyle rastgele öneri alabilir, kataloğu dizi/film, yerli/yabancı ve türe göre süzebilir, bir afişe tıklayıp ayrıntı penceresini açabilir ve beğendiklerini **izleme listesine** ekleyebilir. Yapım bilgilerini projedeki `data/diziler.json` dosyasından alıyorum; **afişleri iki ücretsiz ve anahtarsız API'den canlı yüklüyorum**: dizilerde TVmaze, filmlerde Wikipedia. Ziyaretçi listede olmayan bir diziyi **Keşfet** sayfasında TVmaze kataloğunda arayabilir, **İletişim** sayfasındaki formla da bana dizi ya da film önerebilir.

## 2. Sayfalar ve etkileşimler

| Sayfa | Dosya | Ne yapar? |
|---|---|---|
| Ana Sayfa | `index.html` | **Vitrin:** öne çıkan 6 yapım (yabancı dizi, yerli dizi ve film zirvesinden ikişer) 7 saniyede bir değişir; önceki/sonraki okları, noktalar, durdur/oynat düğmesi ve ilerleme çubuğu var. Fare üzerindeyken ya da klavye odağı içindeyken vitrin bekler, sekme arka plana geçince durur. **Bu akşam ne izlesem?:** ziyaretçi biçimi (dizi/film), yapımı (yerli/yabancı), türü ve en düşük IMDb puanını (kaydırıcı) seçer; kısa bir "çark" animasyonundan sonra rastgele bir öneri gelir ve aynı yapım art arda gelmez. **Şeritler:** yabancı diziler, yerli diziler, filmler ve anime (film + dizi); hepsi IMDb puanına göre sıralı ve yatay kayıyor, ok düğmeleri başta/sonda pasifleşir. **Sayaçlar** ve **tür kartları**. |
| Dizi & Film | `diziler.html` | 60 yapım "Yerli diziler", "Yabancı diziler" ve "Yabancı filmler" başlıklı gruplarda. Canlı arama Türkçe karakterden bağımsız çalışır ("sahsiyet" yazınca "Şahsiyet" çıkar) ve ülkeye, yönetmene, türe göre de arar (ör. "nolan", "miyazaki"). Hepsi/Dizi/Film ve Hepsi/Yerli/Yabancı seçimleri, 10 tür çipi, sıralama, "Yalnızca listem" anahtarı, **ızgara/liste görünümü** (site seçimi hatırlar) ve `/` tuşuyla aramaya atlama var. Site seçimleri adres çubuğuna da yazar (`diziler.html?bicim=film&tur=anime`). |
| Keşfet | `kesfet.html` | TVmaze Search API ile canlı dizi araması (TVmaze yalnızca dizileri kapsıyor): afiş, türler, yayın yılları, TVmaze puanı, kısa özet. Yükleme, hata ("Tekrar dene" düğmesiyle) ve sonuç yok durumları; hızlı aramalar ve son 5 arama. |
| İletişim | `iletisim.html` | Dizi ya da film önerisi formu: HTML doğrulama nitelikleri + JavaScript doğrulaması, alanların yanında hata mesajları, karakter sayacı, taslak kaydı, başarı mesajı. Konu olarak "Dizi ya da film önerisi" seçince ad alanı ortaya çıkar ve zorunlu olur. |

**Bütün sayfalarda ortak:** üst menü, menüde izleme listesindeki yapım sayısını gösteren **Listem** rozeti, koyu/açık tema düğmesi, alt bilgi.

**Detay penceresi (`<dialog>`):** Bir afişe tıklayınca ekrana gelir. İçinde büyük afiş, "Yabancı film" / "Yerli dizi" gibi rozetler, tür, yıllar, ülke, filmlerde yönetmen, IMDb puanı çubuğu, özet, "Listeme ekle" düğmesi, dizilerde "TVmaze'de ara", filmlerde "Wikipedia'da aç" bağlantısı var. Ziyaretçi ← → tuşlarıyla ya da Önceki/Sonraki düğmeleriyle aynı listedeki yapımlar arasında gezebilir; pencere Esc tuşuyla ya da dışarı tıklayınca kapanır.

**İzleme listesi ve bildirimler:** ♡ düğmesine basınca yapım listeye girer ve ekranın altında "Geri al" düğmeli bir bildirim çıkar. Liste değişince sayfadaki bütün kartlar, vitrin, detay penceresi ve menüdeki sayaç aynı anda kendini yeniler (`listedegisti` özel olayı).

### Afişleri nasıl yüklüyorum?

Afiş görsellerini projeye **kopyalamadım**; telifleri yapımcılara ait olduğu için depoda yer almıyorlar. Her kart önce Seyirlik'in kendi kapak tasarımıyla görünür (`img/yedek-afisler/`). Ardından site gerçek afişi iki kaynaktan arar. **Dizilerde** `js/diziler.js` TVmaze'ye dizinin adını sorar, aynı adlı başka dizilerle karışmasın diye **ilk yayın yılı da tutan** sonucu seçer ve afişi yükler. **Filmlerde** (TVmaze filmleri kapsamıyor) ve TVmaze'de afişi olmayan dizilerde (ör. Ezel) site, Wikipedia'nın anahtarsız MediaWiki API'sine (`prop=pageimages`) o yapımın maddesini sorar ve maddenin ana görselini, yani afişi kullanır. Hangi maddeye bakacağını `data/diziler.json` içindeki `vikipediSayfasi` alanı söyler (ör. `en:Inception`). Site bulduğu adresleri 7 gün boyunca localStorage'da saklar; sayfayı tekrar açınca yeniden istek göndermez. Sunucuları yormamak için site afişi yalnızca kart ekrana yaklaşınca ister (`IntersectionObserver`, 387), TVmaze isteklerini sıraya koyar (aynı anda en fazla 2) ve Wikipedia'ya her film için ayrı istek göndermez: kısa sürede gelen istekleri toplar, **tek istekte en fazla 50 maddeyi** birlikte sorar (247). Wikimedia çok sık istek gelen adreslere geçici olarak "429 Too many requests" cevabı verebiliyor; böyle bir durumda, internet yoksa ya da afiş yoksa Seyirlik'in kendi kapağı kalır ve site çalışmaya devam eder. İstersem `img/afisler/` klasörüne yerel bir afiş koyup `data/diziler.json` içinde o yapımın `yerelAfis` alanına yolunu yazabilirim (filmler dahil); o zaman site o yapım için hiçbir API'ye istek göndermez.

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
│   ├── tema.js           Kayıtlı temayı sayfa görünmeden önce uygular
│   ├── ortak.js          Menü, tema, localStorage, izleme listesi, öğe oluşturma, durum kutuları, bildirimler
│   ├── diziler.js        data/diziler.json okuma (fetch), TVmaze ve Wikipedia afişleri, afiş kartı, detay penceresi
│   ├── anasayfa.js       Vitrin, seçici, dört şerit, sayaçlar, tür kartları
│   ├── liste.js          Dizi & Film sayfası: arama, filtre, sıralama, görünüm
│   ├── kesfet.js         TVmaze araması
│   ├── iletisim.js       Form doğrulama, taslak, gönderim
│   └── yedek-veri.js     file:// modunda devreye giren yedek veri
├── data/
│   └── diziler.json      60 yapım (33 dizi, 27 film) + 10 tür + IMDb kaynak notu
└── img/
    ├── logo.svg, favicon.svg
    ├── afisler/          İsteğe bağlı yerel afişler (BENIOKU.txt)
    ├── yedek-afisler/    Seyirlik'in kendi kapak tasarımları (SVG)
    └── ekran-goruntuleri/
```

## 4. Gereksinimler ve projedeki yerleri

Satır numaraları teslim ettiğim dosyalara göre.

### 4.1 HTML yapısı

| Gereksinim | Nerede? |
|---|---|
| En az 3 ayrı sayfa | 4 sayfa: `index.html`, `diziler.html`, `kesfet.html`, `iletisim.html` |
| Tüm sayfalarda ortak gezinme menüsü | Aynı `<nav class="ana-menu">` dört sayfada: index.html 34, diziler.html 34, kesfet.html 33, iletisim.html 33. satır. Menü, o an açık olan sayfayı `aria-current="page"` ile işaretler: diziler.html 37. satır |
| Anlamsal etiketler | index.html: `<header>` 22, `<nav>` 34, `<main>` 56, `<section>` 57, `<footer>` 226. diziler.html: `<fieldset>/<legend>` 77. iletisim.html: `<aside>` 126, `<details>/<summary>` 135. JS kartları `<article>` olarak oluşturur: js/diziler.js 432; gruplar `<section>`: js/liste.js 131; detay penceresi `<dialog>`: js/diziler.js 528. satır |
| `meta viewport` | Her sayfanın 5. satırı |
| Doğrulama nitelikli form | iletisim.html: `required` + `minlength="3"` 70, `type="email"` 76, `<select required>` 82, `minlength="20" maxlength="500"` 99, zorunlu onay kutusu 105. kesfet.html: `required minlength="2"` 69. index.html: `type="range" min max step` 122 |
| Görsellerde anlamlı `alt` | Logo 25. JS'nin oluşturduğu afişler: kapak tasarımı 405; gerçek afiş gelince alt metin "… filminin/dizisinin afişi" olur 371, js/kesfet.js 96. Afişi olmayan sonuçlarda `role="img"` + `aria-label`: js/kesfet.js 129 |

### 4.2 CSS ve duyarlı tasarım

| Gereksinim | Nerede? |
|---|---|
| Tek harici stil dosyası | `css/style.css`; bağlantısı her sayfanın 12. satırında. HTML'de `style=""` niteliği ya da `<style>` yok. |
| Flexbox | Üst bilgi `css/style.css` 554. satır, Yerli/Yabancı seçimi 402, çipler 446, araç çubuğu 1330, form 1959. satır |
| Grid | Vitrin 803, yatay şerit (`grid-auto-flow: column`) 1130, dizi ızgarası 1432, liste görünümü 1444, detay penceresi 1509, tür kartları 1755, alt bilgi 2129. satır |
| En az iki kırılma noktası | Mobil öncelikli, üç kırılma noktası: tablet `@media (min-width: 600px)` 2237, menü değişimi `768px` 2299, masaüstü `1024px` 2348. satır. Dizi ızgarası telefonda 2, tablette 4, masaüstünde 6 sütun. |
| Mobilde açılıp kapanan menü | CSS: kapalı menü 654, açık hâli 666, üç çizginin X'e dönüşmesi 641. JS: `js/ortak.js` 196. satır (Esc tuşu da menüyü kapatır) |
| CSS değişkenleri (`:root`) | `css/style.css` 26. satır; koyu tema aynı değişkenleri `.koyu-tema` içinde yeniden tanımlar 75. JS de değişken ayarlar: IMDb çubuğu `--oran` 596, vitrin arka planı `--vitrin-resim` 73 |
| Geçiş / animasyon | `--gecis` değişkeni 70, afiş kartı büyümesi 1201, menünün açılış geçişi 663, vitrin solma geçişi 878, `@keyframes ilerle` (vitrin ilerleme çubuğu) 2202, `@keyframes belir-buyu` (detay penceresi, seçici sonucu) 2173, `@keyframes zipla` (Listem sayacı) 2196, `@keyframes don` (yükleme çarkı) 2184. `prefers-reduced-motion` desteği 2223. satır |
| `:hover` ve `:focus` | `:focus-visible` 168, düğme `:hover` 256, girdi `:focus` 359, afiş kartı `:hover, :focus-visible` 1212, radyo düğmesi odağı `:focus-visible + label` 440. satır |

### 4.3 JavaScript: DOM ve olaylar

| Gereksinim | Nerede? |
|---|---|
| Harici `.js` dosyaları, satır içi `onclick` yok | Bütün kod `js/` klasöründe; sayfalara `<script src>` ile bağlı (ör. index.html 15. satır). Hiçbir HTML dosyasında `onclick=` gibi satır içi olay niteliği yok. |
| `addEventListener` ile en az 3 farklı olay | **click**: `js/ortak.js` 166. satır; **submit**: `js/iletisim.js` 221, `js/anasayfa.js` 304; **input**: `js/liste.js` 209, kaydırıcı 300; **change**: `js/liste.js` dizi/film 212, yerli/yabancı 213; **keydown**: `/` kısayolu 244, detay penceresinde ← → 559; **mouseenter / mouseleave / focusin / focusout**: vitrin 186; **scroll**: şerit okları 352; **visibilitychange** 205; **reset** 236; **error** (afiş yüklenemezse) 98; özel olay **listedegisti** 76. satır |
| JSON'dan `createElement` ile dinamik içerik | Yardımcı `ogeOlustur` → `document.createElement`: `js/ortak.js` 85. satır. Afiş kartı 431, detay penceresi 499, vitrin 76, tür çipleri 52, yerli/yabancı grupları 129, bildirim 145. satır |
| Arama veya filtreleme | `js/liste.js` `listeyiCiz` 140. satır: dizi/film 147, yerli/yabancı 148, tür 149, metin araması 150, izleme listesi 151, sıralama 36. Seçici filtresi: `js/anasayfa.js` 252. Türkçe karakterden bağımsız arama: `js/diziler.js` 92. satır |
| `classList` ile görünüm değiştirme | Koyu tema 248; mobil menü 205; ızgara/liste görünümü `js/liste.js` 71; vitrin geçişi `js/anasayfa.js` 133; Listem sayacı zıplaması 191; form alanı göster/gizle `js/iletisim.js` 115. satır |

### 4.4 JavaScript: veri

| Gereksinim | Nerede? |
|---|---|
| `fetch` + `async/await` | Yerel JSON: `js/diziler.js` 37. satır (`await fetch` 39). Açık API (dizi afişleri, TVmaze): `js/diziler.js` 152. satır. Açık API (film afişleri, Wikipedia): `js/diziler.js` 200. satır. Açık API (arama): `js/kesfet.js` 134. satır (`await fetch` 156). Kod `response.ok` değerini kontrol ediyor ve 12 saniyelik bir zaman aşımı (`AbortController`) kullanıyor. |
| Yükleniyor durumu ekranda | `durumGoster(..., 'yukleniyor', ...)`: `js/liste.js` 186, `js/anasayfa.js` 394, `js/kesfet.js` 152. satır. Dönen çark: `css/style.css` 1696. Afiş gelene kadar kart soluk görünür 1182. |
| Hata durumu ekranda | "Tekrar dene" düğmeli hata kutusu: `js/ortak.js` 111. satır; onu çağıran dosyalar: `js/liste.js` 200, `js/anasayfa.js` 412, `js/kesfet.js` 182. "Sonuç bulunamadı" durumu: `js/kesfet.js` 164, `js/liste.js` 175. satır |
| `localStorage` | Hepsi try/catch içindeki `Depo` nesnesiyle çalışıyor (`js/ortak.js` 26. satır): **izleme listesi** 57, **tema** 249, **ızgara/liste görünümü** 75, **form taslağı** 129 / geri yükleme 146, **son aramalar** 35, **afiş önbelleği** 135. satır |

### 4.5 JavaScript: form

| Gereksinim | Nerede? |
|---|---|
| Gönderimde JS doğrulaması (`preventDefault`) | `js/iletisim.js` `formuGonder` 168. satır, `olay.preventDefault()` 170. satır. Kod kuralları HTML niteliklerinden okur (`required`, `minLength`, `maxLength`, `type="email"`): `alanHatasiBul` 44. satır. Ek kurallar: e-posta deseni 35, ad + soyad kontrolü 66. JS çalışıyorsa `form.noValidate = true` 215; JS kapalıysa tarayıcının kendi doğrulaması devrede kalır. |
| Hata mesajı ilgili alanın yanında | Her alanın altında bir `<p class="alan-hatasi" id="...Hata">` var (ör. iletisim.html 71. satır), alan ona `aria-describedby` ile bağlı. JS: `alaniGoster` 78. satır. Hatalı alan kırmızı çerçeve alır, odak ilk hatalı alana geçer ve formun altında "Gönderilemedi: 3 alanı düzeltmen gerekiyor." gibi bir özet çıkar. |
| Başarılı gönderimde geri bildirim | `js/iletisim.js` 196. satır: kullanıcının adını, konusunu ve e-postasını içeren bir onay kutusu çıkar; ardından kod formu temizler ve taslağı siler. Kutu: iletisim.html 119. satır |

### 4.6 Güvenli kodlama

| Gereksinim | Nerede? |
|---|---|
| Kullanıcı girdisi `textContent` ile | Projede **hiç `innerHTML` yok**. `ogeOlustur` bütün metinleri `textContent` ile yazar: `js/ortak.js` 91. satır. Kullanıcının yazdığı metnin ekrana döndüğü yerler: arama "sonuç yok" mesajı `js/liste.js` 171, Keşfet hata kutusu, form başarı mesajı `js/iletisim.js` 196. satır. Otomatik test, kutuya `<img src=x onerror=alert(1)>` yazınca bunun düz metin olarak göründüğünü doğruluyor. |
| Dış veriye karşı önlem | Kod, TVmaze'den gelen afiş adresini yalnızca `https://static.tvmaze.com/uploads/images/...` biçimindeyse, Wikipedia'dan gelen adresi yalnızca `https://upload.wikimedia.org/wikipedia/...` biçimindeyse kullanır (18, 25, 11); otomatik test `javascript:` ile başlayan ve başka alan adına giden adresleri reddettiğini doğruluyor. Keşfet, TVmaze bağlantısını yalnızca `https://www.tvmaze.com/shows/...` biçimindeyse oluşturur (12). TVmaze özetlerindeki HTML etiketlerini `DOMParser` ile ayrıştırıp yalnızca düz metni alıyorum, `<script>` içeriklerini atıyorum: `js/kesfet.js` 62. Dış bağlantılarda `rel="noopener noreferrer"` var. |
| API anahtarı depoda yok | Kullandığım TVmaze ve Wikipedia API'leri **anahtar istemiyor**; depoda hiçbir anahtar, şifre ya da gizli bilgi yok. |

### 4.7 Kod yönetimi ve yayına alma

| Gereksinim | Nerede? |
|---|---|
| GitHub deposu, anlamlı commit'ler | https://github.com/zumre-uykun/seyirlik (commit geçmişi depoda) |
| Klasör yapısı `css/`, `js/`, `img/` | Bkz. 3. bölüm. Veri için ayrıca `data/` klasörü var. Dosya ve fonksiyon adları Türkçe ve açıklayıcı (`afisKartiOlustur`, `formuGonder`, `listeyiCiz`, `tvmazeAfisiniBul`). |
| Yayına alma | GitHub Pages: https://zumre-uykun.github.io/seyirlik/ |

## 5. Erişilebilirlik

Sitenin tamamı klavyeyle çalışıyor: görünür odak çerçevesi, "İçeriğe geç" bağlantısı, `/` kısayolu, detay penceresinde ← → ve Esc. Radyo gruplarında `<fieldset>/<legend>`, düğmelerde `aria-pressed` / `aria-expanded`, değişen içerikte `aria-live` var. Vitrinde bir durdur düğmesi var; `prefers-reduced-motion` açıksa otomatik geçiş ve animasyonlar kapanır.

## 6. Kullandığım veri kaynakları ve API'ler

- **`data/diziler.json`** — Projeyle birlikte gelen 60 yapım (33 dizi, 27 film) ve 10 tür. Özetler bu projeye özgün. IMDb puanları kullanıcı oylarıyla değişiyor; buradakiler Aralık 2026'daki yaklaşık değerler. Kaynaklar: yabancı diziler için IMDb Top 250 TV listesi (https://www.imdb.com/chart/toptv/) ve dizilerin IMDb sayfaları; yerli diziler için Onedio'nun 19.09.2026 tarihli "IMDb Puanı En Yüksek 20 Yerli Dizi" derlemesi; Christopher Nolan filmleri için IMDb puanlarını aktaran haberler (2026 yapımı Odyssey için yaz 2026'daki IMDb puanı); Studio Ghibli filmleri için IMDb editörlerinin Ghibli sıralaması; animasyon filmleri ile Supernatural, Kurtlar Vadisi Pusu ve Prens için IMDb sayfa ve listeleri. Listede belgesel dizisi yok.
- **TVmaze API** — `https://api.tvmaze.com/search/shows?q=...` Ücretsiz ve anahtar istemiyor, bu yüzden tarayıcıdan doğrudan çağırabiliyorum. Keşfet araması da dizi afişleri de buradan geliyor; TVmaze filmleri kapsamıyor. Veriler CC BY-SA lisanslı; kaynağı alt bilgide belirttim. Belgeler: https://www.tvmaze.com/api
- **Wikipedia (MediaWiki) API** — `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&titles=...&pilicense=any&origin=*` Ücretsiz ve anahtar istemiyor; `origin=*` sayesinde tarayıcıdan doğrudan çağırabiliyorum. Film afişleri (ve TVmaze'de afişi olmayan birkaç yerli dizinin görseli) buradan geliyor. Afişlerin telif hakkı yapımcılarına ait; görselleri projeye kopyalamadım, site onları doğrudan Wikipedia'nın sunucusundan gösterir ve detay penceresinde maddeye bağlantı verir. Belgeler: https://www.mediawiki.org/wiki/API:Pageimages
- **Google Fonts** — Archivo (başlıklar) ve Source Sans 3 (metin).

## 7. Çalıştırma

- **Canlı adres:** yukarıdaki GitHub Pages bağlantısı.
- **Yerelde:** Klasörü VS Code ile açın, `index.html` üzerinde sağ tık → **Open with Live Server**.
- **İnternet erişimi kısıtlı ortamlarda** (ör. bazı okul ağları, çevrimdışı bilgisayarlar ya da dış bağlantılara izin vermeyen önizleme araçları) site TVmaze'ye ve Wikipedia'ya ulaşamaz. Bu bir hata değil; site durumu yakalar, afişlerin yerinde Seyirlik'in kendi kapakları kalır, Keşfet sayfası da açık bir hata mesajı ve "Tekrar dene" düğmesi gösterir. Gerçek afişler için siteyi canlı adresten açın.
- **Zip'ten çift tıklayarak (file://):** Tarayıcılar bu modda `fetch`'in yerel JSON dosyası okumasına izin vermez. Site bunu algılar, `js/yedek-veri.js` dosyasındaki aynı veriyi yükler ve sayfada yedek veriyle çalıştığını söyleyen bir bilgi kutusu gösterir. Böylece `index.html`'i doğrudan açınca da bütün etkileşimler çalışır. İnternet bağlantısı varsa afişler ve Keşfet araması bu modda da çalışır.

## 8. Test

Otomatik tarayıcı testleri siteyi Chromium'da 102 noktadan kontrol ediyor ve hepsi geçiyor. Testlerin baktığı yerler: 360 px, 768 px ve 1366 px genişlikte dört sayfanın hiçbirinde yatay kaydırma olmaması; vitrin (önceki/sonraki, noktalar, durdur, otomatik geçiş, film slaytı); seçici (dizi/film ve puan filtresi, art arda aynı yapımın gelmemesi, uygun yapım yok mesajı); dört şerit ve okları; detay penceresi (← →, Esc, listeye ekleme, puan çubuğu, filmlerde yönetmen, dizilerde TVmaze bağlantısı, filmlerde Wikipedia bağlantısı); izleme listesi ve "Geri al" bildirimi; kartlar arası eşitleme; dizi/film ve yerli/yabancı grupları; yönetmene göre arama ("nolan", "miyazaki"); tür çipleri; sıralama; ızgara/liste görünümü ve sitenin bu seçimi hatırlaması; `/` kısayolu; tema kalıcılığı; mobil menü; form doğrulaması ve taslak; TVmaze hata/boş sonuç durumları; aynı adlı dizilerde sitenin doğru yılı seçmesi; afiş önbelleği; film afişlerinin Wikipedia'dan gelmesi; TVmaze'de afişi olmayan dizide Wikipedia'ya geçiş; Wikipedia'da afiş yoksa Seyirlik'in kendi kapağının kalması; Wikipedia isteklerinin toplu gitmesi ve yönlendirmeleri çözmesi; sitenin afişi yalnızca kart ekrana yaklaşınca istemesi; güvensiz görsel adreslerinin reddi; yerel afişte hiç istek gitmemesi; hareket azaltma tercihi; veri dosyası 404 dönünce hata kutusu ve "Tekrar dene"; file:// modu. Tarayıcı konsolunda JavaScript hatası yok. Bunun dışında siteyi canlı adreste kendi bilgisayarımda ve telefonumda da denedim.

## 9. Ekran görüntüleri

> Görüntülerin çoğunu canlı siteden (https://zumre-uykun.github.io/seyirlik/) kendim çektim: masaüstü görüntülerini bilgisayarımdaki tarayıcıdan, telefon görüntülerini kendi telefonumdan. Afiş içermeyen form ve Keşfet ekranlarının görüntüleri test ortamından ve açık temada.

**Masaüstü — "Bu akşam ne izlesem?" seçicisi**
![Seçicide Film, Yabancı ve Bilim Kurgu seçili; öneri olarak Inception'ın afişi, puanı ve özeti](img/ekran-goruntuleri/masaustu-secici.jpg)

**Masaüstü — yabancı dizilerde zirve**
![Breaking Bad, Band of Brothers, Avatar, Chernobyl, The Wire ve Game of Thrones afişleriyle yatay şerit](img/ekran-goruntuleri/masaustu-yabanci-diziler.jpg)

**Masaüstü — yerli dizilerde zirve**
![Leyla ile Mecnun, Şahsiyet, 7 Numara, Behzat Ç., Çemberimde Gül Oya ve Süper Baba afişleriyle yatay şerit](img/ekran-goruntuleri/masaustu-yerli-diziler.jpg)

**Masaüstü — filmler**
![The Dark Knight, Inception, Interstellar, Spirited Away, The Odyssey ve The Prestige afişleriyle film şeridi](img/ekran-goruntuleri/masaustu-filmler.jpg)

**Masaüstü — anime: film ve dizi**
![Attack on Titan, Fullmetal Alchemist: Brotherhood, Cowboy Bebop, Death Note, Spirited Away ve Your Name afişleriyle anime şeridi](img/ekran-goruntuleri/masaustu-anime.jpg)

**Masaüstü — Dizi & Film kataloğu, liste görünümü**
![Arama kutusu, biçim ve yapım seçimleri, tür çipleri ve liste görünümünde Yerli diziler grubu](img/ekran-goruntuleri/masaustu-katalog.jpg)

**Masaüstü — form doğrulama hataları (açık tema)**
![İletişim formunda alanların altında kırmızı hata mesajları](img/ekran-goruntuleri/masaustu-form-hatalari.png)

**Masaüstü — Keşfet (açık tema)**
![TVmaze arama kutusu ve hızlı arama düğmeleri](img/ekran-goruntuleri/masaustu-kesfet.png)

**Telefon**

| Vitrin | Seçici | Menü açık | Yabancı diziler | Yerli diziler |
|---|---|---|---|---|
| ![Telefonda vitrin: The Dark Knight](img/ekran-goruntuleri/telefon-vitrin.jpg) | ![Telefonda seçicinin önerisi: Breaking Bad](img/ekran-goruntuleri/telefon-secici.jpg) | ![Telefonda açık menü](img/ekran-goruntuleri/telefon-menu.jpg) | ![Telefonda yabancı diziler şeridi](img/ekran-goruntuleri/telefon-yabanci-diziler.jpg) | ![Telefonda yerli diziler şeridi](img/ekran-goruntuleri/telefon-yerli-diziler.jpg) |

| Filmler | Anime | Sayaçlar | Türler | Form gönderildi (açık tema) |
|---|---|---|---|---|
| ![Telefonda film şeridi](img/ekran-goruntuleri/telefon-filmler.jpg) | ![Telefonda anime şeridi](img/ekran-goruntuleri/telefon-anime.jpg) | ![Telefonda sayaçlar](img/ekran-goruntuleri/telefon-sayaclar.jpg) | ![Telefonda tür kartları](img/ekran-goruntuleri/telefon-turler.jpg) | ![Telefonda başarı mesajı](img/ekran-goruntuleri/telefon-form-basarili.png) |

## 10. Yapay zekâ, şablon ve kaynak kullanımı beyanı

- **Hazır şablon:** Hazır şablon kullanmadım; Claude tasarımı ve kodu bu proje için sıfırdan yazdı.
- **Video / eğitim:** Ders slaytlarını (HTML, CSS, JavaScript, fetch/async-await, güvenlik konuları), MDN Web Docs'u ve W3Schools'u başvuru kaynağı olarak kullandım.
- **Yapay zekâ:** Projede Anthropic'in **Claude** yapay zekâ asistanını kullandım. Claude; final projesi yönergesini madde madde çıkardı, site planını ve arayüz tasarımını önerdi, HTML/CSS/JavaScript kodunun ilk sürümünü yazdı, sonradan istediğim Christopher Nolan filmlerini, Miyazaki/Shinkai anime filmlerini, animasyon filmlerini (Kung Fu Panda, Ice Age, Madagascar, Zootopia vb.) ve The Mentalist, The 100, Dexter, The Blacklist, Supernatural, Kurtlar Vadisi Pusu, Prens gibi dizileri ekledi, film afişleri için Wikipedia API'sini bağladı, IMDb puanlarını web aramasıyla derledi, kendi kapak tasarımlarını bir Python betiğiyle üretti, otomatik tarayıcı testlerini çalıştırdı, form ve Keşfet ekranlarının görüntülerini test ortamında aldı, benim çektiğim ekran görüntülerini kırpıp README'ye yerleştirdi ve bu README'yi de benim anlattıklarıma ve kararlarıma göre yazdı.
- **Benim katkım:** Projenin konusunu ben belirledim: ilk sürüm bir kitap sitesiydi, dizi ve film rehberi olmasını istedim. Dizileri yerli ve yabancı diye ayırmayı, IMDb puanı en yüksek yapımların listede olmasını ve sitenin etkileşimli, profesyonel görünen bir arayüze sahip olmasını istedim. Listeye girecek yapımları ben seçtim: Christopher Nolan filmleri, The Mentalist, The 100, Dexter, The Blacklist, Supernatural, Kurtlar Vadisi Pusu, Prens, Miyazaki ve Shinkai'nin anime filmleri ile Kung Fu Panda, Ice Age, Madagascar ve Zootopia gibi animasyon filmleri. Arayüzdeki değişikliklere ben karar verdim; örneğin yabancı yapımların orijinal adlarıyla kalmasını ve ana sayfanın yapımları yönetmene göre değil türe göre ayırmasını istedim. Siteyi yayına aldıktan sonra film afişlerinin görünmediğini fark ettim; tarayıcının geliştirici araçlarındaki Network sekmesinden istekleri kontrol edip sonuçları paylaştım, Claude da bu sayede sorunun Wikipedia'nın istek sınırından kaynaklandığını bulup düzeltti. GitHub deposunu kendim oluşturdum, değişiklikleri GitHub Desktop ile commit'leyip depoya gönderdim, GitHub Pages ayarını yaparak siteyi yayına aldım ve her güncellemeden sonra siteyi canlı adresten kontrol ettim. README'deki ekran görüntülerinin çoğunu canlı siteden kendim çektim: masaüstü görüntülerini bilgisayarımda, telefon görüntülerini kendi telefonumda. Kodu satır satır okuyup ne yaptığını anladım; siteyi telefonumda ve bilgisayarımda test ettim.
