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
const SIRA = new Map();          /* satırlar yeniden kurulmaz: düğmeye basarken altından kaymasın */
let onay = '';

function satir(p) {
  let s = SIRA.get(p.id);
  if (!s) {
    s = { ad: el('div', {}, p.ad), not: el('small', {}), dugme: el('button', { type: 'button' }), cubuk: el('progress', { max: '1' }) };
    s.kok = el('div', { class: 'satir', 'data-paket': p.id }, el('span', { class: 'no n' + p.no }, p.no ? String(p.no) : el('img', { src: 'simge.png', alt: '' })), el('div', { class: 'yazi' }, s.ad, s.not), s.dugme, s.cubuk);
    s.dugme.addEventListener('click', () => s.is && s.is());
    SIRA.set(p.id, s); $('liste').append(s.kok);
  }
  return s;
}
function ciz(d) {
  $('hata').hidden = !d.hata; $('hata').textContent = d.hata;
  $('yeni').hidden = !d.yeniSurum; $('yeniYazi').textContent = 'Uygulamanın yeni sürümü hazır: ' + d.yeniSurum;
  for (const p of d.paketler) {
    const s = satir(p), simdi = d.suren === p.id;
    s.cubuk.hidden = !simdi;
    if (simdi && d.toplam) s.cubuk.value = d.inen / d.toplam; else s.cubuk.removeAttribute('value');
    let not, yazi, sade = true, is;
    if (simdi) {
      not = d.toplam ? `%${Math.floor(100 * d.inen / d.toplam)}, ${mb(d.inen)} / ${mb(d.toplam)}` + (d.hiz ? `, saniyede ${(d.hiz / 1e6).toFixed(1).replace('.', ',')} MB, kalan ${sure((d.toplam - d.inen) / d.hiz)}` : '') : 'Hazırlanıyor';
      /* sitenin kendisi ve inmiş kitabın güncellemesi durdurulmaz (Geylani, 25.12.2026) */
      if (p.no && !p.hazir) yazi = 'Durdur'; is = () => A.yolla({ t: 'durdur' });
    } else if (p.istendi) { not = 'Sırada'; if (p.no && !p.hazir) yazi = 'Vazgeç'; is = () => A.yolla({ t: 'vazgec', id: p.id }); }
    else if (p.hazir) {
      not = `${mb(p.boyut)}, güncelleme ${new Date(p.zaman).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}`;
      if (onay === p.id) { yazi = 'Evet, sil'; not = 'Cihazdan silinsin mi?'; is = () => { onay = ''; A.yolla({ t: 'sil', id: p.id }); }; }
      else { yazi = 'Sil'; is = () => { onay = p.id; ciz(d); setTimeout(() => { if (onay === p.id) { onay = ''; ciz(son); } }, 5000); }; }
    } else if (p.izin) { not = p.aciklama; yazi = 'İndir'; sade = false; is = () => A.yolla({ t: 'indir', id: p.id }); }
    else { not = d.girisli ? 'İndirme öğretmenlere yakında açılacak' : 'İndirmek için önce giriş yap'; }
    s.not.textContent = not; s.dugme.hidden = !yazi; s.dugme.textContent = yazi || ''; s.dugme.className = sade ? 'sade' : ''; s.is = is;
    s.dugme.setAttribute('aria-label', `${p.ad}: ${yazi || ''}`);
  }
  $('alt').textContent = [d.girisli && `${d.kalanGun} gün sonra yeniden giriş istenir.`, `Uygulama sürümü ${d.surum}`].filter(Boolean).join(' ');
}
let son = null;
$('kur').addEventListener('click', () => A.yolla({ t: 'kur' }));
A.dinle((o) => { if (o.t === 'durum') { son = o; ciz(o); } });
