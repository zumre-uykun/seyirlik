/*
 * diziler.js
 * Ana sayfa ve Dizi & Film sayfasının ortak kullandığı kodlar:
 *   - data/diziler.json dosyasını (diziler ve filmler) fetch + async/await ile okuma
 *   - afişleri canlı yükleme ve localStorage'da önbellekleme. İki anahtarsız API kullanılır:
 *       dizilerde TVmaze, filmlerde (ve TVmaze'de afişi olmayan dizilerde) Wikipedia
 *     Afiş bulunamazsa Seyirlik'in kendi kapak tasarımı kalır.
 *   - bir kayıttan createElement ile afiş kartı oluşturma
 *   - dizi ayrıntılarını gösteren detay penceresi (<dialog>)
 *   - kartlardaki düğmeleri dinleme (olay yetkilendirme)
 */
'use strict';

const VERI_ADRESI = 'data/diziler.json';
const YEDEK_AFIS_DESENI = /^img\/yedek-afisler\/[a-z0-9-]+\.svg$/;
const YEREL_AFIS_DESENI = /^img\/afisler\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/;
const TVMAZE_ARAMA_ADRESI = 'https://api.tvmaze.com/search/shows';
const TVMAZE_AFIS_DESENI = /^https:\/\/static\.tvmaze\.com\/uploads\/images\/[a-z_]+\/\d+\/\d+\.(jpg|jpeg|png)$/;
const VIKIPEDI_API_ADRESLERI = {
  en: 'https://en.wikipedia.org/w/api.php',
  tr: 'https://tr.wikipedia.org/w/api.php'
};
// "en:Inception" ya da "tr:Ezel (dizi)" biçimi: dil kodu + madde adı
const VIKIPEDI_SAYFA_DESENI = /^(en|tr):([^\n#<>[\]{}|]{1,120})$/;
const VIKIPEDI_AFIS_DESENI = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/(en|tr|commons)\/[^\s"<>\\]+$/;
const AFIS_ONBELLEK_SURESI_MS = 7 * 24 * 60 * 60 * 1000; // 7 gün
const AFIS_ONBELLEK_SURUMU = 2; // afiş kaynakları değişince eski önbellek kayıtları geçersiz sayılır

/* ---------- Veri ---------- */

/*
 * Dizi verisini getirir.
 * Site sunucu olmadan (file:// ile, çift tıklanarak) açıldığında tarayıcılar
 * fetch isteğini güvenlik nedeniyle engeller. Bu durumda js/yedek-veri.js yüklenir
 * ve sayfada bunu anlatan bir bilgi kutusu gösterilir.
 */
async function diziVerisiniGetir() {
  try {
    const yanit = await fetch(VERI_ADRESI, { cache: 'no-cache' });
    if (!yanit.ok) {
      throw new Error(`Dizi verisi alınamadı (sunucu yanıtı: ${yanit.status}).`);
    }
    const veri = await yanit.json();
    if (!veri || !Array.isArray(veri.diziler)) {
      throw new Error('Dizi verisi beklenen biçimde değil.');
    }
    return veri;
  } catch (hata) {
    if (window.location.protocol === 'file:') {
      const yedek = await yedekVeriyiYukle();
      return { ...yedek, yedektenYuklendi: true };
    }
    if (hata instanceof TypeError) {
      throw new Error('Sunucuya bağlanılamadı. İnternet bağlantını kontrol et.');
    }
    throw hata;
  }
}

/* js/yedek-veri.js dosyasını yalnızca gerektiğinde sayfaya ekler */
function yedekVeriyiYukle() {
  return new Promise((coz, reddet) => {
    if (window.YEDEK_DIZI_VERISI) {
      coz(window.YEDEK_DIZI_VERISI);
      return;
    }
    const betik = document.createElement('script');
    betik.src = 'js/yedek-veri.js';
    betik.addEventListener('load', () => {
      if (window.YEDEK_DIZI_VERISI) {
        coz(window.YEDEK_DIZI_VERISI);
      } else {
        reddet(new Error('Yedek dizi verisi okunamadı.'));
      }
    });
    betik.addEventListener('error', () => reddet(new Error('Yedek dizi verisi dosyası bulunamadı.')));
    document.head.append(betik);
  });
}

/* file:// ile açıldığında gösterilecek açıklama */
function yedekVeriUyarisiGoster(kapsayici) {
  durumGoster(
    kapsayici,
    'bilgi',
    'Sayfa doğrudan dosyadan açıldı, yedek veri kullanılıyor.',
    'Tarayıcılar file:// adresinde fetch ile data/diziler.json okunmasına izin vermez. Asıl veriyi görmek için projeyi VS Code Live Server ile ya da canlı site adresinden aç.'
  );
}

/* Arama için metni sadeleştirir: küçük harf + Türkçe karakterleri İngilizce karşılığına çevirir */
function aramaIcinSadelestir(metin) {
  const tablo = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  return metin
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (harf) => tablo[harf])
    .trim();
}

/* "Yabancı film", "Yerli dizi" gibi kısa etiket */
function kokenBicimEtiketi(dizi) {
  return `${dizi.kokenAdi} ${dizi.bicimAdi.toLocaleLowerCase('tr')}`;
}

/* "2008–2013", tek yıllık diziler için "2019", süren diziler için "2013– (devam ediyor)" */
function yayinYillari(dizi) {
  if (dizi.bitis === null) {
    return `${dizi.baslangic}– (devam ediyor)`;
  }
  return dizi.baslangic === dizi.bitis ? String(dizi.baslangic) : `${dizi.baslangic}–${dizi.bitis}`;
}

/* ---------- Afişler (TVmaze + Wikipedia) ---------- */

const bekleyenAfisler = new Map(); // aynı dizi için aynı anda iki istek gitmesin

/*
 * İstek kuyrukları. TVmaze kısa sürede çok istek gelirse yanıt vermez; bu yüzden aynı anda
 * en fazla 2 istek gider ve aralarında kısa bir bekleme olur. Wikipedia daha hızlı yanıt verir.
 */
const KUYRUKLAR = {
  tvmaze: { bekleyen: [], calisan: 0, enFazla: 2, beklemeMs: 350 },
  vikipedi: { bekleyen: [], calisan: 0, enFazla: 4, beklemeMs: 0 }
};

function afisOnbelleginiOku(id) {
  const tumu = Depo.oku(ANAHTARLAR.afisler, {});
  const kayit = tumu && typeof tumu === 'object' ? tumu[id] : null;
  if (kayit && kayit.surum === AFIS_ONBELLEK_SURUMU && typeof kayit.zaman === 'number'
      && Date.now() - kayit.zaman < AFIS_ONBELLEK_SURESI_MS) {
    return kayit;
  }
  return null;
}

function afisOnbellegineYaz(id, afis) {
  const tumu = Depo.oku(ANAHTARLAR.afisler, {});
  const yeni = tumu && typeof tumu === 'object' ? tumu : {};
  yeni[id] = {
    orta: afis ? afis.orta : null,
    buyuk: afis ? afis.buyuk : null,
    zaman: Date.now(),
    surum: AFIS_ONBELLEK_SURUMU
  };
  Depo.yaz(ANAHTARLAR.afisler, yeni);
}

function guvenliAfisAdresi(adres) {
  return typeof adres === 'string' && TVMAZE_AFIS_DESENI.test(adres) ? adres : null;
}

/* TVmaze'ye sorar; adı ve ilk yayın yılı tutan dizinin afiş adreslerini döndürür (yoksa null) */
async function tvmazeAfisiniBul(dizi) {
  const parametreler = new URLSearchParams({ q: dizi.tvmazeAdi });
  const yanit = await fetch(`${TVMAZE_ARAMA_ADRESI}?${parametreler}`);
  if (!yanit.ok) {
    throw new Error(`TVmaze yanıtı: ${yanit.status}`);
  }
  const sonuclar = await yanit.json();
  if (!Array.isArray(sonuclar)) {
    return null;
  }
  // Aynı adlı başka bir diziyle karışmasın diye ilk yayın yılı da karşılaştırılır
  const eslesen = sonuclar
    .map((sonuc) => sonuc && sonuc.show)
    .find((aday) => aday && typeof aday.premiered === 'string' && aday.premiered.startsWith(String(dizi.baslangic)));
  if (!eslesen || !eslesen.image) {
    return null;
  }
  const orta = guvenliAfisAdresi(eslesen.image.medium);
  const buyuk = guvenliAfisAdresi(eslesen.image.original) || orta;
  return orta ? { orta, buyuk } : null;
}

function guvenliVikipediAdresi(adres) {
  return typeof adres === 'string' && VIKIPEDI_AFIS_DESENI.test(adres) ? adres : null;
}

/* "en:Inception" -> { dil: 'en', baslik: 'Inception' }; geçersizse null */
function vikipediSayfasiniCoz(dizi) {
  const eslesme = typeof dizi.vikipediSayfasi === 'string' ? dizi.vikipediSayfasi.match(VIKIPEDI_SAYFA_DESENI) : null;
  return eslesme ? { dil: eslesme[1], baslik: eslesme[2] } : null;
}

/*
 * Wikipedia'ya sorar; maddenin ana görselini (filmlerde afiş) döndürür (yoksa null).
 * MediaWiki API'si anahtar istemez; origin=* tarayıcıdan doğrudan çağrılabilmesini sağlar.
 * pilicense=any: film afişleri telifli olduğu için "yalnızca özgür görseller" süzgeci kapatılır.
 * Görsel projeye kopyalanmaz, Wikipedia'nın sunucusundan gösterilir.
 */
async function vikipediAfisiniBul(dizi) {
  const sayfa = vikipediSayfasiniCoz(dizi);
  if (!sayfa) {
    return null;
  }
  const parametreler = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    redirects: '1',
    prop: 'pageimages',
    piprop: 'thumbnail|original',
    pithumbsize: '400',
    pilicense: 'any',
    titles: sayfa.baslik
  });
  const yanit = await fetch(`${VIKIPEDI_API_ADRESLERI[sayfa.dil]}?${parametreler}`);
  if (!yanit.ok) {
    throw new Error(`Wikipedia yanıtı: ${yanit.status}`);
  }
  const veri = await yanit.json();
  const madde = veri && veri.query && Array.isArray(veri.query.pages) ? veri.query.pages[0] : null;
  if (!madde || madde.missing) {
    return null;
  }
  const orta = guvenliVikipediAdresi(madde.thumbnail && madde.thumbnail.source);
  const buyuk = guvenliVikipediAdresi(madde.original && madde.original.source) || orta;
  return orta ? { orta, buyuk } : null;
}

