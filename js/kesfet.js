/*
 * kesfet.js
 * TVmaze API ile canlı dizi araması (afişler dahil).
 * API ücretsizdir ve ANAHTAR GEREKTİRMEZ; bu yüzden depoda gizli bir bilgi yoktur.
 * Belgeler: https://www.tvmaze.com/api
 */
(() => {
  'use strict';

  const ARAMA_ADRESI = 'https://api.tvmaze.com/search/shows';
  const AFIS_DESENI = /^https:\/\/static\.tvmaze\.com\/uploads\/images\/[a-z_]+\/\d+\/\d+\.(jpg|jpeg|png)$/;
  const SAYFA_DESENI = /^https:\/\/www\.tvmaze\.com\/shows\/\d+\/[a-z0-9-]*$/;
  const ZAMAN_ASIMI_MS = 12000;
  const EN_FAZLA_SON_ARAMA = 5;

  const form = document.getElementById('kesfetFormu');
  const kutu = document.getElementById('kesfetKutusu');
  const hataYazisi = document.getElementById('kesfetHata');
  const araDugmesi = document.getElementById('kesfetDugmesi');
  const hizliAramalar = document.getElementById('hizliAramalar');
  const sonAramaKutusu = document.getElementById('sonAramaKutusu');
  const sonAramalar = document.getElementById('sonAramalar');
  const bilgi = document.getElementById('kesfetBilgi');
  const durumAlani = document.getElementById('kesfetDurum');
  const sonuclar = document.getElementById('kesfetSonuclari');

  let etkinIstek = null;

  /* ---------- Son aramalar (localStorage) ---------- */
  function sonAramalariOku() {
    const liste = Depo.oku(ANAHTARLAR.sonAramalar, []);
    return Array.isArray(liste) ? liste.filter((oge) => typeof oge === 'string').slice(0, EN_FAZLA_SON_ARAMA) : [];
  }

  function sonAramayaEkle(sorgu) {
    const liste = sonAramalariOku().filter((oge) => oge.toLocaleLowerCase('tr') !== sorgu.toLocaleLowerCase('tr'));
    liste.unshift(sorgu);
    Depo.yaz(ANAHTARLAR.sonAramalar, liste.slice(0, EN_FAZLA_SON_ARAMA));
    sonAramalariCiz();
  }

  function sonAramalariCiz() {
    const liste = sonAramalariOku();
    sonAramaKutusu.hidden = liste.length === 0;
    const cipler = liste.map((sorgu) => ogeOlustur('button', {
      sinif: 'cip',
      metin: sorgu,
      nitelikler: { type: 'button', 'data-sorgu': sorgu }
    }));
    const temizle = ogeOlustur('button', {
      sinif: 'cip',
      metin: 'Geçmişi temizle ✕',
      nitelikler: { type: 'button', 'data-eylem': 'temizle' }
    });
    sonAramalar.replaceChildren(...cipler, temizle);
  }

  /* ---------- Sonuç kartı ---------- */

  /* TVmaze özetleri <p>, <b> gibi etiketler içerir. DOMParser metni çalıştırmadan ayrıştırır;
     sadece düz metin (textContent) alınır, sayfaya HTML olarak hiçbir şey eklenmez. */
  function etiketsizMetin(html) {
    if (typeof html !== 'string' || html === '') {
      return '';
    }
    const belge = new DOMParser().parseFromString(html, 'text/html');
    belge.querySelectorAll('script, style').forEach((oge) => oge.remove());
    const metin = belge.body.textContent || '';
    const temiz = metin.replace(/\s+/g, ' ').trim();
    return temiz.length > 180 ? `${temiz.slice(0, 177)}…` : temiz;
  }

  function sonucKartiOlustur(dizi, sira) {
    const ad = typeof dizi.name === 'string' ? dizi.name : 'Adı bilinmeyen dizi';
    const baslangic = typeof dizi.premiered === 'string' ? dizi.premiered.slice(0, 4) : '';
    const bitis = typeof dizi.ended === 'string' ? dizi.ended.slice(0, 4) : '';
    let yillar = baslangic;
    if (baslangic && bitis && bitis !== baslangic) {
      yillar = `${baslangic}–${bitis}`;
    } else if (baslangic && !bitis && dizi.status === 'Running') {
      yillar = `${baslangic}– (devam ediyor)`;
    }
    const turler = Array.isArray(dizi.genres) ? dizi.genres.filter((tur) => typeof tur === 'string').slice(0, 3).join(', ') : '';
    const puan = dizi.rating && typeof dizi.rating.average === 'number' ? dizi.rating.average : null;
    const ozet = etiketsizMetin(dizi.summary);

    const kart = ogeOlustur('article', { sinif: 'dizi-karti' });
    kart.style.animationDelay = `${Math.min(sira, 12) * 40}ms`;

    // Afiş yalnızca TVmaze'nin görsel sunucusundan gelen, beklenen biçimdeki adresle gösterilir
    const afisAdresi = dizi.image && typeof dizi.image.medium === 'string' ? dizi.image.medium : '';
    let afis;
    if (AFIS_DESENI.test(afisAdresi)) {
      afis = ogeOlustur('img', {
        sinif: 'dizi-karti__afis',
        nitelikler: { src: afisAdresi, alt: `${ad} dizisinin afişi`, width: '210', height: '295', loading: 'lazy' }
      });
      afis.addEventListener('error', () => {
        afis.replaceWith(bosAfisOlustur(ad));
      });
    } else {
      afis = bosAfisOlustur(ad);
    }

    const eylemler = ogeOlustur('div', { sinif: 'dizi-karti__eylemler' });
    if (typeof dizi.url === 'string' && SAYFA_DESENI.test(dizi.url)) {
      eylemler.append(ogeOlustur('a', {
        sinif: 'kucuk-dugme',
        metin: "TVmaze'de aç ↗",
        nitelikler: { href: dizi.url, target: '_blank', rel: 'noopener noreferrer' }
      }));
    }

    kart.append(afis, ogeOlustur('div', { sinif: 'dizi-karti__govde' }, [
      turler ? ogeOlustur('p', { sinif: 'dizi-karti__tur', metin: turler }) : null,
      ogeOlustur('h3', { sinif: 'dizi-karti__baslik', metin: ad }),
      yillar ? ogeOlustur('p', { sinif: 'dizi-karti__bilgi', metin: yillar }) : null,
      puan !== null ? ogeOlustur('p', { sinif: 'dizi-karti__puan', metin: `★ ${puan.toFixed(1)} / 10 (TVmaze)` }) : null,
      ozet ? ogeOlustur('p', { sinif: 'dizi-karti__kisa-ozet', metin: ozet }) : null,
      eylemler
    ]));
    return kart;
  }

  function bosAfisOlustur(ad) {
    return ogeOlustur('div', {
      sinif: 'dizi-karti__afis dizi-karti__afis--bos',
      metin: ad.charAt(0).toLocaleUpperCase('tr'),
      nitelikler: { role: 'img', 'aria-label': `${ad} için afiş yok` }
    });
  }

  /* ---------- Arama (fetch + async/await) ---------- */
  async function tvmazedeAra(sorgu) {
    // Önceki istek hâlâ sürüyorsa iptal edilir
    if (etkinIstek) {
      etkinIstek.abort();
    }
    const denetleyici = new AbortController();
    etkinIstek = denetleyici;
    let zamanAsimiOldu = false;
    const zamanlayici = setTimeout(() => {
      zamanAsimiOldu = true;
      denetleyici.abort();
    }, ZAMAN_ASIMI_MS);

    // Yükleniyor durumu
    araDugmesi.disabled = true;
    araDugmesi.textContent = 'Aranıyor…';
    bilgi.textContent = '';
    sonuclar.replaceChildren();
    durumGoster(durumAlani, 'yukleniyor', `“${sorgu}” aranıyor…`, "TVmaze'den yanıt bekleniyor.");

    try {
      const parametreler = new URLSearchParams({ q: sorgu });
      const yanit = await fetch(`${ARAMA_ADRESI}?${parametreler}`, { signal: denetleyici.signal });
      if (!yanit.ok) {
        throw new Error(`TVmaze şu an yanıt vermiyor (sunucu yanıtı: ${yanit.status}).`);
      }
      const veri = await yanit.json();
      const diziler = Array.isArray(veri) ? veri.map((sonuc) => sonuc && sonuc.show).filter(Boolean) : [];

      if (diziler.length === 0) {
        durumGoster(durumAlani, 'bilgi', 'Sonuç bulunamadı', `“${sorgu}” için dizi bulunamadı. Yazımı kontrol et ya da dizinin İngilizce adını dene.`);
        return;
      }

      durumGoster(durumAlani, null);
      bilgi.textContent = `“${sorgu}” için ${diziler.length} dizi bulundu.`;
      sonuclar.replaceChildren(...diziler.map((dizi, sira) => sonucKartiOlustur(dizi, sira)));
    } catch (hata) {
      // Kullanıcı yeni bir arama başlattıysa eski isteğin hatası gösterilmez
      if (denetleyici !== etkinIstek) {
        return;
      }
      let aciklama = hata.message;
      if (zamanAsimiOldu) {
        aciklama = `TVmaze ${ZAMAN_ASIMI_MS / 1000} saniye içinde yanıt vermedi.`;
      } else if (hata instanceof TypeError) {
        aciklama = "TVmaze'ye bağlanılamadı.";
      }
      durumGoster(durumAlani, 'hata', 'Arama tamamlanamadı', `${aciklama} İnternet bağlantını kontrol edip tekrar dene.`, () => tvmazedeAra(sorgu));
    } finally {
      clearTimeout(zamanlayici);
      if (denetleyici === etkinIstek) {
        araDugmesi.disabled = false;
        araDugmesi.textContent = 'Ara';
        etkinIstek = null;
      }
    }
  }

  /* Form doğrulama: boş ya da çok kısa aramaya izin verilmez */
  function aramayiDogrula() {
    const deger = kutu.value.trim();
    let mesaj = '';
    if (!deger) {
      mesaj = 'Aramak için bir dizi adı yaz.';
    } else if (deger.length < kutu.minLength) {
      mesaj = `Arama en az ${kutu.minLength} karakter olmalı.`;
    }
    hataYazisi.textContent = mesaj;
    kutu.classList.toggle('girdi--hatali', Boolean(mesaj));
    kutu.setAttribute('aria-invalid', String(Boolean(mesaj)));
    return mesaj ? null : deger;
  }

  function aramaYap(sorgu) {
    kutu.value = sorgu;
    const gecerli = aramayiDogrula();
    if (!gecerli) {
      kutu.focus();
      return;
    }
    sonAramayaEkle(gecerli);
    tvmazedeAra(gecerli);
  }

  document.addEventListener('DOMContentLoaded', () => {
    form.addEventListener('submit', (olay) => {
      olay.preventDefault();
      aramaYap(kutu.value);
    });

    // Hata mesajı varken kullanıcı yazmaya başlayınca mesaj güncellenir
    kutu.addEventListener('input', () => {
      if (hataYazisi.textContent) {
        aramayiDogrula();
      }
    });

    hizliAramalar.addEventListener('click', (olay) => {
      const cip = olay.target.closest('button[data-sorgu]');
      if (cip) {
        aramaYap(cip.dataset.sorgu);
      }
    });

    sonAramalar.addEventListener('click', (olay) => {
      const cip = olay.target.closest('button');
      if (!cip) {
        return;
      }
      if (cip.dataset.eylem === 'temizle') {
        Depo.sil(ANAHTARLAR.sonAramalar);
        sonAramalariCiz();
        kutu.focus();
      } else if (cip.dataset.sorgu) {
        aramaYap(cip.dataset.sorgu);
      }
    });

    sonAramalariCiz();

    // kesfet.html?q=... ile gelindiyse arama doğrudan başlar
    const adrestekiSorgu = new URLSearchParams(window.location.search).get('q');
    if (adrestekiSorgu) {
      aramaYap(adrestekiSorgu.slice(0, 80));
    }
  });
})();
