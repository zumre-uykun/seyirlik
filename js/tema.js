/*
 * tema.js
 * Sayfa çizilmeden ÖNCE çalışır (head içinde, defer olmadan yüklenir).
 * localStorage'da kayıtlı tema varsa onu, yoksa işletim sisteminin tercihini uygular.
 * Böylece koyu tema seçen kullanıcı sayfa açılırken beyaz bir parlama görmez.
 */
(function () {
  'use strict';

  var kayitliTema = null;
  try {
    kayitliTema = JSON.parse(localStorage.getItem('seyirlik.tema'));
  } catch (hata) {
    // localStorage kapalıysa (gizli pencere vb.) sistem tercihine göre devam edilir
  }

  var sistemKoyuMu = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (kayitliTema === 'koyu' || (kayitliTema === null && sistemKoyuMu)) {
    document.documentElement.classList.add('koyu-tema');
  }
})();
