/*
 * ortak.js
 * Bütün sayfalarda kullanılan kodlar:
 *   - localStorage yardımcısı (Depo) ve izleme listesi (IzlemeListesi)
 *   - güvenli öğe oluşturma yardımcısı (ogeOlustur)
 *   - yükleniyor / hata / bilgi kutusu (durumGoster) ve kısa bildirimler (bildirimGoster)
 *   - mobil menü, koyu tema düğmesi ve menüdeki "Listem" sayacı
 *
 * GÜVENLİK NOTU: Kullanıcıdan ya da dış kaynaktan gelen hiçbir metin innerHTML ile
 * sayfaya yazılmaz. Bütün metinler textContent ile eklenir; böylece metnin içinde
 * <script> gibi etiketler olsa bile tarayıcı bunları kod olarak çalıştırmaz (XSS koruması).
 */
'use strict';

/* localStorage anahtarları tek yerde tutulur */
const ANAHTARLAR = {
  tema: 'seyirlik.tema',
  liste: 'seyirlik.izlemeListesi',
  taslak: 'seyirlik.iletisimTaslagi',
  sonAramalar: 'seyirlik.sonAramalar',
  afisler: 'seyirlik.afisOnbellegi',
  gorunum: 'seyirlik.gorunum'
};

/* localStorage okuma/yazma. Tarayıcı depolamayı engellerse site hata vermeden çalışmaya devam eder. */
const Depo = {
  oku(anahtar, varsayilan) {
    try {
      const ham = localStorage.getItem(anahtar);
      return ham === null ? varsayilan : JSON.parse(ham);
    } catch (hata) {
      return varsayilan;
    }
  },
  yaz(anahtar, deger) {
    try {
      localStorage.setItem(anahtar, JSON.stringify(deger));
      return true;
    } catch (hata) {
      return false;
    }
  },
  sil(anahtar) {
    try {
      localStorage.removeItem(anahtar);
    } catch (hata) {
      /* depolama kapalı: silinecek bir şey yok */
    }
  }
};

/*
 * İzleme listesi: dizilerin kimlikleri (id) localStorage'da bir dizi (array) olarak saklanır.
 * Liste her değiştiğinde "listedegisti" olayı yayınlanır; sayfadaki bütün kartlar,
 * detay penceresi ve menüdeki sayaç bu olayı dinleyerek kendini günceller.
 */
const IzlemeListesi = {
  tumu() {
    const kayit = Depo.oku(ANAHTARLAR.liste, []);
    return Array.isArray(kayit) ? kayit.filter((id) => typeof id === 'string') : [];
  },
  icindeMi(id) {
    return this.tumu().includes(id);
  },
  /* Dizi listedeyse çıkarır, değilse ekler. Yeni durumu (true = listede) döndürür. */
  degistir(id) {
    const liste = this.tumu();
    const sira = liste.indexOf(id);
    if (sira === -1) {
      liste.push(id);
    } else {
      liste.splice(sira, 1);
    }
    Depo.yaz(ANAHTARLAR.liste, liste);
    const listede = sira === -1;
    document.dispatchEvent(new CustomEvent('listedegisti', { detail: { id, listede } }));
    return listede;
  }
};

/*
 * document.createElement ile öğe oluşturur.
 * secenekler.metin her zaman textContent ile yazılır (innerHTML kullanılmaz).
 */
function ogeOlustur(etiket, secenekler = {}, cocuklar = []) {
  const oge = document.createElement(etiket);
  if (secenekler.sinif) {
    oge.className = secenekler.sinif;
  }
  if (secenekler.metin !== undefined) {
    oge.textContent = secenekler.metin;
  }
  if (secenekler.nitelikler) {
    for (const [ad, deger] of Object.entries(secenekler.nitelikler)) {
      oge.setAttribute(ad, deger);
    }
  }
  for (const cocuk of cocuklar) {
    if (cocuk) {
      oge.append(cocuk);
    }
  }
  return oge;
}

/*
 * Bir kapsayıcıda durum kutusu gösterir.
 * tur: 'yukleniyor' | 'hata' | 'bilgi' | null (null = kutuyu kaldır)
 * tekrarDene verilirse kutuya "Tekrar dene" düğmesi eklenir.
 */
function durumGoster(kapsayici, tur, baslik = '', aciklama = '', tekrarDene = null) {
  kapsayici.replaceChildren();
  if (!tur) {
    return;
  }

  const kutu = ogeOlustur('div', { sinif: `durum durum--${tur}` });
  if (tur === 'hata') {
    kutu.setAttribute('role', 'alert');
  }
  if (tur === 'yukleniyor') {
    kutu.append(ogeOlustur('span', { sinif: 'yukleniyor-cark', nitelikler: { 'aria-hidden': 'true' } }));
  }

  const metin = ogeOlustur('div', {}, [
    ogeOlustur('p', { sinif: 'durum__baslik', metin: baslik }),
    aciklama ? ogeOlustur('p', { metin: aciklama }) : null
  ]);
  kutu.append(metin);

  if (typeof tekrarDene === 'function') {
    const dugme = ogeOlustur('button', {
      sinif: 'dugme dugme--ikincil',
      metin: 'Tekrar dene',
      nitelikler: { type: 'button' }
    });
    dugme.addEventListener('click', tekrarDene);
    kutu.append(dugme);
  }

  kapsayici.append(kutu);
}