/* Bir işi kuyruğa ekler; sırası gelince çalıştırır ve sonucunu döndürür */
function kuyrugaEkle(adi, is) {
  return new Promise((coz, reddet) => {
    KUYRUKLAR[adi].bekleyen.push({ is, coz, reddet });
    kuyruguIslet(adi);
  });
}

function kuyruguIslet(adi) {
  const kuyruk = KUYRUKLAR[adi];
  while (kuyruk.calisan < kuyruk.enFazla && kuyruk.bekleyen.length > 0) {
    const { is, coz, reddet } = kuyruk.bekleyen.shift();
    kuyruk.calisan += 1;
    is()
      .then(coz, reddet)
      .finally(() => {
        setTimeout(() => {
          kuyruk.calisan -= 1;
          kuyruguIslet(adi);
        }, kuyruk.beklemeMs);
      });
  }
}

/* Dizilerde önce TVmaze, bulunamazsa Wikipedia; filmlerde doğrudan Wikipedia */
async function afisKaynagindanBul(dizi) {
  if (typeof dizi.tvmazeAdi === 'string' && dizi.tvmazeAdi !== '') {
    try {
      const afis = await kuyrugaEkle('tvmaze', () => tvmazeAfisiniBul(dizi));
      if (afis) {
        return afis;
      }
    } catch (hata) {
      // TVmaze'ye ulaşılamadı: Wikipedia maddesi yoksa hata yukarı iletilir (sonuç önbelleğe yazılmaz)
      if (!vikipediSayfasiniCoz(dizi)) {
        throw hata;
      }
    }
  }
  return kuyrugaEkle('vikipedi', () => vikipediAfisiniBul(dizi));
}

