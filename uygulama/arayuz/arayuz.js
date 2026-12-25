'use strict';
const $ = (id) => document.getElementById(id);
let ozet = null, sayfa = 'ana', cizimNo = 0, paketSuruyor = false;

async function cagir(ad, ...veri) {
  const y = await window.kidef.cagir(ad, ...veri);
  if (y.hata) throw new Error(y.hata);
  return y.sonuc;
}
/* öğe kur: el('button', {class:'sade', onclick}, 'yazı', altÖğe…) */
function el(ad, oz, ...ic) {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (typeof v === 'boolean') e[k] = v;
    else e.setAttribute(k, v);
  }
  e.append(...ic.filter((x) => x != null));
  return e;
}
function mesaj(yazi) { $('mesaj').textContent = yazi || ''; $('mesaj').hidden = !yazi; }
function ilerleme(yazi, p) { $('is').hidden = false; $('isYazi').textContent = yazi; if (p == null) $('isCubuk').removeAttribute('value'); else $('isCubuk').value = p; }

/* Uzun iş: çubuğu göster, hatayı yaz, ekranı tazele */
async function yap(yazi, is) {
  mesaj(''); ilerleme(yazi);
  let hata = '', sonuc;
  try { sonuc = await is(); } catch (e) { hata = e.message; }
  $('is').hidden = true;
  await tazele();
  if (hata) mesaj(hata);
  return sonuc;
}
/* İndirme gibi uzun iş: ekran açık kalır, ilerleme üstteki göstergededir */
async function arkada(is) {
  mesaj('');
  let hata = '', sonuc;
  try { sonuc = await is(); } catch (e) { hata = e.message; }
  await tazele();
  if (hata) mesaj(hata);
  return sonuc;
}
/* Ekran hiçbir zaman boş kalmasın: hata olursa nedeni ve çıkış yolu görünür */
async function tazele() {
  try { await ekraniYaz(); }
  catch (e) {
    $('ekran').replaceChildren(el('div', { class: 'kart' }, el('h1', {}, 'Bu ekran açılamadı'), el('p', {}, e.message),
      el('p', {}, el('small', {}, 'Sağ üstte «Güncelleme var» çıkarsa önce onu kur.')),
      el('button', { onclick: tazele }, 'Yeniden dene'), el('button', { class: 'sade', onclick: () => cagir('girisAc', 'ogretmen').catch((x) => mesaj(x.message)) }, 'Giriş sayfasını aç')));
  }
}
async function ekraniYaz() {
  ozet = await cagir('ozet');
  $('altBaslik').textContent = ozet.durum === 'girisYok' ? 'Sürüm ' + ozet.surum
    : [ozet.rol && (ozet.rol.tur === 'ana' ? 'Ana bilgisayar' : `${ozet.rol.ad}, ${ozet.rol.kurum}`), `${ozet.kalanGun} gün sonra yeniden giriş istenir`].filter(Boolean).join(' · ');
  $('cikis').hidden = ozet.durum === 'girisYok' || ozet.durum === 'sureDoldu';
  mesaj(ozet.mesaj);
  await ciz();
}
async function ciz() {
  const no = ++cizimNo;
  const e = ozet.durum === 'girisYok' || ozet.durum === 'sureDoldu' ? giris()
    : ozet.kilitli ? sifreSor()
    : ozet.durum === 'site' ? yalnizSite()
    : ozet.durum === 'hakYok' ? hakYok()
    : ozet.durum === 'rolYok' ? await kurulum()
    : ozet.rol.tur === 'sinif' ? sinif()
    : sayfa === 'siniflar' ? await siniflar() : ana();
  if (no !== cizimNo) return;
  $('ekran').replaceChildren(...e);
  $('geri').hidden = ozet.durum !== 'acik' || ozet.rol.tur !== 'ana' || sayfa === 'ana';
}

