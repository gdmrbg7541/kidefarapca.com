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
/* Bölümler bir kez kurulur, sonra yalnız yazıları değişir: düğmeye basarken altından kaymasın. */
const SATIR = new Map(), GRUP = new Map();
let onay = '', son = null;
const eksikleri = (L) => L.filter((p) => !p.hazir && !p.istendi);
const topla = (L) => L.reduce((a, p) => a + (p.hazir ? p.boyut : p.mb * 1e6), 0);
const indir = (L) => A.yolla({ t: 'indir', ids: L.map((p) => p.id) });

function satir(p, yer) {
  let s = SATIR.get(p.id);
  if (!s) {
    s = { not: el('small', {}), dugme: el('button', { type: 'button' }), cubuk: el('progress', { max: '1' }) };
    s.kok = el('div', { class: 'satir', 'data-paket': p.id }, p.id === 'site' ? el('span', { class: 'no' }, el('img', { src: 'simge.png', alt: '' })) : null, el('div', { class: 'yazi' }, el('div', {}, p.ad), s.not), s.dugme, s.cubuk);
    s.dugme.addEventListener('click', () => s.is && s.is());
    SATIR.set(p.id, s); yer.append(s.kok);
  }
  return s;
}
/* Sınıf başlığı: basınca bölümleri açılır */
function grup(no) {
  let g = GRUP.get(no);
  if (!g) {
    g = { not: el('small', {}), hepsi: el('button', { type: 'button', class: 'sade' }), ic: el('div', { class: 'ic' }) };
    g.ic.append(g.hepsi);
    g.kok = el('details', { class: 'grup', 'data-grup': no }, el('summary', {}, el('span', { class: 'no n' + no }, String(no)), el('div', { class: 'yazi' }, el('div', {}, `${no}. sınıf`), g.not)), g.ic);
    g.hepsi.addEventListener('click', () => indir(eksikleri(son.paketler.filter((p) => p.no === no))));
    GRUP.set(no, g); $('siniflar').append(g.kok);
  }
  return g;
}
function hepsiYaz(d, dugme, L) {
  const E = eksikleri(L), izin = L.every((p) => p.izin);
  dugme.hidden = !izin || !E.length;
  dugme.textContent = `${E.length === L.length ? 'Hepsini' : 'Kalanı'} indir (${mb(topla(E))})`;
}
function ciz(d) {
  $('hata').hidden = !d.hata; $('hata').textContent = d.hata;
  $('yeni').hidden = !d.yeniSurum; $('kur').disabled = d.yeniIniyor;
  $('kur').textContent = d.yeniIniyor ? 'İniyor' : `İndir (${mb(d.yeniBoyut)})`;
  for (const p of d.paketler) {
    const s = satir(p, p.id === 'site' ? $('site') : p.no ? grup(p.no).ic : $('genel')), simdi = d.suren === p.id;
    s.cubuk.hidden = !simdi;
    if (simdi && d.toplam) s.cubuk.value = d.inen / d.toplam; else s.cubuk.removeAttribute('value');
    /* sitenin kendisi ve inmiş bölümün güncellemesi durdurulmaz (Geylani, 25.12.2026) */
    let not, yazi, sade = true, is, durur = p.id !== 'site' && !p.hazir;
    if (simdi) {
      not = d.toplam ? `%${Math.floor(100 * d.inen / d.toplam)}, ${mb(d.inen)} / ${mb(d.toplam)}` + (d.hiz ? `, saniyede ${(d.hiz / 1e6).toFixed(1).replace('.', ',')} MB, kalan ${sure((d.toplam - d.inen) / d.hiz)}` : '') : 'Hazırlanıyor';
      if (durur) yazi = 'Durdur'; is = () => A.yolla({ t: 'durdur' });
    } else if (p.istendi) { not = 'Sırada'; if (durur) yazi = 'Vazgeç'; is = () => A.yolla({ t: 'vazgec', id: p.id }); }
    else if (p.hazir) {
      not = `${mb(p.boyut)}, güncelleme ${new Date(p.zaman).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}`;
      if (onay === p.id) { yazi = 'Evet, sil'; not = 'Cihazdan silinsin mi?'; is = () => { onay = ''; A.yolla({ t: 'sil', ids: [p.id] }); }; }
      else { yazi = 'Sil'; is = () => { onay = p.id; ciz(d); setTimeout(() => { if (onay === p.id) { onay = ''; ciz(son); } }, 5000); }; }
    } else if (p.izin) { not = p.id === 'site' ? 'Oyunlar, sözlük, dil bilgisi, defter ve öbür sayfalar' : 'İndirilmedi'; yazi = `İndir (${mb(p.mb * 1e6)})`; sade = false; is = () => indir([p]); }
    else { not = d.girisli ? 'İndirme öğretmenlere yakında açılacak' : 'İndirmek için önce giriş yap'; }
    s.not.textContent = not; s.dugme.hidden = !yazi; s.dugme.textContent = yazi || ''; s.dugme.className = sade ? 'sade' : ''; s.is = is;
    s.dugme.setAttribute('aria-label', `${p.no ? p.no + '. sınıf ' : ''}${p.ad}: ${yazi || ''}`);
  }
  for (const [no, g] of GRUP) {
    const L = d.paketler.filter((p) => p.no === no), var_ = L.filter((p) => p.hazir).length, iner = L.some((p) => p.istendi || d.suren === p.id);
    g.not.textContent = `${L.map((p) => p.ad).join(', ')}. ` + (iner ? 'İndiriliyor' : var_ === L.length ? 'Hepsi inik' : var_ ? `${var_} bölüm inik` : mb(topla(L)));
    hepsiYaz(d, g.hepsi, L);
  }
  hepsiYaz(d, $('hepsi'), d.paketler);
  $('hepsi').textContent = $('hepsi').textContent.replace('Hepsini indir', 'Her şeyi indir').replace('Kalanı indir', 'Kalan her şeyi indir');
  $('alt').textContent = [d.girisli && `${d.kalanGun} gün sonra yeniden giriş istenir.`, `Uygulama sürümü ${d.surum}`].filter(Boolean).join(' ');
}
$('hepsi').addEventListener('click', () => indir(eksikleri(son.paketler)));
$('kur').addEventListener('click', () => A.yolla({ t: 'kur' }));
A.dinle((o) => { if (o.t === 'durum') { son = o; ciz(o); } });