/* Bir dizinin afiş adreslerini verir: { orta, buyuk } ya da null */
function afisBilgisiniAl(dizi) {
  if (typeof dizi.yerelAfis === 'string' && YEREL_AFIS_DESENI.test(dizi.yerelAfis)) {
    return Promise.resolve({ orta: dizi.yerelAfis, buyuk: dizi.yerelAfis });
  }
  // Ne TVmaze'de ne Wikipedia'da karşılığı olan kayıtlar için istek gönderilmez
  const tvmazeVar = typeof dizi.tvmazeAdi === 'string' && dizi.tvmazeAdi !== '';
  if (!tvmazeVar && !vikipediSayfasiniCoz(dizi)) {
    return Promise.resolve(null);
  }
  const onbellek = afisOnbelleginiOku(dizi.id);
  if (onbellek) {
    return Promise.resolve(onbellek.orta ? { orta: onbellek.orta, buyuk: onbellek.buyuk || onbellek.orta } : null);
  }
  if (!bekleyenAfisler.has(dizi.id)) {
    const soz = afisKaynagindanBul(dizi)
      .then((afis) => {
        afisOnbellegineYaz(dizi.id, afis);
        return afis;
      })
      .catch(() => null); // bağlantı yoksa yedek tasarım kalır
    bekleyenAfisler.set(dizi.id, soz);
    soz.finally(() => bekleyenAfisler.delete(dizi.id));
  }
  return bekleyenAfisler.get(dizi.id);
}

