'use strict';
/* İndirme göstergesi (Geylani, 25.12.2026: «indirme başlayınca ekran kapanmasın, sekme ayarları kısmında görünsün,
   oraya bir daha tıklayınca iptal etme ve indirme hızı vs bilgiler olsun»). Uygulama penceresinde ve site penceresinde
   aynı dosya çalışır: sitede sekme ayarları düğmesinin, uygulamada «Çıkış yap» düğmesinin solunda durur. */
const { ipcRenderer } = require('electron');

if (window === window.top && (location.protocol === 'file:' || location.origin === 'https://kidefarapca.com')) {
  const STIL = `
    :host { all: initial; font: 16px/1.4 Arakom, system-ui, sans-serif; }
    button { font: inherit; border: 0; cursor: pointer; }
    button:focus-visible { outline: 3px solid #e3a02a; outline-offset: 2px; }
    .dugme { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 12px; border-radius: 10px; background: #16707a; color: #fff; white-space: nowrap; }
    .yeni { background: #122040; } .yeni:disabled { cursor: default; font-variant-numeric: tabular-nums; }
    .halka { width: 20px; height: 20px; border-radius: 50%; background: conic-gradient(#fff calc(var(--p) * 1%), rgba(255,255,255,.35) 0); -webkit-mask: radial-gradient(circle, transparent 5px, #000 6px); mask: radial-gradient(circle, transparent 5px, #000 6px); }
    .pano { position: fixed; z-index: 2147483647; width: min(340px, calc(100vw - 16px)); box-sizing: border-box; padding: 16px; border: 1px solid #dfe6ee; border-radius: 14px; background: #fff; color: #122040; box-shadow: 0 10px 30px rgba(18,32,64,.25); }
    .is + .is { margin-top: 14px; padding-top: 14px; border-top: 1px solid #dfe6ee; }
    .ust { display: flex; justify-content: space-between; }
    progress { width: 100%; height: 10px; margin: 6px 0; accent-color: #16707a; }
    small { display: block; color: #54627a; font-size: 15px; }
    .iptal { min-height: 44px; margin-top: 10px; padding: 0 16px; border-radius: 10px; background: #fde7e4; color: #a32018; }`;
  const mb = (n) => (n / 1048576).toLocaleString('tr-TR', { maximumFractionDigits: n < 10485760 ? 1 : 0 }) + ' MB';
  const sure = (s) => (s < 60 ? 'bir dakikadan az kaldı' : s < 3600 ? `yaklaşık ${Math.round(s / 60)} dk kaldı` : `yaklaşık ${Math.floor(s / 3600)} sa ${Math.round(s % 3600 / 60)} dk kaldı`);
  const el = (ad, sinif, yazi) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; };
  const golge = (e) => { const g = e.attachShadow({ mode: 'open' }), s = new CSSStyleSheet(); s.replaceSync(STIL); g.adoptedStyleSheets = [s]; return g; };
  let L = [], S = null, surumYer = null, surumDugme, yer = null, panoYer = null, dugme, yuzde, halka, satirlar = new Map();

  function kur() {
    yer = el('span'); yer.id = 'kidefIndirme';
    dugme = el('button', 'dugme'); dugme.type = 'button'; halka = el('span', 'halka'); yuzde = el('span');
    dugme.append(halka, yuzde); golge(yer).append(dugme);
    dugme.addEventListener('click', (o) => { o.stopPropagation(); if (panoYer) kapat(); else ac(); });
  }
  function kapat() { if (panoYer) panoYer.remove(); panoYer = null; satirlar.clear(); dugme.setAttribute('aria-expanded', 'false'); }
  function ac() {
    panoYer = el('div'); const pano = el('div', 'pano'); pano.setAttribute('role', 'dialog'); pano.setAttribute('aria-label', 'İndirmeler');
    golge(panoYer).append(pano); document.body.append(panoYer); dugme.setAttribute('aria-expanded', 'true');
    ciz();
  }
  function satir(x) {
    const s = { kok: el('div', 'is'), ad: el('span', '', x.ad), p: el('span'), cubuk: el('progress'), bilgi: el('small'), hiz: el('small'), iptal: el('button', 'iptal', 'İndirmeyi iptal et') };
    const ust = el('div', 'ust'); ust.append(s.ad, s.p); s.cubuk.max = 1; s.iptal.type = 'button';
    s.iptal.addEventListener('click', () => { s.iptal.disabled = true; ipcRenderer.send('indirme-iptal', x.no); });
    s.kok.append(ust, s.cubuk, s.bilgi, s.hiz, s.iptal);
    return s;
  }
  function ciz() {
    if (!L.length) { if (yer) { kapat(); yer.remove(); } return; }
    if (!yer) kur();
    const capa = document.querySelector('.ks-dug[data-ks="menu"]') || document.getElementById('cikis');
    if (capa ? yer.nextSibling !== capa : yer.parentNode !== document.body) {
      yer.style.cssText = capa ? 'flex:none;align-self:center;margin:0 6px' : 'position:fixed;top:8px;right:8px;z-index:2147483646';
      if (capa) capa.before(yer); else document.body.append(yer);
    }
    const p = Math.floor(L.reduce((a, x) => a + x.oran, 0) / L.length * 100);
    halka.style.setProperty('--p', p); yuzde.textContent = `%${p}`;
    dugme.title = 'İndirme bilgisi'; dugme.setAttribute('aria-label', `İndirme sürüyor, yüzde ${p}. Bilgi için bas`);
    if (!panoYer) return;
    const pano = panoYer.shadowRoot.querySelector('.pano'), k = dugme.getBoundingClientRect();
    pano.style.top = `${k.bottom + 8}px`; pano.style.right = `${Math.max(8, Math.min(innerWidth - k.right, innerWidth - 348))}px`;
    for (const [no, s] of satirlar) if (!L.some((x) => x.no === no)) { s.kok.remove(); satirlar.delete(no); }
    for (const x of L) {
      let s = satirlar.get(x.no);
      if (!s) { s = satir(x); satirlar.set(x.no, s); pano.append(s.kok); }
      s.iptal.style.display = x.arka ? 'none' : '';
      s.p.textContent = `%${Math.floor(x.oran * 100)}`; s.cubuk.value = x.oran;
      s.bilgi.textContent = x.asama === 'İndiriliyor' ? `${mb(x.inen)} / ${mb(x.toplam)}` : x.asama;
      s.hiz.textContent = x.asama !== 'İndiriliyor' ? '' : x.hiz > 0 ? `Hız: ${mb(x.hiz)}/sn, ${sure(x.kalanSn)}` : 'Hız ölçülüyor';
    }
  }
  /* uygulamanın yeni sürümü: boyutu yazar, basınca iner */
  function surumCiz() {
    if (!S) { if (surumYer) surumYer.remove(); return; }
    if (!surumYer) {
      surumYer = el('span'); surumYer.id = 'kidefSurum'; surumDugme = el('button', 'dugme yeni'); surumDugme.type = 'button';
      surumDugme.addEventListener('click', () => ipcRenderer.send('surum-bas'));
      golge(surumYer).append(surumDugme);
    }
    const capa = yer && yer.isConnected ? yer : document.querySelector('.ks-dug[data-ks="menu"]') || document.getElementById('cikis');
    if (capa ? surumYer.nextSibling !== capa : surumYer.parentNode !== document.body) {
      surumYer.style.cssText = capa && capa.parentNode !== document.body ? 'flex:none;align-self:center;margin:0 6px' : 'position:fixed;top:56px;right:8px;z-index:2147483646';
      if (capa) capa.before(surumYer); else document.body.append(surumYer);
    }
    const boy = S.boyut ? ` (${mb(S.boyut)})` : '';
    surumDugme.textContent = S.durum === 'iniyor' ? `Yeni sürüm iniyor %${S.p}` : S.durum === 'hazir' ? 'Yeni sürümü kur' : S.durum === 'hata' ? `İnmedi, yeniden dene${boy}` : `Yeni sürümü indir${boy}`;
    surumDugme.title = S.durum === 'hazir' ? 'Uygulama kapanır, yeni sürümle açılır' : S.durum === 'iniyor' ? 'Çalışmaya devam edebilirsin' : 'Basmadan inmez';
    surumDugme.disabled = S.durum === 'iniyor';
  }
  const hazir = (f) => (document.body ? f() : document.addEventListener('DOMContentLoaded', f, { once: true }));
  ipcRenderer.on('indirme', (_, y, s) => { L = y; S = s; hazir(() => { ciz(); surumCiz(); }); });
  document.addEventListener('click', (o) => { if (panoYer && !o.composedPath().includes(panoYer)) kapat(); });
  document.addEventListener('keydown', (o) => { if (o.key === 'Escape' && panoYer) { kapat(); dugme.focus(); } });
  ipcRenderer.send('indirme-iste');
  setInterval(() => { if (S && document.body) surumCiz(); }, 1500);      // sekme çubuğu sonradan gelince yanına geçer
}