/* --- giriş: önce «öğretmen mi, öğrenci mi», sonra sitenin kendi giriş penceresi --- */
function kisiKarti(kim, baslik, yazi) {
  const b = el('button', { class: 'kisi', onclick: () => { mesaj(''); cagir('girisAc', kim).catch((e) => mesaj(e.message)); } },
    el('img', { src: kim + '.svg', alt: '' }), el('b', {}, baslik), el('small', {}, yazi));
  return b;
}
function giris() {
  return [el('h1', { class: 'orta' }, 'Öğretmen misin, öğrenci misin?'),
    el('div', { class: 'iki dar' },
      kisiKarti('ogretmen', 'Öğretmenim', 'Site, sınıfların ve internetsiz açılan kitaplar.'),
      kisiKarti('ogrenci', 'Öğrenciyim', 'Görevlerin, oyunların ve sınıfın.')),
    el('p', { class: 'orta' }, el('small', {}, navigator.onLine ? 'Ayda bir kez giriş istenir.' : 'Giriş için internet gerekiyor. Bağlantını denetle.'))];
}
function yalnizSite() {
  return [el('div', { class: 'kart' }, el('h1', {}, ozet.ad ? `Merhaba ${ozet.ad}` : 'Merhaba'),
    el('p', {}, `Sürüm ${ozet.surum}. Site ve uygulama internet varken kendiliğinden güncellenir.`))];
}
function hakYok() {
  return [el('div', { class: 'kart' }, el('h1', {}, 'Uygulama destek veren öğretmenlere açık'),
    el('p', {}, 'Bu dönemin desteği onaylanınca kitapları indirip internetsiz kullanabilirsin. Site her zamanki gibi açık.'),
    el('button', { onclick: () => yap('Denetleniyor', () => cagir('guncelle')) }, 'Yeniden denetle'))];
}

/* --- ilk kurulum: ana bilgisayar mı, sınıf mı --- */
async function kurulum() {
  const L = await cagir('paketAra');
  const liste = el('div', {});
  const doldur = (P) => liste.replaceChildren(...(P.length ? P.map((p) => el('div', { class: 'satir' }, el('span', { class: 'no n' + p.no }, String(p.no)),
    el('div', {}, el('b', {}, p.ad), el('small', {}, p.kurum)),
    el('button', { onclick: () => yap('Kitap kuruluyor', () => cagir('paketKur', p.yer)) }, 'Kur'))) : [el('p', {}, el('small', {}, 'Takılı flaşta sınıf paketi bulunamadı.'))]));
  doldur(L);
  const tahta = [el('h2', {}, 'Bu bir sınıf bilgisayarıysa'), el('div', { class: 'kart' }, el('p', {}, 'Ana bilgisayarda hazırladığın flaşı tak.'), liste,
    el('button', { class: 'sade', onclick: () => yap('Aranıyor', async () => { const P = await cagir('paketSec'); if (P.length) await cagir('paketKur', P[0].yer); }) }, 'Klasörü kendim seçeyim'))];
  return L.length ? [...tahta, ...indirmeler()] : [...indirmeler(), ...tahta];
}

