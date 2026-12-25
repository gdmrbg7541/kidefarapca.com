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
async function tazele() {
  ozet = await cagir('ozet');
  $('altBaslik').textContent = ozet.durum === 'girisYok' ? 'Sürüm ' + ozet.surum
    : [ozet.rol && (ozet.rol.tur === 'ana' ? 'Ana bilgisayar' : `${ozet.rol.ad}, ${ozet.rol.kurum}`), `${ozet.kalanGun} gün sonra yeniden giriş istenir`].filter(Boolean).join(' · ');
  $('cikis').hidden = $('siteAc').hidden = ozet.durum === 'girisYok' || ozet.durum === 'sureDoldu';
  mesaj(ozet.mesaj);
  $('yeni').hidden = !ozet.yeniSurum;
  await ciz();
}
async function ciz() {
  const no = ++cizimNo;
  const e = ozet.durum === 'girisYok' || ozet.durum === 'sureDoldu' ? giris()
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
    el('p', {}, 'Site bu uygulamada açılır, girişin bir ay sürer.'), el('button', { onclick: () => cagir('siteAc') }, 'Siteyi aç'))];
}
function hakYok() {
  return [el('div', { class: 'kart' }, el('h1', {}, 'Uygulama destek veren öğretmenlere açık'),
    el('p', {}, 'Bu dönemin desteği onaylanınca kitapları indirip internetsiz kullanabilirsin. Site her zamanki gibi açık.'),
    el('div', { class: 'secenek' }, el('button', { onclick: () => cagir('siteAc') }, 'Siteyi aç'),
      el('button', { class: 'sade', onclick: () => yap('Denetleniyor', () => cagir('guncelle')) }, 'Yeniden denetle')))];
}

/* --- ilk kurulum: ana bilgisayar mı, sınıf mı --- */
async function kurulum() {
  const L = await cagir('paketAra');
  const liste = el('div', {});
  const doldur = (P) => liste.replaceChildren(...(P.length ? P.map((p) => el('div', { class: 'satir' }, el('span', { class: 'no n' + p.no }, String(p.no)),
    el('div', {}, el('b', {}, p.ad), el('small', {}, p.kurum)),
    el('button', { onclick: () => yap('Kitap kuruluyor', () => cagir('paketKur', p.yer)) }, 'Kur'))) : [el('p', {}, el('small', {}, 'Takılı flaşta sınıf paketi bulunamadı.'))]));
  doldur(L);
  return [el('h1', {}, 'Bu bilgisayar hangisi?'), el('div', { class: 'iki' },
    el('div', { class: 'kart' }, el('h2', {}, 'Ana bilgisayarım'),
      el('p', {}, 'Kitapları buradan indirir, sınıfların paketini burada hazırlarsın. Tek bir bilgisayar olabilir.'),
      el('button', { onclick: () => yap('Kaydediliyor', () => cagir('anaYap')) }, 'Ana bilgisayarım yap')),
    el('div', { class: 'kart' }, el('h2', {}, 'Sınıf bilgisayarı'),
      el('p', {}, 'Ana bilgisayarda hazırladığın flaşı tak.'), liste,
      el('button', { class: 'sade', onclick: () => yap('Aranıyor', async () => { const P = await cagir('paketSec'); if (P.length) await cagir('paketKur', P[0].yer); }) }, 'Klasörü kendim seçeyim')))];
}

