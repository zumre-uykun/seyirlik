/*
 * anasayfa.js
 * Ana sayfa:
 *   - Vitrin: öne çıkan dizileri 7 saniyede bir değiştiren döngü (önceki/sonraki, noktalar, durdur)
 *   - Dizi seçici: yapım, tür ve en düşük IMDb puanına göre rastgele dizi önerir
 *   - Yabancı ve yerli dizi şeritleri (yatay kaydırma, ok düğmeleri)
 *   - Sayaçlar ve tür kartları
 */
(() => {
  'use strict';

  const VITRIN_SURESI_MS = 7000;
  const TUR_RENKLERI = {
    suc: ['#1d1f27', '#7a1d2a'],
    dram: ['#1b2340', '#4b3f8f'],
    komedi: ['#5c2a0c', '#d9822b'],
    fantastik: ['#0f2a2a', '#2d7a6e'],
    animasyon: ['#2a1036', '#b0306f']
  };
  const hareketAzaltilsin = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const durumAlani = document.getElementById('anaDurum');
  const vitrin = document.getElementById('vitrin');
  const vitrinArka = document.getElementById('vitrinArka');
  const vitrinMetin = document.getElementById('vitrinMetin');
  const vitrinAfis = document.getElementById('vitrinAfis');
  const vitrinNoktalar = document.getElementById('vitrinNoktalar');
  const vitrinDurdur = document.getElementById('vitrinDurdur');
  const vitrinIlerleme = document.getElementById('vitrinIlerleme');
  const seciciFormu = document.getElementById('seciciFormu');
  const seciciTur = document.getElementById('seciciTur');
  const seciciPuan = document.getElementById('seciciPuan');
  const seciciPuanDegeri = document.getElementById('seciciPuanDegeri');
  const seciciDugmesi = document.getElementById('seciciDugmesi');
  const seciciSonuc = document.getElementById('seciciSonuc');
  const yabanciSerit = document.getElementById('yabanciSerit');
  const yerliSerit = document.getElementById('yerliSerit');

  let tumDiziler = [];
  let vitrinDizileri = [];
  let vitrinSira = 0;
  let vitrinZamanlayici = null;
  let kullaniciDurdurdu = hareketAzaltilsin; // hareket azaltma açıksa döngü kendiliğinden başlamaz
  let uzerinde = false;
  let sonSecilen = null;

  const puanaGore = (a, b) => b.imdb - a.imdb || a.ad.localeCompare(b.ad, 'tr');
  const kokeneGore = (koken) => tumDiziler.filter((dizi) => dizi.koken === koken).sort(puanaGore);

  /* ---------- Vitrin ---------- */

  /* Yabancı ve yerli zirveden üçer dizi, sırayla: yabancı, yerli, yabancı... */
  function vitrinDizileriniSec() {
    const yabanci = kokeneGore('yabanci').slice(0, 3);
    const yerli = kokeneGore('yerli').slice(0, 3);
    return yabanci.flatMap((dizi, i) => [dizi, yerli[i]]).filter(Boolean);
  }

  /* CSS değişkenindeki göreli adres css/ klasörüne göre çözülmesin diye tam adrese çevrilir */
  function arkaPlaniAyarla(adres) {
    const tamAdres = new URL(adres, window.location.href).href;
    vitrinArka.style.setProperty('--vitrin-resim', `url("${tamAdres}")`);
  }

  function vitrinIceriginiYaz(dizi) {
    const listeDugmesi = ogeOlustur('button', {
      sinif: 'dugme dugme--ikincil dugme--liste',
      nitelikler: { type: 'button', 'data-eylem': 'vitrin-liste' }
    });
    vitrinListeDugmesiniYaz(listeDugmesi, dizi);

    vitrinMetin.replaceChildren(
      ogeOlustur('p', { sinif: 'vitrin__ust' }, [
        ogeOlustur('span', { sinif: `koken-rozeti koken-rozeti--${dizi.koken}`, metin: dizi.kokenAdi }),
        document.createTextNode(` ${dizi.turAdi}`)
      ]),
      ogeOlustur('h2', { sinif: 'vitrin__baslik', metin: dizi.ad }),
      ogeOlustur('p', { sinif: 'vitrin__bilgi' }, [
        ogeOlustur('span', { sinif: 'imdb-rozeti', metin: `IMDb ${dizi.imdb.toFixed(1)}` }),
        ogeOlustur('span', { metin: yayinYillari(dizi) }),
        ogeOlustur('span', { metin: dizi.ulke })
      ]),
      ogeOlustur('p', { sinif: 'vitrin__ozet', metin: dizi.ozet }),
      ogeOlustur('div', { sinif: 'vitrin__eylemler' }, [
        ogeOlustur('button', {
          sinif: 'dugme dugme--birincil',
          metin: 'Ayrıntılar',
          nitelikler: { type: 'button', 'data-eylem': 'vitrin-detay' }
        }),
        listeDugmesi
      ])
    );

    const afis = afisResmiOlustur(dizi, 'vitrin__afis-resim', 'buyuk');
    afis.loading = 'eager';
    vitrinAfis.replaceChildren(afis);
    arkaPlaniAyarla(yedekAfisAdresi(dizi));
    afisBilgisiniAl(dizi).then((bilgi) => {
      if (bilgi && vitrinDizileri[vitrinSira] === dizi) {
        arkaPlaniAyarla(bilgi.orta);
      }
    });

    [...vitrinNoktalar.children].forEach((nokta, i) => {
      nokta.setAttribute('aria-current', String(i === vitrinSira));
    });
  }

  function vitrinListeDugmesiniYaz(dugme, dizi) {
    const listede = IzlemeListesi.icindeMi(dizi.id);
    dugme.setAttribute('aria-pressed', String(listede));
    dugme.textContent = listede ? '♥ Listemde' : '♡ Listeme ekle';
  }

  function vitrineGit(sira) {
    vitrinSira = (sira + vitrinDizileri.length) % vitrinDizileri.length;
    const dizi = vitrinDizileri[vitrinSira];
    if (hareketAzaltilsin) {
      vitrinIceriginiYaz(dizi);
    } else {
      // Kısa bir solma geçişi: önce "geciyor" sınıfı, içerik değişince sınıf kaldırılır
      vitrin.classList.add('vitrin--geciyor');
      setTimeout(() => {
        vitrinIceriginiYaz(dizi);
        vitrin.classList.remove('vitrin--geciyor');
      }, 220);
    }
    zamanlayiciyiKur();
  }

  function zamanlayiciyiKur() {
    clearTimeout(vitrinZamanlayici);
    vitrinIlerleme.classList.remove('vitrin__ilerleme--calisiyor');
    const duraklat = kullaniciDurdurdu || uzerinde || document.hidden;
    vitrin.classList.toggle('vitrin--durdu', duraklat);
    if (duraklat || vitrinDizileri.length < 2) {
      return;
    }
    void vitrinIlerleme.offsetWidth; // ilerleme çubuğu animasyonunu baştan başlat
    vitrinIlerleme.style.setProperty('--vitrin-sure', `${VITRIN_SURESI_MS}ms`);
    vitrinIlerleme.classList.add('vitrin__ilerleme--calisiyor');
    vitrinZamanlayici = setTimeout(() => vitrineGit(vitrinSira + 1), VITRIN_SURESI_MS);
  }

  function durdurDugmesiniYaz() {
    vitrinDurdur.setAttribute('aria-pressed', String(kullaniciDurdurdu));
    vitrinDurdur.textContent = kullaniciDurdurdu ? '▶ Oynat' : '❚❚ Durdur';
  }

  function vitriniKur() {
    vitrinDizileri = vitrinDizileriniSec();
    vitrinNoktalar.replaceChildren(...vitrinDizileri.map((dizi, i) => {
      const nokta = ogeOlustur('button', {
        sinif: 'vitrin__nokta',
        nitelikler: { type: 'button', 'aria-label': `${i + 1}. öne çıkan dizi: ${dizi.ad}` }
      });
      nokta.addEventListener('click', () => vitrineGit(i));
      return nokta;
    }));
    durdurDugmesiniYaz();
    vitrinIceriginiYaz(vitrinDizileri[0]);
    zamanlayiciyiKur();
  }

  function vitrinOlaylariniBagla() {
    document.getElementById('vitrinOnceki').addEventListener('click', () => vitrineGit(vitrinSira - 1));
    document.getElementById('vitrinSonraki').addEventListener('click', () => vitrineGit(vitrinSira + 1));
    vitrinDurdur.addEventListener('click', () => {
      kullaniciDurdurdu = !kullaniciDurdurdu;
      durdurDugmesiniYaz();
      zamanlayiciyiKur();
    });

    // Fare vitrinin üzerindeyken ya da klavye odağı içindeyken döngü bekler
    vitrin.addEventListener('mouseenter', () => {
      uzerinde = true;
      zamanlayiciyiKur();
    });
    vitrin.addEventListener('mouseleave', () => {
      uzerinde = false;
      zamanlayiciyiKur();
    });
    vitrin.addEventListener('focusin', () => {
      uzerinde = true;
      zamanlayiciyiKur();
    });
    vitrin.addEventListener('focusout', (olay) => {
      if (!vitrin.contains(olay.relatedTarget)) {
        uzerinde = false;
        zamanlayiciyiKur();
      }
    });
    // Sekme arka plandayken döngü durur
    document.addEventListener('visibilitychange', zamanlayiciyiKur);

    vitrinMetin.addEventListener('click', (olay) => {
      const dugme = olay.target.closest('button[data-eylem]');
      if (!dugme) {
        return;
      }
      const dizi = vitrinDizileri[vitrinSira];
      if (dugme.dataset.eylem === 'vitrin-detay') {
        DetayPenceresi.ac(vitrinDizileri, vitrinSira);
      } else if (dugme.dataset.eylem === 'vitrin-liste') {
        listeyeEkleCikar(dizi);
      }
    });

    document.addEventListener('listedegisti', () => {
      const dugme = vitrinMetin.querySelector('[data-eylem="vitrin-liste"]');
      if (dugme && vitrinDizileri.length) {
        vitrinListeDugmesiniYaz(dugme, vitrinDizileri[vitrinSira]);
      }
    });
  }

  /* ---------- Dizi seçici ---------- */

  function seciciSonucunuGoster(dizi, adaylar) {
    const sonucIc = ogeOlustur('div', { sinif: 'secici__sonuc-ic' }, [
      afisResmiOlustur(dizi, 'secici__afis'),
      ogeOlustur('div', {}, [
        ogeOlustur('p', { sinif: 'ust-etiket', metin: `${dizi.kokenAdi} · ${dizi.turAdi}` }),
        ogeOlustur('h3', { metin: dizi.ad }),
        ogeOlustur('p', {}, [
          ogeOlustur('span', { sinif: 'imdb-rozeti', metin: `IMDb ${dizi.imdb.toFixed(1)}` }),
          document.createTextNode(`  ${yayinYillari(dizi)} · ${dizi.ulke}`)
        ]),
        ogeOlustur('p', { metin: dizi.ozet }),
        ogeOlustur('div', { sinif: 'secici__sonuc-eylemler' }, [
          ogeOlustur('button', { sinif: 'dugme dugme--birincil', metin: 'Ayrıntılar', nitelikler: { type: 'button', 'data-eylem': 'secici-detay' } }),
          ogeOlustur('button', { sinif: 'dugme dugme--sade', metin: '↻ Başka bir tane', nitelikler: { type: 'button', 'data-eylem': 'secici-tekrar' } })
        ])
      ])
    ]);
    sonucIc.dataset.id = dizi.id;
    seciciSonuc.replaceChildren(sonucIc);
    seciciSonuc.dataset.adaylar = adaylar.map((aday) => aday.id).join(',');
  }

  function diziSec() {
    const koken = seciciFormu.elements.seciciKoken.value;
    const tur = seciciTur.value;
    const enAz = Number(seciciPuan.value);
    const adaylar = tumDiziler.filter((dizi) =>
      (koken === 'hepsi' || dizi.koken === koken) &&
      (tur === 'hepsi' || dizi.tur === tur) &&
      dizi.imdb >= enAz - 0.001);

    if (adaylar.length === 0) {
      durumGoster(seciciSonuc, 'bilgi', 'Bu seçimlere uyan dizi yok.', 'Türü "Fark etmez" yap ya da en düşük IMDb puanını azalt.');
      return;
    }

    // Aynı dizi art arda çıkmasın (başka seçenek varsa)
    const havuz = adaylar.length > 1 ? adaylar.filter((dizi) => dizi.id !== sonSecilen) : adaylar;
    const secilen = havuz[Math.floor(Math.random() * havuz.length)];
    sonSecilen = secilen.id;

    if (hareketAzaltilsin) {
      seciciSonucunuGoster(secilen, adaylar);
      return;
    }

    // Kısa bir "çark" animasyonu: dizi adları hızla değişir, sonra seçilen gösterilir
    seciciDugmesi.disabled = true;
    const karistir = ogeOlustur('p', { sinif: 'secici__karistir', nitelikler: { 'aria-hidden': 'true' } });
    seciciSonuc.replaceChildren(karistir);
    let adim = 0;
    const aralik = setInterval(() => {
      karistir.textContent = adaylar[adim % adaylar.length].ad;
      adim += 1;
    }, 70);
    setTimeout(() => {
      clearInterval(aralik);
      seciciSonucunuGoster(secilen, adaylar);
      seciciDugmesi.disabled = false;
    }, 1100);
  }

  function seciciyiKur(veri) {
    for (const [kod, ad] of Object.entries(veri.turler)) {
      seciciTur.append(ogeOlustur('option', { metin: ad, nitelikler: { value: kod } }));
    }

    // "input": kaydırıcı hareket ettikçe değeri gösterilir
    seciciPuan.addEventListener('input', () => {
      seciciPuanDegeri.textContent = Number(seciciPuan.value).toFixed(1);
    });

    seciciFormu.addEventListener('submit', (olay) => {
      olay.preventDefault();
      diziSec();
    });

    seciciSonuc.addEventListener('click', (olay) => {
      const dugme = olay.target.closest('button[data-eylem]');
      if (!dugme) {
        return;
      }
      if (dugme.dataset.eylem === 'secici-tekrar') {
        diziSec();
      } else if (dugme.dataset.eylem === 'secici-detay') {
        const adaylar = seciciSonuc.dataset.adaylar.split(',').map((id) => tumDiziler.find((dizi) => dizi.id === id));
        const id = dugme.closest('.secici__sonuc-ic').dataset.id;
        DetayPenceresi.ac(adaylar, adaylar.findIndex((dizi) => dizi.id === id));
      }
    });
  }

  /* ---------- Şeritler ---------- */

  function seridiDoldur(serit, diziler) {
    serit.replaceChildren(...diziler.map((dizi, sira) => afisKartiOlustur(dizi, sira)));
    kartTiklamalariniDinle(serit, () => diziler);
  }

  /* Şeridin başında ya da sonundaysa ilgili ok düğmesi pasif olur */
  function okDugmeleriniGuncelle(serit) {
    const enFazla = serit.scrollWidth - serit.clientWidth - 2;
    document.querySelectorAll(`[data-serit="${serit.id}"]`).forEach((dugme) => {
      dugme.disabled = dugme.dataset.yon === '-1' ? serit.scrollLeft <= 2 : serit.scrollLeft >= enFazla;
    });
  }

  function seritleriKur() {
    seridiDoldur(yabanciSerit, kokeneGore('yabanci'));
    seridiDoldur(yerliSerit, kokeneGore('yerli'));

    document.querySelectorAll('[data-serit]').forEach((dugme) => {
      dugme.addEventListener('click', () => {
        const serit = document.getElementById(dugme.dataset.serit);
        serit.scrollBy({ left: Number(dugme.dataset.yon) * serit.clientWidth * 0.85, behavior: 'smooth' });
      });
    });
    [yabanciSerit, yerliSerit].forEach((serit) => {
      serit.addEventListener('scroll', () => okDugmeleriniGuncelle(serit), { passive: true });
      okDugmeleriniGuncelle(serit);
    });
    window.addEventListener('resize', () => {
      okDugmeleriniGuncelle(yabanciSerit);
      okDugmeleriniGuncelle(yerliSerit);
    });
  }

  /* ---------- Sayaçlar ve türler ---------- */

  function listeSayaciniGuncelle() {
    const idler = new Set(tumDiziler.map((dizi) => dizi.id));
    document.getElementById('sayacListe').textContent = String(IzlemeListesi.tumu().filter((id) => idler.has(id)).length);
  }

  function sayaclariDoldur() {
    const toplamPuan = tumDiziler.reduce((toplam, dizi) => toplam + dizi.imdb, 0);
    document.getElementById('sayacYerli').textContent = String(kokeneGore('yerli').length);
    document.getElementById('sayacYabanci').textContent = String(kokeneGore('yabanci').length);
    document.getElementById('sayacPuan').textContent = (toplamPuan / tumDiziler.length).toFixed(1);
    listeSayaciniGuncelle();
  }

  function turleriGoster(veri) {
    const ogeler = Object.entries(veri.turler).map(([kod, ad]) => {
      const sayi = veri.diziler.filter((dizi) => dizi.tur === kod).length;
      const link = ogeOlustur('a', {
        sinif: 'tur-karti',
        nitelikler: { href: `diziler.html?tur=${encodeURIComponent(kod)}` }
      }, [
        ogeOlustur('span', { sinif: 'tur-karti__ad', metin: ad }),
        ogeOlustur('span', { sinif: 'tur-karti__sayi', metin: `${sayi} dizi` })
      ]);
      const renkler = TUR_RENKLERI[kod] || TUR_RENKLERI.suc;
      link.style.setProperty('--tur-renk-1', renkler[0]);
      link.style.setProperty('--tur-renk-2', renkler[1]);
      return ogeOlustur('li', {}, [link]);
    });
    document.getElementById('turListesi').replaceChildren(...ogeler);
  }

  /* ---------- Başlat ---------- */

  async function anaSayfayiYukle() {
    durumGoster(durumAlani, 'yukleniyor', 'Diziler yükleniyor…');
    try {
      const veri = await diziVerisiniGetir();
      tumDiziler = veri.diziler;

      if (veri.yedektenYuklendi) {
        yedekVeriUyarisiGoster(durumAlani);
      } else {
        durumGoster(durumAlani, null);
      }

      vitriniKur();
      seritleriKur();
      sayaclariDoldur();
      turleriGoster(veri);
      seciciyiKur(veri);
      document.getElementById('imdbNotu').textContent = typeof veri.imdbNotu === 'string' ? veri.imdbNotu : '';
    } catch (hata) {
      durumGoster(durumAlani, 'hata', 'Diziler yüklenemedi.', hata.message, anaSayfayiYukle);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    vitrinOlaylariniBagla();
    document.addEventListener('listedegisti', listeSayaciniGuncelle);
    anaSayfayiYukle();
  });
})();