/* --- kitaplar --- */
function kitapSatiri(k) {
  const tarih = k.zaman ? new Date(k.zaman).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : '';
  return el('div', { class: 'satir' }, el('span', { class: 'no n' + k.no }, String(k.no)),
    el('div', {}, el('b', {}, `Arapça ${k.no}`), el('small', {}, k.iner ? 'İndiriliyor. Bilgi ve iptal yukarıda.' : k.hazir ? `Güncelleme: ${tarih}` : 'İndirilmedi')),
    k.hazir ? el('button', { onclick: () => cagir('kitapAc', k.no).catch((e) => mesaj(e.message)) }, 'Kitabı aç') : null);
}
const boy = (mb) => (mb >= 1000 ? (mb / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' GB' : mb + ' MB');
const acikDuzey = new Set();
/* Sitedeki kategori başlıkları gibi: solda küçük simge, sağda indirme tuşu (Geylani, 26.12.2026) */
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
const cizim = (kutu, ic, sinif, renk) => { const s = el('span', { class: sinif, 'aria-hidden': 'true' }); if (renk) s.style.background = renk; s.innerHTML = `<svg viewBox="${kutu}" fill="none">${ic}</svg>`; return s; };
const simge = (p) => cizim('0 0 48 48', SIMGE[p][1], 'simge', SIMGE[p][0]);
const INDIR = '<path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M12 3.500v11.500M7 10.500l5 5 5-5M4.5 20.500h15"/>';
/* L: bir ya da birkaç bölüm (parcalar.js) */
function parcaDugmesi(L, yazi) {
  const eksik = L.filter((x) => !x.hal), mb = eksik.reduce((a, x) => a + x.mb, 0);
  const bas = (is) => (o) => { o.preventDefault(); arkada(is); };           // başlığın içindeyken bölüm açılıp kapanmasın
  if (eksik.length) return el('button', { class: 'indir', 'aria-label': `${yazi} indir, ${boy(mb)}`, title: 'İndir', onclick: bas(() => cagir('parcaKur', eksik.map((x) => x.p), true)) }, cizim('0 0 24 24', INDIR, 'ok'), boy(mb));
  if (L.some((x) => x.hal === 'iner')) return null;
  return el('button', { class: 'sade', 'aria-label': `${yazi} sil`, onclick: bas(() => cagir('parcaKur', L.map((x) => x.p), false)) }, 'Sil');
}
const parcaHali = (x) => (x.hal === 'yuklu' ? 'Yüklü' : x.hal === 'iner' ? 'İndiriliyor. Bilgi yukarıda.' : 'İndirilmedi');
function parcaSatiri(x, ek) {
  return el('div', { class: ek ? 'satir' : 'satir kategori' }, simge(SIMGE[x.p] ? x.p : x.p[0]), el('div', {}, el('b', {}, x.ad), el('small', {}, parcaHali(x))), parcaDugmesi([x], (ek || '') + x.ad));
}
function duzeyKutusu({ no, L }) {
  const n = L.filter((x) => x.hal === 'yuklu').length, iner = L.some((x) => x.hal === 'iner'), kitap = ozet.kitaplar.find((k) => k.no === no && k.hazir);
  const d = el('details', { class: 'duzey', open: acikDuzey.has(no), ontoggle: () => { if (d.open) acikDuzey.add(no); else acikDuzey.delete(no); } },
    el('summary', {}, el('span', { class: 'no n' + no }, String(no)), el('span', { class: 'yazi' }, el('b', {}, `${no}. sınıf`), el('small', {}, iner ? 'İndiriliyor' : n === L.length ? 'Hepsi yüklü' : n ? `${n} / ${L.length} bölüm yüklü` : L.map((x) => x.ad).join(' · '))), parcaDugmesi(L, `${no}. sınıf`)),
    ...L.map((x) => parcaSatiri(x, `${no}. sınıf `)),
    kitap ? el('div', { class: 'satir' }, el('div', {}, el('b', {}, 'Ayrı kitap kopyası'), el('small', {}, 'Buraya yazılanlar siteyle eşitlenmez.')), el('button', { class: 'sade', onclick: () => cagir('kitapAc', no).catch((e) => mesaj(e.message)) }, 'Aç')) : null);
  return d;
}
function indirmeler() {
  const P = ozet.parcalar;
  return [el('h1', {}, 'Ne indirmek istiyorsun?'), el('p', {}, 'Seçtiğin bölüm internetsiz ve hızlı açılır.'),
    el('h2', {}, 'Sınıflarım'), ...P.siniflar.map(duzeyKutusu),
    el('h2', {}, 'Öbür kategoriler'), ...P.genel.map((x) => parcaSatiri(x)),
    el('p', {}, el('small', {}, 'Sınıf bilgilerin, listelerin, oyunlar ve alan becerileri uygulamayla birlikte kendiliğinden iner.')),
    el('h2', {}, 'Hepsi birden'), siteSatiri()];
}
function ana() {
  return [...indirmeler(),
    el('h2', {}, 'Sınıf tahtası'), el('div', { class: 'satir' }, el('div', {}, el('b', {}, 'Bir sınıfa özel uygulama'), el('small', {}, 'Flaşla tahtaya taşınır, yalnız orada ve yalnız o sınıf için çalışır.')),
      el('button', { onclick: () => { sayfa = 'siniflar'; basa(); yap('Sınıfların getiriliyor', async () => { }); } }, 'Sınıf seç')),
    el('h2', {}, 'Sınıf şifresi'), sifreSatiri(),
    el('h2', {}, 'Yedek'), el('div', { class: 'satir' }, el('div', {}, el('b', {}, 'Sınıflar ve notlar'), el('small', {}, 'Her gün kendiliğinden, şifreli saklanır. İstersen bir kopyasını dosya olarak kaydet.')),
      el('button', { class: 'sade', onclick: () => arkada(() => cagir('yedekKaydet')).then((yer) => { if (yer) mesaj('Yedek kaydedildi: ' + yer); }) }, 'Kaydet'))];
}
function siteSatiri() {
  const z = ozet.siteZaman ? new Date(ozet.siteZaman).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
  const tik = el('input', { type: 'checkbox', checked: ozet.siteTam, onchange: () => arkada(() => cagir('siteTam', tik.checked)) });
  return el('div', { class: 'satir' }, el('div', {}, el('b', {}, 'Sitenin son sürümü'),
    el('small', {}, ozet.siteIner ? 'İndiriliyor. Bilgi yukarıda.' : z ? `Kendiliğinden güncellenir. Son yenileme: ${z}` : 'İnternet varken kendiliğinden iner.')),
    el('label', { class: 'tik' }, tik, `Her şey yüklü olsun (yaklaşık ${boy([...ozet.parcalar.siniflar.flatMap((x) => x.L), ...ozet.parcalar.genel].reduce((a, x) => a + x.mb, 0))})`));
}
function sifreSatiri() {
  const s = el('input', { type: 'password', inputmode: 'numeric', maxlength: '8', required: true, autocomplete: 'new-password', 'aria-label': 'Sınıf şifresi' });
  return el('form', { class: 'satir', onsubmit: (o) => { o.preventDefault(); yap('Kaydediliyor', () => cagir('sifreKur', s.value)); } },
    el('div', {}, el('b', {}, ozet.sifreVar ? 'Şifren var' : 'Şifren yok'), el('small', {}, 'İstersen koy: tahtada listeler ve notlar bu şifreyle açılır. 4 ile 8 rakam.')), s, el('button', { class: 'sade' }, ozet.sifreVar ? 'Değiştir' : 'Kaydet'));
}
function sinif() { return [el('h1', {}, ozet.rol.ad), el('p', {}, el('small', {}, `${ozet.rol.kurum}. İnternet varken arka planda güncellenir.`)),
  ...ozet.kitaplar.map((k) => kitapSatiri(k))]; }

async function siniflar() {
  let K;
  try { K = await cagir('siniflar'); } catch (e) { return [el('p', {}, e.message)]; }
  const win = el('input', { type: 'checkbox', checked: true }), par = el('input', { type: 'checkbox', checked: true });
  const hazirla = (s) => {
    const isletimler = [win.checked && 'windows', par.checked && 'pardus'].filter(Boolean);
    if (!isletimler.length) { mesaj('Windows ya da Pardus seç.'); return; }
    if (paketSuruyor) { mesaj('Önce süren paket bitsin.'); return; }
    paketSuruyor = true;
    arkada(() => cagir('sinifPaketi', { lId: s.lId, cId: s.cId, isletimler })).finally(() => { paketSuruyor = false; })
      .then((yer) => { if (yer) mesaj(`${s.ad} paketi hazır: ${yer}. Flaşı tahtaya takıp kurabilirsin.${ozet.sifreVar ? '' : ' Sınıf şifren olmadığı için tahtada liste ve notlar şifresiz açılır.'}`); });
  };
  const hal = (s) => (!s.no ? 'Bu düzeyin içeriği yok' : s.hal === 'kurulu' ? `Kurulu: ${s.cihazAd}` : s.hazir ? 'İndirildi, uygulamanın içinde duruyor' : 'İndirilmedi');
  const indir = (s) => arkada(() => cagir('sinifIndir', { lId: s.lId, cId: s.cId })).then((x) => { if (x) mesaj(`${s.ad} için indirildi. Flaşı takıp «Flaşa yaz» de.`); });
  return [el('h1', {}, 'Hangi sınıf için?'),
    el('p', {}, 'Sitenin tamamı o sınıfa özel olarak iner: liste, materyaller, etkinlikler ve kitap. İnen her şey uygulamanın içinde durur. Flaşla tahtaya kurulan uygulama yalnız o tahtada ve yalnız o sınıf için çalışır.'),
    el('div', { class: 'secenek' }, 'Sınıftaki bilgisayar:', el('label', {}, win, 'Windows'), el('label', {}, par, 'Pardus')),
    ...(K.length ? K.flatMap((k) => [el('h2', {}, k.ad), ...k.siniflar.map((s) => el('div', { class: 'satir' }, el('span', { class: 'no n' + s.no }, s.no ? String(s.no) : '–'),
      el('div', {}, el('b', {}, s.ad), el('small', {}, hal(s))),
      !s.no || s.hal === 'kurulu' ? null : s.hazir ? el('button', { onclick: () => hazirla(s) }, 'Flaşa yaz') : el('button', { class: 'sade', onclick: () => indir(s) }, `${s.ad} için indir`)))])
      : [el('p', {}, 'Sitede henüz sınıfın yok. Önce sitede kurumunu ve sınıflarını ekle.')])];
}

function sifreSor() {
  const s = el('input', { type: 'password', inputmode: 'numeric', maxlength: '8', required: true, autofocus: true, autocomplete: 'off' });
  return [el('div', { class: 'kart' }, el('h1', {}, `${ozet.rol.ad} kilitli`),
    el('p', {}, 'Site öğretmenin şifresiyle açılır. Telefondan siteye girip kilidi oradan da açabilirsin.'),
    el('form', { onsubmit: (o) => { o.preventDefault(); const d = s.value; s.value = ''; yap('Açılıyor', () => cagir('kilitAc', d)); } },
      el('label', {}, 'Sınıf şifresi', s), el('button', {}, 'Aç'))), ...ozet.kitaplar.map((k) => kitapSatiri(k))];
}
/* geri düğmesi üst çubukta: sayfa kayınca da görünür (Geylani, 25.12.2026: «geri tuşları, çarpılar yukarıda sabit olsun») */
$('geri').addEventListener('click', () => { sayfa = 'ana'; basa(); tazele(); });
/* sitenin üstündeki pano (ana.js › panoAc): çarpı, Esc ya da boş yere basınca kapanır */
const PANO = new URLSearchParams(location.search).has('pano');
document.documentElement.classList.toggle('pano', PANO);
$('kapat').hidden = !PANO;
const panoKapat = () => { if ($('is').hidden) cagir('panoKapat').catch(() => { }); };       // iş sürerken kapanmasın
$('kapat').addEventListener('click', panoKapat);
if (PANO) {
  document.documentElement.addEventListener('click', (o) => { if (o.target === document.documentElement) panoKapat(); });
  document.addEventListener('keydown', (o) => { if (o.key === 'Escape' && !o.defaultPrevented && !document.querySelector('#kidefYenilik')) panoKapat(); });
}
function basa() { scrollTo(0, 0); document.body.scrollTop = 0; }
$('cikis').addEventListener('click', () => yap('Çıkılıyor', () => cagir('cikis')));
let tazeleSayac = null;
window.kidef.dinle(({ tur, veri }) => {
  if (tur === 'paket') { if ($('is').hidden) mesaj(`${veri.yazi}: %${Math.floor(veri.p * 100)}`); else ilerleme(veri.yazi, veri.p); }
  if (tur === 'guncellendi') mesaj('Güncellenen kitaplar: ' + veri.map((n) => 'Arapça ' + n).join(', '));
  /* Arka plandan gelen değişiklik: yazı yazılırken ya da iş sürerken ekranı bozma */
  if (tur === 'ozet' && $('is').hidden) {
    clearTimeout(tazeleSayac);
    tazeleSayac = setTimeout(async () => {
      if (!$('is').hidden) return;
      const y = await cagir('ozet');
      if (JSON.stringify(y) !== JSON.stringify(ozet)) tazele();
    }, 300);
  }
});
tazele();
