'use strict';
const $ = (id) => document.getElementById(id), A = window.KidefAndroid;
const mb = (b) => (b >= 1e9 ? (b / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.max(1, Math.round(b / 1e6)) + ' MB');
const sure = (sn) => (sn < 60 ? 'bir dakikadan az' : sn < 3600 ? Math.round(sn / 60) + ' dakika' : Math.floor(sn / 3600) + ' saat ' + Math.round((sn % 3600) / 60) + ' dakika');
function el(ad, oz, ...ic) {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz || {})) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
  e.append(...ic.filter((x) => x != null));
  return e;
}
const SIMGE = {
  k: ['#e3f4fd', '<path fill="#1f6fb2" d="M4 10c8-3 15-2 20 2v26c-5-4-12-5-20-2z"/><path fill="#3a94dd" d="M44 10c-8-3-15-2-20 2v26c5-4 12-5 20-2z"/><path stroke="#fff" stroke-width="2" stroke-linecap="round" d="M9 17c4-1 7-1 10 1M9 24c4-1 7-1 10 1M39 17c-4-1-7-1-10 1M39 24c-4-1-7-1-10 1"/>'],
  m: ['#fdeaf6', '<rect x="4" y="9" width="40" height="30" rx="6" fill="#8e44ad"/><path fill="#fff" d="m20 17 12 7-12 7z"/>'],
  e: ['#fff6dc', '<rect x="8" y="5" width="32" height="38" rx="5" fill="#f39c12"/><path stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m14 16 3 3 5-6M14 31l3 3 5-6M28 17h7M28 32h7"/>'],
  b: ['#eaf6e6', '<path fill="#16a085" d="M10 4h19l10 10v30H10z"/><path fill="#a6e0d3" d="M29 4l10 10H29z"/><path stroke="#fff" stroke-width="3" stroke-linecap="round" d="M17 22h15M17 29h15M17 36h9"/>'],
  kidef: ['#fff3d6', '<rect x="9" y="4" width="30" height="40" rx="5" fill="#c97f10"/><rect x="14" y="4" width="25" height="35" rx="4" fill="#f0a820"/><path fill="#fff" d="M20 11h13v8H20z"/><path fill="#e53935" d="M29 37h5v9l-2.5-2-2.5 2z"/>'],
  sunum: ['#fdeee2', '<rect x="5" y="7" width="38" height="25" rx="4" fill="#e67e22"/><path fill="#fff" d="M12 24h5v4h-5zM20 19h5v9h-5zM28 14h5v14h-5z"/><path stroke="#7a4a1c" stroke-width="3" stroke-linecap="round" d="M24 32v5M15 43l9-6 9 6"/>'],
  metin: ['#f0ebff', '<rect x="6" y="6" width="36" height="28" rx="5" fill="#7c3aed"/><path fill="#7c3aed" d="M14 32v11l11-10z"/><path stroke="#fff" stroke-width="3" stroke-linecap="round" d="M13 15h22M19 21h16M24 27h11"/>'],
  dosya: ['#e4f6f3', '<path fill="#0f7f69" d="M4 12c0-2 1-4 4-4h10l5 5h17c2 0 4 2 4 4v20c0 2-2 4-4 4H8c-2 0-4-2-4-4z"/><path fill="#5cc9b3" d="M4 20h40v17c0 2-2 4-4 4H8c-2 0-4-2-4-4z"/>']
};
const INDIR = '<path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M12 3.500v11.500M7 10.500l5 5 5-5M4.5 20.500h15"/>';
function cizim(kutu, ic, sinif, renk) {
  const s = el('span', { class: sinif, 'aria-hidden': 'true' });
  if (renk) s.style.background = renk;
  s.innerHTML = `<svg viewBox="${kutu}" fill="none">${ic}</svg>`;
  return s;
}
/* Bölümler bir kez kurulur, sonra yalnız yazıları değişir: düğmeye basarken altından kaymasın.
   Görünüş sitedeki kategoriler gibi: solda küçük simge, sağda indirme tuşu (Geylani, 25.12.2026). Bilgisayar uygulamasıyla eş. */
const SATIR = new Map(), GRUP = new Map();
let onay = '', son = null;
const eksikleri = (L) => L.filter((p) => !p.hazir && !p.istendi && p.izin);
const topla = (L) => L.reduce((a, p) => a + (p.hazir ? p.boyut : p.mb * 1e6), 0);
const indir = (L) => A.yolla({ t: 'indir', ids: L.map((p) => p.id) });

