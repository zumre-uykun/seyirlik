/*
 * liste.js
 * Diziler sayfası: listeyi "Yerli diziler" ve "Yabancı diziler" diye iki grupta oluşturur;
 * yapım (yerli/yabancı), arama, tür çipleri, sıralama, "yalnızca listem" ve
 * ızgara/liste görünümüne göre kartları anında günceller.
 */
(() => {
  'use strict';

  const form = document.getElementById('filtreFormu');
  const kokenSecimi = document.getElementById('kokenSecimi');
  const aramaKutusu = document.getElementById('aramaKutusu');
  const turCipleri = document.getElementById('turCipleri');
  const siralamaSecimi = document.getElementById('siralamaSecimi');
  const sadeceListem = document.getElementById('sadeceListem');
  const gorunumDugmeleri = document.querySelectorAll('[data-gorunum]');
  const sonucBilgisi = document.getElementById('sonucBilgisi');
  const durumAlani = document.getElementById('listeDurum');
  const diziListesi = document.getElementById('diziListesi');
  const imdbNotu = document.getElementById('imdbNotu');

  const GRUPLAR = [
    { koken: 'yerli', baslik: 'Yerli diziler' },
    { koken: 'yabanci', baslik: 'Yabancı diziler' }
  ];

  let tumDiziler = [];
  let gorunenDiziler = []; // detay penceresinde önceki/sonraki için ekrandaki sıra
  let secilenTur = 'hepsi';
  let yedektenYuklendi = false;

  const siralayicilar = {
    puan: (a, b) => b.imdb - a.imdb || a.ad.localeCompare(b.ad, 'tr'),
    ad: (a, b) => a.ad.localeCompare(b.ad, 'tr'),
    yeni: (a, b) => b.baslangic - a.baslangic || a.ad.localeCompare(b.ad, 'tr'),
    eski: (a, b) => a.baslangic - b.baslangic || a.ad.localeCompare(b.ad, 'tr')
  };

  function seciliKoken() {
    return form.elements.koken.value || 'hepsi';
  }

  /* Tür çiplerini JSON'daki türlerden oluşturur */
  function turCipleriniOlustur(turler) {
    for (const [kod, ad] of Object.entries(turler)) {
      turCipleri.append(ogeOlustur('button', {
        sinif: 'cip',
        metin: ad,
        nitelikler: { type: 'button', 'data-tur': kod, 'aria-pressed': 'false' }
      }));
    }
  }

  function turSec(kod) {
    secilenTur = kod;
    turCipleri.querySelectorAll('[data-tur]').forEach((cip) => {
      cip.setAttribute('aria-pressed', String(cip.dataset.tur === kod));
    });
  }

  /* Izgara / liste görünümü: classList ile kapsayıcıya sınıf eklenir, seçim hatırlanır */
  function gorunumuAyarla(gorunum) {
    diziListesi.classList.toggle('dizi-gruplari--liste', gorunum === 'liste');
    gorunumDugmeleri.forEach((dugme) => {
      dugme.setAttribute('aria-pressed', String(dugme.dataset.gorunum === gorunum));
    });
    Depo.yaz(ANAHTARLAR.gorunum, gorunum);
  }

  /* Adres çubuğundaki ?koken=yerli&tur=suc&q=...&liste=1 değerlerini filtrelere uygular */
  function adrestenFiltreleriAl() {
    const parametreler = new URLSearchParams(window.location.search);
    const koken = parametreler.get('koken');
    const tur = parametreler.get('tur');
    const sorgu = parametreler.get('q');
    if (koken === 'yerli' || koken === 'yabanci') {
      form.elements.koken.value = koken;
    }
    if (tur && turCipleri.querySelector(`[data-tur="${CSS.escape(tur)}"]`)) {
      turSec(tur);
    }
    if (sorgu) {
      aramaKutusu.value = sorgu.slice(0, 60);
    }
    if (parametreler.get('liste') === '1') {
      sadeceListem.checked = true;
    }
  }

  /* Filtre değişince adres çubuğunu günceller; böylece süzülmüş liste paylaşılabilir */
  function adresiGuncelle() {
    const parametreler = new URLSearchParams();
    if (seciliKoken() !== 'hepsi') {
      parametreler.set('koken', seciliKoken());
    }
    if (secilenTur !== 'hepsi') {
      parametreler.set('tur', secilenTur);
    }
    if (aramaKutusu.value.trim()) {
      parametreler.set('q', aramaKutusu.value.trim());
    }
    if (sadeceListem.checked) {
      parametreler.set('liste', '1');
    }
    const yeniAdres = parametreler.toString() ? `?${parametreler}` : window.location.pathname;
    try {
      window.history.replaceState(null, '', yeniAdres);
    } catch (hata) {
      /* file:// ile açıldığında bazı tarayıcılar buna izin vermez; liste yine çalışır */
    }
  }

  /* Bir grup için başlık + kart ızgarası oluşturur */
  function grupOlustur(grup, diziler, baslangicSirasi) {
    const baslikId = `grup-${grup.koken}`;
    return ogeOlustur('section', { sinif: 'dizi-grubu', nitelikler: { 'aria-labelledby': baslikId } }, [
      ogeOlustur('h2', { sinif: 'dizi-grubu__baslik', nitelikler: { id: baslikId } }, [
        document.createTextNode(grup.baslik),
        ogeOlustur('span', { sinif: 'dizi-grubu__sayi', metin: `${diziler.length} dizi` })
      ]),
      ogeOlustur('div', { sinif: 'dizi-izgarasi' }, diziler.map((dizi, i) => afisKartiOlustur(dizi, baslangicSirasi + i)))
    ]);
  }

  function listeyiCiz() {
    const aranan = aramaIcinSadelestir(aramaKutusu.value);
    const koken = seciliKoken();
    const liste = IzlemeListesi.tumu();

    const sonuclar = tumDiziler
      .filter((dizi) => koken === 'hepsi' || dizi.koken === koken)
      .filter((dizi) => secilenTur === 'hepsi' || dizi.tur === secilenTur)
      .filter((dizi) => !aranan || aramaIcinSadelestir(`${dizi.ad} ${dizi.tvmazeAdi} ${dizi.ulke}`).includes(aranan))
      .filter((dizi) => !sadeceListem.checked || liste.includes(dizi.id))
      .sort(siralayicilar[siralamaSecimi.value] || siralayicilar.puan);

    // Sonuçlar yerli ve yabancı diye iki gruba ayrılır; boş kalan grup gösterilmez
    gorunenDiziler = [];
    const gruplar = GRUPLAR
      .map((grup) => ({ grup, diziler: sonuclar.filter((dizi) => dizi.koken === grup.koken) }))
      .filter(({ diziler }) => diziler.length > 0)
      .map(({ grup, diziler }) => {
        const oge = grupOlustur(grup, diziler, gorunenDiziler.length);
        gorunenDiziler.push(...diziler);
        return oge;
      });
    diziListesi.replaceChildren(...gruplar);
    sonucBilgisi.textContent = `${tumDiziler.length} diziden ${sonuclar.length} tanesi gösteriliyor.`;

    if (sonuclar.length === 0) {
      const yazilan = aramaKutusu.value.trim();
      let aciklama = 'Seçtiğin filtrelere uyan dizi yok. Filtreleri sıfırlamayı dene.';
      if (yazilan) {
        aciklama = `“${yazilan}” ile eşleşen dizi yok. Yazımı kontrol et ya da filtreleri sıfırla.`;
      } else if (sadeceListem.checked && liste.length === 0) {
        aciklama = 'İzleme listen henüz boş. Bir afişin köşesindeki ♡ düğmesine basarak dizi ekleyebilirsin.';
      }
      durumGoster(durumAlani, 'bilgi', 'Sonuç bulunamadı', aciklama);
    } else if (yedektenYuklendi) {
      yedekVeriUyarisiGoster(durumAlani);
    } else {
      durumGoster(durumAlani, null);
    }

    adresiGuncelle();
  }

  async function listeyiYukle() {
    durumGoster(durumAlani, 'yukleniyor', 'Diziler yükleniyor…', 'data/diziler.json okunuyor.');
    sonucBilgisi.textContent = '';

    try {
      const veri = await diziVerisiniGetir();
      tumDiziler = veri.diziler;
      yedektenYuklendi = Boolean(veri.yedektenYuklendi);
      if (turCipleri.children.length === 1) {
        turCipleriniOlustur(veri.turler);
      }
      imdbNotu.textContent = typeof veri.imdbNotu === 'string' ? veri.imdbNotu : '';
      adrestenFiltreleriAl();
      listeyiCiz();
    } catch (hata) {
      durumGoster(durumAlani, 'hata', 'Dizi listesi yüklenemedi.', hata.message, listeyiYukle);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const kayitliGorunum = Depo.oku(ANAHTARLAR.gorunum, 'izgara');
    gorunumuAyarla(kayitliGorunum === 'liste' ? 'liste' : 'izgara');

    // "input" olayı: her harf yazıldığında liste anında süzülür
    aramaKutusu.addEventListener('input', listeyiCiz);

    // "change" olayı: yapım seçimi (radyo düğmeleri), sıralama ve "yalnızca listem"
    kokenSecimi.addEventListener('change', listeyiCiz);
    siralamaSecimi.addEventListener('change', listeyiCiz);
    sadeceListem.addEventListener('change', listeyiCiz);

    // "click" olayı: tür çipleri ve görünüm düğmeleri
    turCipleri.addEventListener('click', (olay) => {
      const cip = olay.target.closest('[data-tur]');
      if (cip) {
        turSec(cip.dataset.tur);
        listeyiCiz();
      }
    });
    gorunumDugmeleri.forEach((dugme) => {
      dugme.addEventListener('click', () => gorunumuAyarla(dugme.dataset.gorunum));
    });

    // Enter'a basılınca sayfa yenilenmesin
    form.addEventListener('submit', (olay) => {
      olay.preventDefault();
      listeyiCiz();
    });

    // "reset" olayı alanları temizledikten sonra tür çipini de sıfırla ve listeyi yeniden çiz
    form.addEventListener('reset', () => {
      setTimeout(() => {
        turSec('hepsi');
        listeyiCiz();
      }, 0);
    });

    // "/" tuşu arama kutusuna atlar (bir alana yazı yazılmıyorsa)
    document.addEventListener('keydown', (olay) => {
      const yaziAlani = olay.target.closest('input, textarea, select, [contenteditable="true"]');
      if (olay.key === '/' && !yaziAlani && !document.querySelector('dialog[open]')) {
        olay.preventDefault();
        aramaKutusu.focus();
      }
    });

    kartTiklamalariniDinle(diziListesi, () => gorunenDiziler);

    // "Yalnızca listem" açıkken listeden çıkarılan dizi kartı da kaybolsun
    document.addEventListener('listedegisti', () => {
      if (sadeceListem.checked) {
        listeyiCiz();
      }
    });

    listeyiYukle();
  });
})();
