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
    .yeni { background: #122040; } .yeni { font-variant-numeric: tabular-nums; }
    .vurgu { background: #c62828; animation: vur 1.6s ease-in-out infinite; }
    @keyframes vur { 50% { box-shadow: 0 0 0 5px rgba(255,255,255,.75); } }
    @media (prefers-reduced-motion: reduce) { .vurgu { animation: none; box-shadow: 0 0 0 3px rgba(255,255,255,.75); } }
    .yenilik { width: min(460px, calc(100vw - 32px)); max-height: calc(100vh - 48px); box-sizing: border-box; padding: 0; overflow: auto; border: 0; border-radius: 18px; background: #fff; color: #122040; font: 17px/1.45 Arakom, system-ui, sans-serif; box-shadow: 0 18px 50px rgba(18,32,64,.35); }
    .yenilik::backdrop { background: rgba(18,32,64,.5); }
    .yenilik header { position: sticky; top: 0; display: flex; align-items: center; justify-content: space-between; padding: 10px 10px 10px 20px; background: linear-gradient(135deg, #ffc107, #f39c12 45%, #ef5350); }
    .yenilik h2, .yenilik h3 { margin: 0; font-weight: normal; } .yenilik h2 { font-size: 23px; } .yenilik h3 { font-size: 20px; color: #0f7f69; }
    .carpi { width: 44px; height: 44px; border-radius: 50%; background: rgba(255,255,255,.88); color: #122040; font-size: 26px; line-height: 1; }
    .yenilik section { padding: 16px 20px; border-bottom: 1px solid #dfe6ee; }
    .yenilik ul { margin: 8px 0 0; padding-left: 22px; }
    .indir { width: 100%; min-height: 48px; margin: 12px 0 0; border-radius: 24px; background: #0f7f69; color: #fff; } .indir:disabled { opacity: .6; cursor: default; }
    .indir + small { margin-top: 8px; } .dip { padding: 14px 20px; }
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
  /* Yenilik düğmesi (Geylani, 26.12.2026: «güncelleme olduğunda vurgu olsun, tıklandığında detay görünsün ve indirilebilsin,
     overlay şeklinde olabilir»). S: { surum: uygulamanın yeni sürümü | null, icerik: [{ ad, boyut }] } */
  const toplam = (I) => I.reduce((a, x) => a + x.boyut, 0);
  function surumCiz() {
    if (!S) { if (surumYer) surumYer.remove(); pencereKapat(); return; }
    if (!surumYer) {
      surumYer = el('span'); surumYer.id = 'kidefSurum'; surumDugme = el('button', 'dugme yeni'); surumDugme.type = 'button'; surumDugme.setAttribute('aria-haspopup', 'dialog');
      surumDugme.addEventListener('click', pencereAc);
      golge(surumYer).append(surumDugme);
    }
    const capa = yer && yer.isConnected ? yer : document.querySelector('.ks-dug[data-ks="menu"]') || document.getElementById('cikis');
    if (capa ? surumYer.nextSibling !== capa : surumYer.parentNode !== document.body) {
      surumYer.style.cssText = capa && capa.parentNode !== document.body ? 'flex:none;align-self:center;margin:0 6px' : 'position:fixed;top:56px;right:8px;z-index:2147483646';
      if (capa) capa.before(surumYer); else document.body.append(surumYer);
    }
    const v = S.surum, boyut = (v && v.durum !== 'hazir' && v.durum !== 'iniyor' ? v.boyut : 0) + toplam(S.icerik);
    const yazi = v && v.durum === 'iniyor' ? `Güncelleme iniyor %${v.p}` : v && v.durum === 'hazir' ? 'Güncelleme hazır' : `Güncelleme var${boyut ? ` (${mb(boyut)})` : ''}`;
    if (surumDugme.textContent !== yazi) surumDugme.textContent = yazi;
    surumDugme.classList.toggle('vurgu', !(v && v.durum === 'iniyor'));
    surumDugme.title = 'Ayrıntıları gör';
    if (pencere) pencereCiz();
  }
  let pencere = null, sonCizim = '';
  function pencereKapat() { if (!pencere) return; pencere.remove(); pencere = null; if (surumDugme && surumDugme.isConnected) surumDugme.focus(); }
  function pencereAc() {
    if (pencere) return;
    pencere = el('div'); pencere.id = 'kidefYenilik'; const d = el('dialog', 'yenilik'); d.setAttribute('aria-label', 'Güncelleme var');
    golge(pencere).append(d); document.body.append(pencere); sonCizim = '';
    d.addEventListener('close', pencereKapat);
    d.addEventListener('click', (o) => { if (o.target === d) d.close(); });
    pencereCiz(); d.showModal();
  }
  function bolum(baslik, satirlar, dugmeYazi, kapali, bas) {
    const b = el('section'), u = el('ul'), t = el('button', 'indir', dugmeYazi);
    for (const x of satirlar) u.append(el('li', '', x));
    t.type = 'button'; t.disabled = kapali; t.addEventListener('click', bas);
    b.append(el('h3', '', baslik)); if (satirlar.length) b.append(u); b.append(t);
    return b;
  }
  function pencereCiz() {
    const iner = L.some((x) => x.no === 'site' && !x.arka), c = JSON.stringify([S, iner]);
    if (c === sonCizim) return;
    sonCizim = c;
    const d = pencere.shadowRoot.querySelector('dialog'), v = S.surum, I = S.icerik, ust = el('header'), kapat = el('button', 'carpi', '×');
    kapat.type = 'button'; kapat.setAttribute('aria-label', 'Kapat'); kapat.addEventListener('click', () => d.close());
    ust.append(el('h2', '', 'Güncelleme var'), kapat);
    const P = [ust];
    if (v) P.push(bolum('Uygulamanın yeni sürümü', v.notlar || [],
      v.durum === 'iniyor' ? `İniyor %${v.p}` : v.durum === 'hazir' ? 'Yeni sürümü kur' : `${v.durum === 'hata' ? 'İnmedi, yeniden dene' : 'Yeni sürümü indir'}${v.boyut ? ` (${mb(v.boyut)})` : ''}`,
      v.durum === 'iniyor', () => ipcRenderer.send('surum-bas')));
    if (v && v.durum === 'hazir') P[1].append(el('small', '', 'Uygulama kapanır, yeni sürümle açılır.'));
    if (I.length) P.push(bolum('İndirdiğin bölümlerin yenisi', I.map((x) => `${x.ad}: ${mb(x.boyut)}`), iner ? 'İniyor' : `Hepsini indir (${mb(toplam(I))})`, iner, () => ipcRenderer.send('yenilik-bas')));
    P.push(el('small', 'dip', 'İnternetin kotalı göründüğü için soruyoruz. Kotasız internette hepsi kendiliğinden iner.'));
    const odak = pencere.shadowRoot.activeElement && pencere.shadowRoot.activeElement.className;
    d.replaceChildren(...P);
    if (odak) { const o = d.querySelector('.' + odak.split(' ')[0] + ':enabled'); if (o) o.focus(); }
  }
  const hazir = (f) => (document.body ? f() : document.addEventListener('DOMContentLoaded', f, { once: true }));
  ipcRenderer.on('indirme', (_, y, s) => { L = y; S = s; hazir(() => { ciz(); surumCiz(); }); });
  document.addEventListener('click', (o) => { if (panoYer && !o.composedPath().includes(panoYer)) kapat(); });
  document.addEventListener('keydown', (o) => { if (o.key === 'Escape' && panoYer) { kapat(); dugme.focus(); } });
  ipcRenderer.send('indirme-iste');
  setInterval(() => { if (S && document.body) surumCiz(); }, 1500);      // sekme çubuğu sonradan gelince yanına geçer
}