function yedekAfisAdresi(dizi) {
  return YEDEK_AFIS_DESENI.test(dizi.yedekAfis) ? dizi.yedekAfis : 'img/logo.svg';
}

/*
 * Bir <img> öğesine afiş yerleştirir: önce Seyirlik'in kendi kapak tasarımı görünür,
 * gerçek afiş yüklenince onunla değiştirilir. boyut: 'orta' | 'buyuk'
 */
async function afisiYerlestir(resim, dizi, boyut = 'orta') {
  // Aynı <img> kısa sürede başka bir diziye geçerse (detay penceresi) eski afiş yazılmasın
  resim.dataset.dizi = dizi.id;
  resim.classList.add('afis-karti__resim--yukleniyor');
  const afis = await afisBilgisiniAl(dizi);
  const adres = afis ? afis[boyut] : null;
  if (!adres || resim.dataset.dizi !== dizi.id) {
    resim.classList.remove('afis-karti__resim--yukleniyor');
    return null;
  }
  return new Promise((coz) => {
    const onYukleme = new Image();
    onYukleme.addEventListener('load', () => {
      if (resim.dataset.dizi !== dizi.id) {
        coz(null);
        return;
      }
      resim.src = adres;
      resim.alt = `${dizi.ad} ${dizi.bicim === 'film' ? 'filminin' : 'dizisinin'} afişi`;
      resim.classList.remove('afis-karti__resim--yukleniyor');
      coz(adres);
    });
    onYukleme.addEventListener('error', () => {
      resim.classList.remove('afis-karti__resim--yukleniyor');
      coz(null);
    });
    onYukleme.src = adres;
  });
}

function afisResmiOlustur(dizi, sinif, boyut = 'orta') {
  const resim = ogeOlustur('img', {
    sinif,
    nitelikler: {
      src: yedekAfisAdresi(dizi),
      alt: `${dizi.ad} için Seyirlik kapak tasarımı`,
      width: '240',
      height: '360',
      loading: 'lazy'
    }
  });
  afisiYerlestir(resim, dizi, boyut);
  return resim;
}

