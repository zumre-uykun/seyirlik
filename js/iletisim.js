/*
 * iletisim.js
 * İletişim formu:
 *   - gönderimde preventDefault + JavaScript ile doğrulama
 *   - her hata mesajı ilgili alanın hemen altında gösterilir
 *   - yazılanlar taslak olarak localStorage'a kaydedilir, sayfa açılınca geri yüklenir
 *   - başarılı gönderimde onay kutusu gösterilir
 */
(() => {
  'use strict';

  const form = document.getElementById('iletisimFormu');
  const konu = document.getElementById('konu');
  const diziAdiAlani = document.getElementById('diziAdiAlani');
  const diziAdi = document.getElementById('diziAdi');
  const mesaj = document.getElementById('mesaj');
  const mesajSayac = document.getElementById('mesajSayac');
  const formOzet = document.getElementById('formOzet');
  const gonderDugmesi = document.getElementById('gonderDugmesi');
  const taslakSilDugmesi = document.getElementById('taslakSilDugmesi');
  const taslakDurumu = document.getElementById('taslakDurumu');
  const basariKutusu = document.getElementById('basariKutusu');
  const basariMetni = document.getElementById('basariMetni');
  const yeniMesajDugmesi = document.getElementById('yeniMesajDugmesi');

  const TASLAK_ALANLARI = ['adSoyad', 'eposta', 'konu', 'diziAdi', 'mesaj'];
  const ALAN_ADLARI = {
    adSoyad: 'Ad soyad',
    eposta: 'E-posta',
    konu: 'Konu',
    diziAdi: 'Dizi ya da film adı',
    mesaj: 'Mesaj'
  };
  const KONU_METINLERI = { oneri: 'Dizi ya da film önerisi', hata: 'Hata bildirimi', diger: 'Diğer' };
  const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const AD_DESENI = /^[\p{L}\s.'-]+$/u;

  let taslakZamanlayici = null;

  /*
   * Bir alanı doğrular ve hata metnini döndürür ('' = hata yok).
   * Kurallar HTML'deki niteliklerden okunur (required, minlength, maxlength, type="email").
   */
  function alanHatasiBul(alan) {
    const deger = alan.type === 'checkbox' ? '' : alan.value.trim();
    const ad = ALAN_ADLARI[alan.name] || 'Bu alan';

    if (alan.type === 'checkbox') {
      return alan.required && !alan.checked ? 'Devam etmek için bu kutuyu işaretlemelisin.' : '';
    }
    if (alan.required && deger === '') {
      return alan.tagName === 'SELECT' ? 'Lütfen listeden bir konu seç.' : `${ad} alanı boş bırakılamaz.`;
    }
    if (deger === '') {
      return '';
    }
    if (alan.minLength > 0 && deger.length < alan.minLength) {
      return `${ad} en az ${alan.minLength} karakter olmalı (şu an ${deger.length}).`;
    }
    if (alan.maxLength > 0 && deger.length > alan.maxLength) {
      return `${ad} en fazla ${alan.maxLength} karakter olabilir.`;
    }
    if (alan.type === 'email' && (alan.validity.typeMismatch || !EPOSTA_DESENI.test(deger))) {
      return 'Geçerli bir e-posta adresi yaz, ör. ad@ornek.com';
    }
    if (alan.name === 'adSoyad') {
      if (!AD_DESENI.test(deger)) {
        return 'Ad soyad yalnızca harf ve boşluk içermeli.';
      }
      if (deger.split(/\s+/).length < 2) {
        return 'Adını ve soyadını birlikte yaz.';
      }
    }
    return '';
  }

  /* Hata metnini alanın altındaki <p class="alan-hatasi"> içine yazar */
  function alaniGoster(alan, hataMetni) {
    const hataKutusu = document.getElementById(`${alan.id}Hata`);
    if (hataKutusu) {
      hataKutusu.textContent = hataMetni;
    }
    alan.setAttribute('aria-invalid', String(Boolean(hataMetni)));
    if (alan.type !== 'checkbox') {
      alan.classList.toggle('girdi--hatali', Boolean(hataMetni));
      alan.classList.toggle('girdi--gecerli', !hataMetni && alan.value.trim() !== '');
    }
  }

  function alaniDogrula(alan) {
    const hataMetni = alanHatasiBul(alan);
    alaniGoster(alan, hataMetni);
    return hataMetni === '';
  }

  /* Gizli alanlar (ör. konu öneri değilken dizi adı) doğrulamaya katılmaz */
  function dogrulanacakAlanlar() {
    return [...form.elements].filter((alan) =>
      alan.name && alan.type !== 'submit' && alan.type !== 'button' && !alan.closest('.alan--gizli'));
  }

  function hatalariTemizle() {
    for (const alan of form.elements) {
      if (alan.name) {
        alaniGoster(alan, '');
        alan.classList.remove('girdi--gecerli');
      }
    }
    formOzet.textContent = '';
  }

  /* "Dizi ya da film önerisi" seçilince ad alanı görünür ve zorunlu olur */
  function konuyaGoreAlanlariAyarla() {
    const oneriMi = konu.value === 'oneri';
    diziAdiAlani.classList.toggle('alan--gizli', !oneriMi);
    diziAdi.required = oneriMi;
    if (!oneriMi) {
      alaniGoster(diziAdi, '');
    }
  }

  function sayaciGuncelle() {
    const uzunluk = mesaj.value.length;
    mesajSayac.textContent = `${uzunluk} / ${mesaj.maxLength} karakter (en az ${mesaj.minLength})`;
    mesajSayac.classList.toggle('alan-ipucu--sinirda', uzunluk > mesaj.maxLength - 50);
  }

  /* ---------- Taslak (localStorage) ---------- */
  function taslagiKaydet() {
    const taslak = {};
    for (const ad of TASLAK_ALANLARI) {
      taslak[ad] = form.elements[ad].value;
    }
    const bosMu = Object.values(taslak).every((deger) => deger.trim() === '');
    if (bosMu) {
      Depo.sil(ANAHTARLAR.taslak);
      taslakDurumu.textContent = '';
      return;
    }
    if (Depo.yaz(ANAHTARLAR.taslak, taslak)) {
      const saat = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      taslakDurumu.textContent = `Taslak kaydedildi (${saat})`;
    }
  }

  function taslagiGeriYukle() {
    const taslak = Depo.oku(ANAHTARLAR.taslak, null);
    if (!taslak || typeof taslak !== 'object') {
      return;
    }
    let yuklendi = false;
    for (const ad of TASLAK_ALANLARI) {
      if (typeof taslak[ad] === 'string' && taslak[ad] !== '') {
        form.elements[ad].value = taslak[ad];
        yuklendi = true;
      }
    }
    if (yuklendi) {
      taslakDurumu.textContent = 'Yarım kalan mesajın geri yüklendi.';
    }
  }

  /* ---------- Gönderim ---------- */
  function bekle(ms) {
    return new Promise((coz) => setTimeout(coz, ms));
  }

  async function formuGonder(olay) {
    // Sayfanın yenilenmesini (varsayılan gönderimi) engelle
    olay.preventDefault();

    const alanlar = dogrulanacakAlanlar();
    const hataliAlanlar = alanlar.filter((alan) => !alaniDogrula(alan));

    if (hataliAlanlar.length > 0) {
      formOzet.textContent = hataliAlanlar.length === 1
        ? 'Gönderilemedi: 1 alanı düzeltmen gerekiyor.'
        : `Gönderilemedi: ${hataliAlanlar.length} alanı düzeltmen gerekiyor.`;
      hataliAlanlar[0].focus();
      return;
    }

    formOzet.textContent = '';
    gonderDugmesi.disabled = true;
    gonderDugmesi.textContent = 'Gönderiliyor…';

    // Gerçek bir sunucu olmadığı için gönderim kısa bir bekleme ile taklit edilir
    await bekle(700);

    const ad = form.elements.adSoyad.value.trim().split(/\s+/)[0];
    const eposta = form.elements.eposta.value.trim();
    const konuMetni = KONU_METINLERI[konu.value] || 'Mesaj';
    const oneriMetni = konu.value === 'oneri' ? ` “${diziAdi.value.trim()}” önerin listeye eklenmek üzere not edildi.` : '';

    // Kullanıcının yazdıkları textContent ile eklenir (XSS'e karşı güvenli)
    basariMetni.textContent = `Teşekkürler ${ad}! “${konuMetni}” konulu mesajın alındı.${oneriMetni} Yanıtımızı ${eposta} adresine göndereceğiz.`;

    form.reset();
    hatalariTemizle();
    konuyaGoreAlanlariAyarla();
    sayaciGuncelle();
    Depo.sil(ANAHTARLAR.taslak);
    taslakDurumu.textContent = '';
    gonderDugmesi.disabled = false;
    gonderDugmesi.textContent = 'Gönder';

    form.hidden = true;
    basariKutusu.hidden = false;
    basariKutusu.focus();
  }

  document.addEventListener('DOMContentLoaded', () => {
    // JS çalışıyorsa tarayıcının kendi baloncukları yerine bizim mesajlarımız gösterilir.
    // JS kapalıysa HTML nitelikleri (required, type="email", minlength) yine doğrulama yapar.
    form.noValidate = true;

    taslagiGeriYukle();
    konuyaGoreAlanlariAyarla();
    sayaciGuncelle();

    form.addEventListener('submit', formuGonder);

    // "input": yazarken sayaç, taslak ve (daha önce hata gösterildiyse) canlı doğrulama
    form.addEventListener('input', (olay) => {
      const alan = olay.target;
      if (alan === mesaj) {
        sayaciGuncelle();
      }
      if (alan.getAttribute('aria-invalid') === 'true') {
        alaniDogrula(alan);
      }
      clearTimeout(taslakZamanlayici);
      taslakZamanlayici = setTimeout(taslagiKaydet, 400);
    });

    // "change": konu değişince dizi adı alanı açılır/kapanır
    konu.addEventListener('change', () => {
      konuyaGoreAlanlariAyarla();
      alaniDogrula(konu);
      taslagiKaydet();
    });

    // "focusout": kullanıcı alandan çıkınca o alan doğrulanır
    form.addEventListener('focusout', (olay) => {
      const alan = olay.target;
      if (alan.name && alan.type !== 'checkbox' && alan.value.trim() !== '') {
        alaniDogrula(alan);
      }
    });

    form.elements.onay.addEventListener('change', (olay) => {
      alaniDogrula(olay.target);
    });

    taslakSilDugmesi.addEventListener('click', () => {
      form.reset();
      hatalariTemizle();
      konuyaGoreAlanlariAyarla();
      sayaciGuncelle();
      Depo.sil(ANAHTARLAR.taslak);
      taslakDurumu.textContent = 'Form temizlendi.';
      form.elements.adSoyad.focus();
    });

    yeniMesajDugmesi.addEventListener('click', () => {
      basariKutusu.hidden = true;
      form.hidden = false;
      form.elements.adSoyad.focus();
    });
  });
})();