/* Ekranın altında birkaç saniye görünen kısa bildirim. geriAl verilirse "Geri al" düğmesi eklenir. */
function bildirimGoster(mesaj, geriAl = null) {
  let alan = document.getElementById('bildirimAlani');
  if (!alan) {
    alan = ogeOlustur('div', {
      sinif: 'bildirim-alani',
      nitelikler: { id: 'bildirimAlani', 'aria-live': 'polite' }
    });
    document.body.append(alan);
  }

  const bildirim = ogeOlustur('div', { sinif: 'bildirim' }, [ogeOlustur('span', { metin: mesaj })]);
  let zamanlayici = null;

  function kapat() {
    clearTimeout(zamanlayici);
    bildirim.classList.add('bildirim--gidiyor');
    setTimeout(() => bildirim.remove(), 250);
  }

  if (typeof geriAl === 'function') {
    const dugme = ogeOlustur('button', { sinif: 'bildirim__geri', metin: 'Geri al', nitelikler: { type: 'button' } });
    dugme.addEventListener('click', () => {
      geriAl();
      kapat();
    });
    bildirim.append(dugme);
  }

  // Aynı anda en fazla 3 bildirim görünsün
  while (alan.children.length >= 3) {
    alan.firstElementChild.remove();
  }
  alan.append(bildirim);
  zamanlayici = setTimeout(kapat, 4000);
}

/* Menüdeki "Listem" sayacını günceller; değişince küçük bir zıplama animasyonu oynatır */
function listemSayaciniGuncelle(animasyonlu = false) {
  const sayac = document.getElementById('listemSayisi');
  if (!sayac) {
    return;
  }
  sayac.textContent = String(IzlemeListesi.tumu().length);
  if (animasyonlu) {
    sayac.classList.remove('listem-linki__sayi--zipla');
    void sayac.offsetWidth; // animasyonu yeniden başlatmak için
    sayac.classList.add('listem-linki__sayi--zipla');
  }
}

/* Mobil menü: düğmeye basınca classList ile "ana-menu--acik" sınıfı eklenir/çıkarılır */
function menuyuKur() {
  const dugme = document.getElementById('menuDugmesi');
  const menu = document.getElementById('anaMenu');
  if (!dugme || !menu) {
    return;
  }
  const yazi = dugme.querySelector('.menu-dugmesi__yazi');

  function menuyuAyarla(acik) {
    menu.classList.toggle('ana-menu--acik', acik);
    dugme.setAttribute('aria-expanded', String(acik));
    yazi.textContent = acik ? 'Kapat' : 'Menü';
  }

  dugme.addEventListener('click', () => {
    menuyuAyarla(!menu.classList.contains('ana-menu--acik'));
  });

  // Esc tuşu açık menüyü kapatır ve odağı düğmeye geri verir
  document.addEventListener('keydown', (olay) => {
    if (olay.key === 'Escape' && menu.classList.contains('ana-menu--acik')) {
      menuyuAyarla(false);
      dugme.focus();
    }
  });

  // Ekran masaüstü genişliğine çıkınca mobil menü durumu sıfırlanır
  const masaustu = window.matchMedia('(min-width: 768px)');
  masaustu.addEventListener('change', (olay) => {
    if (olay.matches) {
      menuyuAyarla(false);
    }
  });
}

/* Koyu tema: <html> etiketine "koyu-tema" sınıfı eklenir; seçim localStorage'a yazılır */
function temayiKur() {
  const dugme = document.getElementById('temaDugmesi');
  if (!dugme) {
    return;
  }
  const kok = document.documentElement;
  const ikon = dugme.querySelector('.tema-dugmesi__ikon');
  const yazi = dugme.querySelector('.tema-dugmesi__yazi');

  function dugmeyiGuncelle() {
    const koyuMu = kok.classList.contains('koyu-tema');
    ikon.textContent = koyuMu ? '☀' : '☾';
    yazi.textContent = koyuMu ? 'Açık tema' : 'Koyu tema';
  }

  dugme.addEventListener('click', () => {
    const koyuMu = kok.classList.toggle('koyu-tema');
    Depo.yaz(ANAHTARLAR.tema, koyuMu ? 'koyu' : 'acik');
    dugmeyiGuncelle();
  });

  dugmeyiGuncelle();
}

document.addEventListener('DOMContentLoaded', () => {
  menuyuKur();
  temayiKur();
  listemSayaciniGuncelle();
  document.addEventListener('listedegisti', () => listemSayaciniGuncelle(true));

  const yil = document.getElementById('yil');
  if (yil) {
    yil.textContent = String(new Date().getFullYear());
  }
});