/* ---------- Afiş kartı ---------- */

function listeDugmesiniGuncelle(dugme, listede) {
  dugme.setAttribute('aria-pressed', String(listede));
  const kalp = dugme.querySelector('.kalp');
  if (kalp) {
    kalp.textContent = listede ? '♥' : '♡';
  }
}

/* Bir dizi nesnesinden afiş kartı (article) oluşturur. Bütün metinler textContent ile yazılır. */
function afisKartiOlustur(dizi, sira = 0) {
  const kart = ogeOlustur('article', {
    sinif: 'afis-karti',
    nitelikler: { 'data-id': dizi.id, 'aria-label': dizi.ad }
  });
  kart.style.animationDelay = `${Math.min(sira, 12) * 35}ms`;

  const acDugmesi = ogeOlustur('button', {
    sinif: 'afis-karti__ac',
    nitelikler: { type: 'button', 'data-eylem': 'detay', 'aria-label': `${dizi.ad}: ayrıntıları aç` }
  }, [
    afisResmiOlustur(dizi, 'afis-karti__resim'),
    ogeOlustur('span', { sinif: 'afis-karti__katman', metin: 'Ayrıntılar →', nitelikler: { 'aria-hidden': 'true' } })
  ]);

  const listeDugmesi = ogeOlustur('button', {
    sinif: 'afis-karti__liste',
    nitelikler: { type: 'button', 'data-eylem': 'liste', 'aria-label': `${dizi.ad}: izleme listeme ekle` }
  }, [ogeOlustur('span', { sinif: 'kalp', nitelikler: { 'aria-hidden': 'true' } })]);
  listeDugmesiniGuncelle(listeDugmesi, IzlemeListesi.icindeMi(dizi.id));

  // Dizilerde tür, filmlerde yönetmen gösterilir
  const ayrinti = dizi.bicim === 'film' && dizi.yonetmen ? dizi.yonetmen : dizi.turAdi;
  const bilgi = ogeOlustur('p', { sinif: 'afis-karti__bilgi' }, [
    ogeOlustur('span', { sinif: `koken-rozeti koken-rozeti--${dizi.koken}`, metin: kokenBicimEtiketi(dizi) }),
    document.createTextNode(` ${yayinYillari(dizi)} · ${ayrinti}`)
  ]);

  kart.append(
    acDugmesi,
    ogeOlustur('span', { sinif: 'imdb-rozeti afis-karti__puan', metin: `IMDb ${dizi.imdb.toFixed(1)}` }),
    listeDugmesi,
    ogeOlustur('div', { sinif: 'afis-karti__metin' }, [
      ogeOlustur('h3', { sinif: 'afis-karti__baslik', metin: dizi.ad }),
      bilgi,
      ogeOlustur('p', { sinif: 'afis-karti__ozet', metin: dizi.ozet })
    ])
  );
  return kart;
}

/* İzleme listesine ekler/çıkarır ve "Geri al" düğmeli bildirim gösterir */
function listeyeEkleCikar(dizi) {
  const listede = IzlemeListesi.degistir(dizi.id);
  bildirimGoster(
    listede ? `${dizi.ad} izleme listene eklendi.` : `${dizi.ad} izleme listenden çıkarıldı.`,
    () => IzlemeListesi.degistir(dizi.id)
  );
  return listede;
}

/* Liste değişince sayfadaki bütün kartların kalp düğmeleri eşitlenir */
document.addEventListener('listedegisti', (olay) => {
  document.querySelectorAll('.afis-karti').forEach((kart) => {
    if (kart.dataset.id === olay.detail.id) {
      listeDugmesiniGuncelle(kart.querySelector('.afis-karti__liste'), olay.detail.listede);
    }
  });
});

/* ---------- Detay penceresi (<dialog>) ---------- */