/* --- kitaplar --- */
function kitapSatiri(k, indirilir) {
  const tarih = k.zaman ? new Date(k.zaman).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : '';
  return el('div', { class: 'satir' }, el('span', { class: 'no n' + k.no }, String(k.no)),
    el('div', {}, el('b', {}, `Arapça ${k.no}`), el('small', {}, k.iner ? 'İndiriliyor. Bilgi ve iptal yukarıda.' : k.hazir ? `Güncelleme: ${tarih}` : 'İndirilmedi')),
    k.hazir ? el('button', { onclick: () => cagir('kitapAc', k.no).catch((e) => mesaj(e.message)) }, 'Kitabı aç')
      : indirilir && !k.iner ? el('button', { class: 'sade', onclick: () => arkada(() => cagir('kitapIndir', k.no)) }, 'İndir') : null);
}
function ana() {
  return [el('h1', {}, 'Ne indirmek istiyorsun?'), el('div', { class: 'iki' },
    el('div', { class: 'kart' }, el('h2', {}, 'Bir sınıfım için'), el('p', {}, 'Sitenin o sınıfa özel, indirilmiş hali. Flaşla tahtaya taşınır, yalnız orada çalışır.'),
      el('button', { onclick: () => { sayfa = 'siniflar'; scrollTo(0, 0); yap('Sınıfların getiriliyor', async () => { }); } }, 'Sınıf seç')),
    el('div', { class: 'kart' }, el('h2', {}, 'Ana bilgisayarım için'), el('p', {}, 'Siteyi buradan aç. Kitapları tek tek ya da her şeyi birden indir, arkada güncel kalır.'))),
  el('h2', {}, 'Kitaplar'), ...ozet.kitaplar.map((k) => kitapSatiri(k, true)),
  el('h2', {}, 'Site'), siteSatiri(),
  el('h2', {}, 'Sınıf şifresi'), sifreSatiri()];
}
function siteSatiri() {
  const z = ozet.siteZaman ? new Date(ozet.siteZaman).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
  const tik = el('input', { type: 'checkbox', checked: ozet.siteTam, onchange: () => arkada(() => cagir('siteTam', tik.checked)) });
  return el('div', { class: 'satir' }, el('div', {}, el('b', {}, 'Sitenin son sürümü'),
    el('small', {}, ozet.siteIner ? 'İndiriliyor. Bilgi ve iptal yukarıda.' : z ? `Kendiliğinden güncellenir. Son yenileme: ${z}` : 'İnternet varken kendiliğinden iner.')),
    el('label', { class: 'tik' }, tik, 'Her şey yüklü olsun (yaklaşık 5,5 GB)'));
}
function sifreSatiri() {
  const s = el('input', { type: 'password', inputmode: 'numeric', maxlength: '8', required: true, autocomplete: 'new-password', 'aria-label': 'Sınıf şifresi' });
  return el('form', { class: 'satir', onsubmit: (o) => { o.preventDefault(); yap('Kaydediliyor', () => cagir('sifreKur', s.value)); } },
    el('div', {}, el('b', {}, ozet.sifreVar ? 'Şifren var' : 'Şifren yok'), el('small', {}, 'İstersen koy: tahtada listeler ve notlar bu şifreyle açılır. 4 ile 8 rakam.')), s, el('button', { class: 'sade' }, ozet.sifreVar ? 'Değiştir' : 'Kaydet'));
}
function sinif() { return [el('h1', {}, ozet.rol.ad), el('p', {}, el('small', {}, `${ozet.rol.kurum}. İnternet varken arka planda güncellenir.`)),
  el('p', {}, el('button', { onclick: () => $('siteAc').click() }, `${ozet.rol.ad} sınıfını aç`)), ...ozet.kitaplar.map((k) => kitapSatiri(k, false))]; }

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

$('siteAc').addEventListener('click', () => (ozet && ozet.kilitli ? sifreSor() : yap('Site açılıyor', () => cagir('siteAc'))));
function sifreSor() {
  const s = el('input', { type: 'password', inputmode: 'numeric', maxlength: '8', required: true, autocomplete: 'off' });
  ++cizimNo;
  $('ekran').replaceChildren(el('div', { class: 'kart' }, el('h1', {}, 'Site kilitli'),
    el('p', {}, 'Sınıf listeleri ve notlar öğretmenin şifresiyle açılır. Telefondan siteye girip kilidi oradan da açabilirsin.'),
    el('form', { onsubmit: (o) => { o.preventDefault(); const d = s.value; s.value = ''; yap('Açılıyor', () => cagir('kilitAc', d)); } },
      el('label', {}, 'Sınıf şifresi', s), el('div', { class: 'secenek' }, el('button', {}, 'Aç'), el('button', { type: 'button', class: 'sade', onclick: () => tazele() }, 'Vazgeç')))));
  s.focus();
}
/* geri düğmesi üst çubukta: sayfa kayınca da görünür (Geylani, 25.12.2026: «geri tuşları, çarpılar yukarıda sabit olsun») */
$('geri').addEventListener('click', () => { sayfa = 'ana'; scrollTo(0, 0); tazele(); });
$('yeni').addEventListener('click', () => cagir('yeniden'));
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