function tus() {
  const t = { kok: el('button', { type: 'button', class: 'tus' }), yazi: el('span', {}), is: null };
  t.kok.append(cizim('0 0 24 24', INDIR, 'ok'), t.yazi);
  t.kok.addEventListener('click', (e) => { e.preventDefault(); if (t.is) t.is(); });      // başlığın içindeyken bölüm açılıp kapanmasın
  return t;
}
/* indirme tuşu yeşil ve oklu; öbürleri (Durdur, Vazgeç, Sil) sade */
function tusYaz(t, yazi, is, ad, indirme) {
  t.kok.hidden = !yazi; t.yazi.textContent = yazi || ''; t.is = is;
  t.kok.classList.toggle('sade', !indirme); t.kok.firstChild.hidden = !indirme;
  t.kok.setAttribute('aria-label', `${ad}: ${indirme ? 'indir, ' : ''}${yazi || ''}`);
}
function satir(p) {
  let s = SATIR.get(p.id);
  if (!s) {
    const c = SIMGE[p.id] || SIMGE[p.id[0]];
    s = { not: el('small', {}), tus: tus(), cubuk: el('progress', { max: '1' }) };
    s.kok = el('div', { class: p.no ? 'satir' : 'satir kategori', 'data-paket': p.id }, cizim('0 0 48 48', c[1], 'simge', c[0]), el('div', { class: 'yazi' }, el('div', { class: 'ad' }, p.ad), s.not), s.tus.kok, s.cubuk);
    SATIR.set(p.id, s); (p.no ? grup(p.no).kok : $('genel')).append(s.kok);
  }
  return s;
}
function grup(no) {
  let g = GRUP.get(no);
  if (!g) {
    g = { not: el('small', {}), tus: tus() };
    g.kok = el('details', { class: 'grup', 'data-grup': no }, el('summary', {}, el('span', { class: 'no n' + no }, String(no)), el('div', { class: 'yazi' }, el('div', { class: 'ad' }, `${no}. sınıf`), g.not), g.tus.kok));
    GRUP.set(no, g); $('siniflar').append(g.kok);
  }
  return g;
}
function ilerleme(d) {
  return d.toplam ? `%${Math.floor(100 * d.inen / d.toplam)}, ${mb(d.inen)} / ${mb(d.toplam)}` + (d.hiz ? `, saniyede ${(d.hiz / 1e6).toFixed(1).replace('.', ',')} MB, kalan ${sure((d.toplam - d.inen) / d.hiz)}` : '') : 'Hazırlanıyor';
}
function cubukYaz(c, d, simdi) { c.hidden = !simdi; if (simdi && d.toplam) c.value = d.inen / d.toplam; else c.removeAttribute('value'); }
function ciz(d) {
  const site = d.paketler[0], P = d.paketler.slice(1);
  $('hata').hidden = !d.hata; $('hata').textContent = d.hata;
  /* sitenin kendisi menüde yoktur; yalnız ilk inişi görünür */
  $('site').hidden = site.hazir; $('siteNot').textContent = d.suren === 'site' ? ilerleme(d) : 'İnternet gelince kendiliğinden iner';
  cubukYaz($('siteCubuk'), d, d.suren === 'site');
  for (const p of P) {
    const s = satir(p), simdi = d.suren === p.id, ad = (p.no ? p.no + '. sınıf ' : '') + p.ad;
    let not, yazi, is, indirme = false;
    if (simdi) { not = ilerleme(d); if (!p.hazir) yazi = 'Durdur'; is = () => A.yolla({ t: 'durdur' }); }
    else if (p.istendi) { not = 'Sırada'; if (!p.hazir) yazi = 'Vazgeç'; is = () => A.yolla({ t: 'vazgec', id: p.id }); }
    else if (p.hazir && p.yeni) { not = 'Yenisi var'; yazi = mb(p.yeni); indirme = true; is = () => indir([p]); }
    else if (p.hazir) {
      not = `Yüklü, ${mb(p.boyut)}`;
      if (onay === p.id) { not = 'Cihazdan silinsin mi?'; yazi = 'Evet, sil'; is = () => { onay = ''; A.yolla({ t: 'sil', ids: [p.id] }); }; }
      else { yazi = 'Sil'; is = () => { onay = p.id; ciz(son); setTimeout(() => { if (onay === p.id) { onay = ''; ciz(son); } }, 5000); }; }
    } else if (p.izin) { not = 'İndirilmedi'; yazi = mb(p.mb * 1e6); indirme = true; is = () => indir([p]); }
    else not = d.girisli ? 'Bu dönem destek veren öğretmenlere açık' : 'İndirmek için önce giriş yap';
    s.not.textContent = not; cubukYaz(s.cubuk, d, simdi); tusYaz(s.tus, yazi, is, ad, indirme);
  }
  for (const [no, g] of GRUP) {
    const L = P.filter((p) => p.no === no), n = L.filter((p) => p.hazir).length, E = eksikleri(L);
    g.not.textContent = L.some((p) => p.istendi || d.suren === p.id) ? 'İndiriliyor' : n === L.length ? 'Hepsi yüklü' : n ? `${n} / ${L.length} bölüm yüklü` : L.map((p) => p.ad).join(', ');
    tusYaz(g.tus, E.length ? mb(topla(E)) : '', () => indir(eksikleri(son.paketler.filter((p) => p.no === no))), `${no}. sınıfın hepsi`, true);
  }
  const E = eksikleri(P);
  $('tumu').hidden = !E.length; tusYaz(TUMU, E.length ? mb(topla(E)) : '', () => indir(eksikleri(son.paketler.slice(1))), 'Her şey', true);
  $('alt').textContent = [d.girisli && `${d.kalanGun} gün sonra yeniden giriş istenir.`, `Uygulama sürümü ${d.surum}`].filter(Boolean).join(' ');
}
const TUMU = tus();
$('tumu').append(TUMU.kok);
A.dinle((o) => { if (o.t === 'durum') { son = o; ciz(o); } });