const DetayPenceresi = {
  pencere: null,
  diziler: [],
  sira: 0,
  ogeler: {},

  olustur() {
    const o = this.ogeler;
    o.afis = ogeOlustur('img', { sinif: 'detay__afis', nitelikler: { alt: '', width: '280', height: '420' } });
    o.rozetler = ogeOlustur('div', { sinif: 'detay__rozetler' });
    o.baslik = ogeOlustur('h2', { sinif: 'detay__baslik', nitelikler: { id: 'detayBaslik' } });
    o.bilgi = ogeOlustur('p', { sinif: 'detay__bilgi' });
    o.puan = ogeOlustur('span', { sinif: 'imdb-rozeti' });
    o.cubuk = ogeOlustur('span', { sinif: 'puan-cubugu__dolu' });
    o.ozet = ogeOlustur('p', { sinif: 'detay__ozet' });
    o.listeDugmesi = ogeOlustur('button', { sinif: 'dugme dugme--birincil dugme--liste', nitelikler: { type: 'button' } });
    o.tvmaze = ogeOlustur('a', {
      sinif: 'dugme dugme--ikincil',
      metin: "TVmaze'de ara ↗",
      nitelikler: { target: '_blank', rel: 'noopener noreferrer' }
    });
    o.vikipedi = ogeOlustur('a', {
      sinif: 'dugme dugme--ikincil',
      metin: "Wikipedia'da aç ↗",
      nitelikler: { target: '_blank', rel: 'noopener noreferrer' }
    });
    o.onceki = ogeOlustur('button', { sinif: 'dugme dugme--sade dugme--kucuk', metin: '‹ Önceki', nitelikler: { type: 'button' } });
    o.sonraki = ogeOlustur('button', { sinif: 'dugme dugme--sade dugme--kucuk', metin: 'Sonraki ›', nitelikler: { type: 'button' } });
    o.sayac = ogeOlustur('span', { nitelikler: { 'aria-live': 'polite' } });
    const kapat = ogeOlustur('button', {
      sinif: 'yuvarlak-dugme detay__kapat',
      metin: '✕',
      nitelikler: { type: 'button', 'aria-label': 'Pencereyi kapat' }
    });

    this.pencere = ogeOlustur('dialog', {
      sinif: 'detay',
      nitelikler: { id: 'detayPenceresi', 'aria-labelledby': 'detayBaslik' }
    }, [
      ogeOlustur('div', { sinif: 'detay__ic' }, [
        kapat,
        ogeOlustur('div', { sinif: 'detay__afis-kutusu' }, [o.afis]),
        ogeOlustur('div', { sinif: 'detay__govde' }, [
          o.rozetler,
          o.baslik,
          o.bilgi,
          ogeOlustur('div', { sinif: 'puan-cubugu' }, [
            o.puan,
            ogeOlustur('span', { sinif: 'puan-cubugu__yol', nitelikler: { 'aria-hidden': 'true' } }, [o.cubuk])
          ]),
          o.ozet,
          ogeOlustur('div', { sinif: 'detay__eylemler' }, [o.listeDugmesi, o.tvmaze, o.vikipedi]),
          ogeOlustur('div', { sinif: 'detay__gezinme' }, [o.onceki, o.sayac, o.sonraki])
        ])
      ])
    ]);
    document.body.append(this.pencere);

    kapat.addEventListener('click', () => this.pencere.close());
    // Pencerenin dışındaki karartılmış alana tıklanınca kapanır
    this.pencere.addEventListener('click', (olay) => {
      if (olay.target === this.pencere) {
        this.pencere.close();
      }
    });
    // Sol/sağ ok tuşlarıyla önceki/sonraki dizi
    this.pencere.addEventListener('keydown', (olay) => {
      if (olay.key === 'ArrowLeft') {
        this.git(-1);
      } else if (olay.key === 'ArrowRight') {
        this.git(1);
      }
    });
    o.onceki.addEventListener('click', () => this.git(-1));
    o.sonraki.addEventListener('click', () => this.git(1));
    o.listeDugmesi.addEventListener('click', () => listeyeEkleCikar(this.diziler[this.sira]));
    document.addEventListener('listedegisti', () => {
      if (this.pencere.open) {
        this.listeDugmesiniYaz();
      }
    });
  },

  listeDugmesiniYaz() {
    const dizi = this.diziler[this.sira];
    const listede = IzlemeListesi.icindeMi(dizi.id);
    this.ogeler.listeDugmesi.setAttribute('aria-pressed', String(listede));
    this.ogeler.listeDugmesi.textContent = listede ? '♥ Listemde' : '♡ Listeme ekle';
  },

  doldur() {
    const o = this.ogeler;
    const dizi = this.diziler[this.sira];
    o.afis.src = yedekAfisAdresi(dizi);
    o.afis.alt = `${dizi.ad} için Seyirlik kapak tasarımı`;
    afisiYerlestir(o.afis, dizi, 'buyuk');
    o.rozetler.replaceChildren(
      ogeOlustur('span', { sinif: `koken-rozeti koken-rozeti--${dizi.koken}`, metin: kokenBicimEtiketi(dizi) }),
      ogeOlustur('span', { sinif: 'koken-rozeti', metin: dizi.turAdi })
    );
    o.baslik.textContent = dizi.ad;
    o.bilgi.textContent = [yayinYillari(dizi), dizi.ulke, dizi.yonetmen ? `Yönetmen: ${dizi.yonetmen}` : null].filter(Boolean).join(' · ');
    o.puan.textContent = `IMDb ${dizi.imdb.toFixed(1)} / 10`;
    o.cubuk.style.setProperty('--oran', String(dizi.imdb / 10));
    o.ozet.textContent = dizi.ozet;
    // TVmaze yalnızca dizileri kapsar; filmlerde onun yerine Wikipedia maddesi bağlanır
    o.tvmaze.hidden = !dizi.tvmazeAdi;
    if (dizi.tvmazeAdi) {
      o.tvmaze.href = `https://www.tvmaze.com/search?${new URLSearchParams({ q: dizi.tvmazeAdi })}`;
    }
    const vikipedi = dizi.tvmazeAdi ? null : vikipediSayfasiniCoz(dizi);
    o.vikipedi.hidden = !vikipedi;
    if (vikipedi) {
      o.vikipedi.href = `https://${vikipedi.dil}.wikipedia.org/wiki/${encodeURIComponent(vikipedi.baslik.replace(/ /g, '_'))}`;
    }
    o.sayac.textContent = `${this.sira + 1} / ${this.diziler.length}`;
    o.onceki.disabled = this.diziler.length < 2;
    o.sonraki.disabled = this.diziler.length < 2;
    this.listeDugmesiniYaz();
  },

  git(adim) {
    this.sira = (this.sira + adim + this.diziler.length) % this.diziler.length;
    this.doldur();
  },

  ac(diziler, sira) {
    if (!this.pencere) {
      this.olustur();
    }
    this.diziler = diziler;
    this.sira = Math.max(0, sira);
    this.doldur();
    if (!this.pencere.open) {
      this.pencere.showModal();
    }
  }
};

/*
 * Kart düğmelerine tek tek dinleyici eklemek yerine kapsayıcıyı dinler (olay yetkilendirme).
 * dizileriGetir(): detay penceresinde önceki/sonraki ile gezilecek dizileri döndürür.
 */
function kartTiklamalariniDinle(kapsayici, dizileriGetir) {
  kapsayici.addEventListener('click', (olay) => {
    const dugme = olay.target.closest('button[data-eylem]');
    if (!dugme || !kapsayici.contains(dugme)) {
      return;
    }
    const id = dugme.closest('.afis-karti').dataset.id;
    const diziler = dizileriGetir();
    const sira = diziler.findIndex((dizi) => dizi.id === id);
    if (sira === -1) {
      return;
    }

    if (dugme.dataset.eylem === 'liste') {
      listeyeEkleCikar(diziler[sira]);
    }
    if (dugme.dataset.eylem === 'detay') {
      DetayPenceresi.ac(diziler, sira);
    }
  });
}
