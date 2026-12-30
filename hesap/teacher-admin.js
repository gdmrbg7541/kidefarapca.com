
/* ==========================================================================
   BAĞ BELGESİ KİMLİĞİ  —  bir öğrenci birden çok öğretmenin öğrencisi
   olabildiği için ogrenciBaglari / ogrenciOzet belgelerinin kimliği
   ÖĞRENCİ + ÖĞRETMEN çiftidir:  {ogrenciUid}__{ogretmenUid}
   Kuralın tek kaynağı hesap/ogrencihesap.js (OH.bagId). Bu dosya ondan
   önce yüklenebildiği için aynı kural burada yedeklenir — değiştirirsen
   İKİSİNİ de değiştir.
   ========================================================================== */
function taBagKimlik(ogrenciUid, ogretmenUid) {
    try { if (window.OH && OH.bagId) return OH.bagId(ogrenciUid, ogretmenUid); } catch (e) { }
    return String(ogrenciUid || '') + '__' + String(ogretmenUid || '');
}
/* ==========================================================================
   YÖNETİCİ PANELİ SİMGELERİ (04.12.2026) — yönetici: "orada çok fazla emoji var, hepsini svg lerle güncelle".
   Panelde emoji yok: bütün simgeler tek biçimde çizgi SVG (24 × 24, yalnız kontur, rengi bulunduğu yazıdan alır).
   _aik('saat') → '<svg class="aik aik-saat" …>'; ikinci değişken ek sınıf ('tek': yanında yazı yok / kap boşluğu veriyor).
   Öbür dosyalar (hesap/destek.js, hesap/kayitanketi.js, hesap/ogretmen-detay.js, sistem/alarm.js) aynı kümeyi
   window.KidefAdminIkon ile kullanır. Yeni simge gerekirse buraya eklenir; panele emoji YAZILMAZ.
   ========================================================================== */
var _AIK = {
    ogretmen: '<rect x="9" y="3.4" width="12" height="8.6" rx="1.4"/><path d="M12.4 6.6h5.2M12.4 9h3.2"/><circle cx="5.8" cy="9.6" r="2.3"/><path d="M2.2 20.6v-3.4a3.6 3.6 0 0 1 3.6-3.6h.6a3.6 3.6 0 0 1 3.6 3.6v3.4M10 15.4l3.4-2.2"/>',
    ogrenci: '<path d="M12 4.2 22 8.6l-10 4.4L2 8.6Z"/><path d="M6.4 10.8v4.4c0 1.8 2.6 3.2 5.6 3.2s5.6-1.4 5.6-3.2v-4.4"/><path d="M20.6 9.4v5"/>',
    kisiler: '<circle cx="9" cy="8.2" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16.2 5.4a3.2 3.2 0 0 1 0 6.2M17.4 14.6A5.6 5.6 0 0 1 21 20"/>',
    kisi: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20.4a7 7 0 0 1 14 0"/>',
    yonetici: '<path d="M12 3.2 19.4 6v5.4c0 4.6-3.2 7.9-7.4 9.4-4.2-1.5-7.4-4.8-7.4-9.4V6z"/><path d="m8.8 12 2.3 2.3 4.2-4.6"/>',
    sinif: '<path d="M6 20.8V4.8a1.6 1.6 0 0 1 1.6-1.6h8.8A1.6 1.6 0 0 1 18 4.8v16M3.4 20.8h17.2"/><path d="M14.4 12.2v.6"/>',
    saat: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 1.9"/>',
    oturum: '<path d="M13.6 4.2h4.2a1.8 1.8 0 0 1 1.8 1.8v12a1.8 1.8 0 0 1-1.8 1.8h-4.2"/><path d="M4.4 12h10.2M11 8.2l3.8 3.8-3.8 3.8"/>',
    tahta: '<rect x="2.8" y="3.6" width="18.4" height="12" rx="2"/><path d="M12 15.6v2.6M8 21l4-2.8 4 2.8"/><path d="m8 11.4 2.6-2.8 2.2 1.8 3.2-3.4"/>',
    kumanda: '<rect x="8.2" y="2.8" width="7.6" height="18.4" rx="2.6"/><circle cx="12" cy="7.6" r="1.5"/><path d="M12 12.6v.2M12 16.4v.2"/>',
    takvim: '<rect x="3.6" y="5" width="16.8" height="15.4" rx="2.2"/><path d="M3.6 9.8h16.8M8 3.2v3.4M16 3.2v3.4"/>',
    goz: '<path d="M2.6 12s3.4-6.2 9.4-6.2 9.4 6.2 9.4 6.2-3.4 6.2-9.4 6.2S2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.6"/>',
    yenile: '<path d="M4.73 8.91A7.9 7.9 0 0 1 19.16 8.66M19.27 15.09A7.9 7.9 0 0 1 4.84 15.34"/><path fill="currentColor" stroke-width="1.2" d="M16.44 9.93L21.88 7.39L20.16 13.16zM7.56 14.07L2.12 16.61L3.84 10.84z"/>',
    tik: '<circle cx="12" cy="12" r="8.6"/><path d="m8.2 12.2 2.6 2.6 5-5.4"/>',
    carpi: '<circle cx="12" cy="12" r="8.6"/><path d="m9 9 6 6M15 9l-6 6"/>',
    yasak: '<circle cx="12" cy="12" r="8.6"/><path d="M7.6 12h8.8"/>',
    kumsaati: '<path d="M7 3.4h10M7 20.6h10"/><path d="M8.2 3.4v3c0 2.4 3.8 3.6 3.8 5.6s-3.8 3.2-3.8 5.6v3M15.8 3.4v3c0 2.4-3.8 3.6-3.8 5.6s3.8 3.2 3.8 5.6v3"/>',
    liste: '<rect x="5" y="4.4" width="14" height="16.6" rx="2"/><path d="M9 3h6v3H9zM8.6 10.4h6.8M8.6 13.8h6.8M8.6 17.2h4"/>',
    anket: '<path d="M13.6 3.6H6.4A1.8 1.8 0 0 0 4.6 5.4v13.2a1.8 1.8 0 0 0 1.8 1.8h6"/><path d="M8 8h6M8 11.6h6M8 15.2h3"/><path d="m17.6 13.6 2.8 2.8-4 4h-2.8v-2.8Z"/>',
    kart: '<rect x="2.8" y="5.4" width="18.4" height="13.2" rx="2.2"/><path d="M2.8 10h18.4M6.4 14.8h3.6"/>',
    mektup: '<rect x="3" y="5.4" width="18" height="13.2" rx="2.2"/><path d="m3.6 7 8.4 6.2L20.4 7"/>',
    bag: '<path d="M10.2 13.8a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.1 1.1"/><path d="M13.8 10.2a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.1-1.1"/>',
    ara: '<circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.4 15.4 4.6 4.6"/>',
    kutu: '<path d="M3.6 7.6 12 3.4l8.4 4.2v8.8L12 20.6l-8.4-4.2z"/><path d="M3.6 7.6 12 11.8l8.4-4.2M12 11.8v8.8"/>',
    kamera: '<rect x="2.8" y="6.4" width="12.6" height="11.2" rx="2.2"/><path d="m15.4 10.6 5.8-3.2v9.2l-5.8-3.2"/>',
    kalp: '<path d="M12 20.2S3.6 15 3.6 9.2A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 8.4 1.8c0 5.8-8.4 11-8.4 11z"/>',
    ayar: '<path d="M4 7h9M17.6 7H20M4 12h3.4M12 12h8M4 17h11M19.6 17h.4"/><circle cx="15.2" cy="7" r="2.2"/><circle cx="9.6" cy="12" r="2.2"/><circle cx="17.2" cy="17" r="2.2"/>',
    kaydet: '<path d="M5 3.6h11.4l4 4V19a1.4 1.4 0 0 1-1.4 1.4H5A1.4 1.4 0 0 1 3.6 19V5A1.4 1.4 0 0 1 5 3.6z"/><path d="M7.6 3.6v4.8h7.2V3.6M7.4 20.4v-6.2h9.2v6.2"/>',
    cop: '<path d="M4 6.6h16M9.4 6.6V4.4h5.2v2.2"/><path d="m6.4 6.6.9 12.4a1.6 1.6 0 0 0 1.6 1.5h6.2a1.6 1.6 0 0 0 1.6-1.5l.9-12.4M10 10.6v6M14 10.6v6"/>',
    dongu: '<path d="M4.6 10A7.6 7.6 0 0 1 18 7.4l1.8 2.2M19.4 14A7.6 7.6 0 0 1 6 16.6l-1.8-2.2"/><path d="M20 5.2v4.4h-4.4M4 18.8v-4.4h4.4"/>',
    canta: '<rect x="3" y="7.4" width="18" height="12" rx="2"/><path d="M9 7.4V5.6A1.6 1.6 0 0 1 10.6 4h2.8A1.6 1.6 0 0 1 15 5.6v1.8M3 12.6h18"/>',
    kahve: '<path d="M5 9h11v5.4a4.4 4.4 0 0 1-4.4 4.4H9.4A4.4 4.4 0 0 1 5 14.4zM16 10.4h1.4a2.4 2.4 0 0 1 0 4.8H16M8.4 3.4v2.6M12.4 3.4v2.6"/>',
    hedef: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r=".8"/>',
    telefon: '<rect x="7" y="2.6" width="10" height="18.8" rx="2.4"/><path d="M10.6 5.6h2.8M12 17.8v.2"/>',
    onay: '<circle cx="9.6" cy="8" r="3.4"/><path d="M3.2 20a6.4 6.4 0 0 1 10.6-4.8"/><path d="m14.8 17.4 2.3 2.3 4-4.4"/>',
    kalem: '<path d="m4 20 .9-4.2L15.6 5.1a1.9 1.9 0 0 1 2.7 0l.6.6a1.9 1.9 0 0 1 0 2.7L8.2 19.1z"/><path d="m14 6.7 3.3 3.3"/>',
    resim: '<rect x="3" y="4.6" width="18" height="14.8" rx="2.2"/><circle cx="8.6" cy="9.6" r="1.6"/><path d="m3.6 17.4 4.8-4.8 3.4 3.2 3-2.8 5.6 5.2"/>',
    soru: '<circle cx="12" cy="12" r="8.6"/><path d="M9.6 9.7a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.3 1-1.3 2"/><path d="M12 16.7v.2"/>',
    uyari: '<path d="M12 4.2 21 19.4H3z"/><path d="M12 10.2v4.2M12 16.9v.2"/>',
    yazi: '<path d="M5 6.4h14M5 10.4h14M5 14.4h14M5 18.4h8"/>',
    ok: '<path d="m9 5.6 6.4 6.4L9 18.4"/>'
};
var _aikStilVar = false;
function _aik(ad, sinif) {
    var ic = _AIK[ad];
    if (!ic) return '';
    if (!_aikStilVar) { _aikStilVar = true; try { _aikStil(); } catch (e) { } }
    return '<svg class="aik aik-' + ad + (sinif ? ' ' + sinif : '') + '" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" ' +
           'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + ic + '</svg>';
}
window.KidefAdminIkon = _aik;
/* simgelerin ve madde madde listelerin biçimi — ilk simge istenince bir kez eklenir */
function _aikStil() {
    if (document.getElementById('aik-stil')) return;
    /* «Yenile» düğmesine basınca simgesi saat yönünde bir tur döner (sistem/sekme.js › KidefDon) */
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('button'), s = b && b.querySelector('.aik-yenile');
        if (s && window.KidefDon) KidefDon.tur(s);
    }, true);
    var st = document.createElement('style');
    st.id = 'aik-stil';
    st.textContent = [
        '.aik{display:inline-block; width:1.15em; height:1.15em; vertical-align:-.2em; flex:0 0 auto; margin-inline-end:.36em;}',
        '.aik.tek{margin-inline-end:0;}',
        '.aik-kalp{color:#DFA000; fill:rgba(244,186,32,.26);}',
        '.dst-rozet .aik-kalp{color:inherit; fill:rgba(255,255,255,.3);}',
        /* akordiyon başlıkları: emoji gibi çizilen «▶» yerine çizgi ok (yalnız yönetici panelinde ve «Tüm kayıt anketleri» penceresinde) */
        '#admin-section .admin-summary::before, #ogdOrt .admin-summary::before{content:""; display:inline-block; box-sizing:border-box; width:.56em; height:.56em;',
        '  margin:0 14px 0 3px; border-right:2.6px solid #F39C12; border-bottom:2.6px solid #F39C12; border-radius:1px; transform:rotate(-45deg);',
        '  transition:transform .25s; flex:0 0 auto; font-size:1rem;}',
        '#admin-section .admin-details[open] > .admin-summary::before, #ogdOrt .admin-details[open] > .admin-summary::before{transform:rotate(45deg) translate(-2px,-2px);}',
        '#admin-section .admin-summary .aik, #ogdOrt .admin-summary .aik{width:20px; height:20px; vertical-align:-3px; margin-inline-end:6px;}',
        '#admin-onay-details .aog-bolum > summary .aik{margin-inline-end:0;}',
        '#admin-onay-details .aon-alt-baslik .aik{width:1.2em; height:1.2em;}',
        /* MADDE MADDE (04.12.2026) — yönetici: "her öğretmenin öğrenci sınıf saat oturum vs bilgileri madde madde olsun,
           öğrencilerle ilgili bilgiler de benzer şekilde": kartta her bilgi kendi satırında, simgesiyle */
        '.aog-mad{display:flex; flex-direction:column; gap:3px; margin-top:4px;}',
        /* kart içeriği üste hizalı (aynı satırdaki kartların boyu farklı olunca baş harf kutusu ile ad aynı hizada kalsın); ok ortada */
        '#aogGrid .aog-kart, #aosGrid .aog-kart{align-items:flex-start;}',
        '#aogGrid .aog-ok, #aosGrid .aog-ok{align-self:center;}',
        '.aog-m{display:flex; align-items:flex-start; gap:6px; min-width:0; line-height:1.35;}',
        '.aog-m .aik{width:1.1em; height:1.1em; margin:.12em 0 0; color:#7C93B5;}',
        '.aos-kart .aog-m .aik{color:#63AD99;}',
        '.aog-m > span{min-width:0; overflow-wrap:anywhere;}',
        '.aog-m.soluk{color:#A9B2BD;} .aog-m.soluk .aik{color:#C3CAD3;}',
        '.aog-m small{color:#8A94A3; font-weight:700;} .aog-m i{color:#A9B2BD;}',
        /* kayıt tarihi ve «o gün» maddeleri yalnız kendi sıralamalarında (eski kuralların madde hâli) */
        '#aogGrid.aog-sira-kayit .aog-mad .aog-m.aog-kayit, #aosGrid.aog-sira-kayit .aog-mad .aog-m.aog-kayit{display:flex;}',
        '#aogGrid.aog-sira-son .aog-mad .aog-m.aog-gunsure, #aosGrid.aog-sira-son .aog-mad .aog-m.aog-gunsure{display:flex;}',
        '.aog-m.aog-gunsure .aik{color:inherit;}',
        /* sayaç kutusu, öğrenci penceresi, çipler */
        '.ogs-simge .aik{width:1.05em; height:1.05em; margin:0;}',
        '.ogs-ogt .ogs-simge{color:#1B4F9C;} .ogs-ogr .ogs-simge{color:#0E7C66;}',
        '#student-card-overlay .sc-simge .aik{width:1.1em; height:1.1em; margin:0; vertical-align:middle;}',
        '.sc-mad{display:grid; grid-template-columns:1fr; gap:7px; margin:0; padding:0; list-style:none;}',
        '.sc-mad > li{display:flex; align-items:center; gap:8px; font-size:.86rem; color:#55606D; min-width:0;}',
        '.sc-mad > li .aik{margin:0; color:#16A085; width:1.15em; height:1.15em;} .sc-mad > li b{color:#1F2430; font-weight:700;}',
        '.sc-mad > li.genis{align-items:flex-start;} .sc-mad > li.genis .aik{margin-top:.1em;}',
        '#ogdKutu .ogd-cip .aik{color:#8A94A3;}',
        /* öğretmen penceresi › Ücret: dönem, pay, kayıt, etkinlik, açıklama kodu alt alta (hesap/destek.js) */
        '.dst-y-mad{list-style:none; margin:10px 0 0; padding:0; display:grid; grid-template-columns:1fr; gap:5px; font-size:.84rem; color:#6B7684; line-height:1.45;}',
        '.dst-y-mad > li{display:flex; align-items:center; gap:8px; min-width:0; flex-wrap:wrap;}',
        '.dst-y-mad > li .aik{color:#B8892B; width:1.15em; height:1.15em;} .dst-y-mad > li b{color:#1F2430;}',
        '#admin-supheli .asp-cip .aik{width:1.05em; height:1.05em; margin-inline-end:.3em; vertical-align:-.16em;}',
        '.slot .aik{width:1.05em; height:1.05em; margin-inline-end:.2em;}',
        '.ab-simge{flex:0 0 auto; color:#8A94A3; font-size:1.1rem; line-height:1;}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
}
/* MADDE (04.12.2026): öğretmen ve öğrenci kartlarında bir bilgi — simge + yazı. sinif: 'soluk' | 'genis' | ek sınıf */
function _aogMadde(ikon, yazi, sinif) {
    return '<span class="aog-m' + (sinif ? ' ' + sinif : '') + '">' + _aik(ikon, 'tek') + '<span>' + yazi + '</span></span>';
}
/* ==========================================
   YÖNETİCİ YAN PANELİ (kalıcı dock)
   ========================================== */
function ensureAdminDock() {
    if (!document.getElementById('admin-dock')) {
        const dock = document.createElement('div');
        dock.id = 'admin-dock';
        dock.innerHTML =
            '<div class="dock-title">' +
                '<h3>' + _aik('yonetici') + 'Yönetici Paneli</h3>' +
                '<button id="admin-dock-close" title="Paneli gizle" onclick="toggleAdminDock(false)">&times;</button>' +
            '</div>' +
            '<div id="admin-dock-body"></div>';
        document.body.appendChild(dock);

        const tab = document.createElement('div');
        tab.id = 'admin-dock-tab';
        tab.innerHTML = _aik('ayar') + 'Panel';
        tab.onclick = function(){ toggleAdminDock(true); };
        document.body.appendChild(tab);

        // Admin girince panel KAPALI başlasın (otomatik açılmaz). Açmak için yandaki "⚙️ Panel" sekmesine tıklanır.
        dock.classList.add('collapsed');
        document.body.classList.add('admin-dock-collapsed');
    }
}

function openAdminDock() {
    const dock = document.getElementById('admin-dock');
    if (!dock) return;
    dock.classList.remove('collapsed');
    document.body.classList.add('admin-dock-open');
    document.body.classList.remove('admin-dock-collapsed');
}

function toggleAdminDock(forceOpen) {
    const dock = document.getElementById('admin-dock');
    if (!dock) return;
    const shouldOpen = (typeof forceOpen === 'boolean') ? forceOpen : dock.classList.contains('collapsed');
    if (shouldOpen) {
        openAdminDock();
    } else {
        dock.classList.add('collapsed');
        document.body.classList.remove('admin-dock-open');
        document.body.classList.add('admin-dock-collapsed');
    }
}

function hideAdminDock() {
    const dock = document.getElementById('admin-dock');
    const tab = document.getElementById('admin-dock-tab');
    if (dock) dock.remove();
    if (tab) tab.remove();
    document.body.classList.remove('admin-dock-open');
    document.body.classList.remove('admin-dock-collapsed');
}

/* ==========================================
   GERİ BİLDİRİM (Öneri/Eleştiri/Soru) — yalnızca yönetici okur
   ========================================== */
/* ARAMA (11.12.2026) — yönetici: "öğretmen ve öğrenci panelindeki aramada e-posta da arayabilmeliyim". E-posta aranan
   metindeydi ama Türkçe küçültme büyük «I»yı «ı» yapıyordu (Ismail@… → ısmail@…, «ismail» bulunmuyordu); ş/ğ/ü/ö/ç ile
   s/g/u/o/c de birbirini tutmuyordu. Artık iki yan da aynı biçime çevrilir: Türkçe harfler sadeleşir, boşluk ve
   noktalama (e-postadaki . _ - + ve telefondaki boşluklar) yok sayılır; @ korunur. */
function _araNorm(t) {
    var s = String(t == null ? '' : t);
    try { s = s.toLocaleLowerCase('tr-TR'); } catch (e) { s = s.toLowerCase(); }
    s = s.toLowerCase().replace(/\u0307/g, '');
    var M = { 'ı': 'i', 'ş': 's', 'ğ': 'g', 'ü': 'u', 'ö': 'o', 'ç': 'c', 'â': 'a', 'î': 'i', 'û': 'u' };
    return s.replace(/[ışğüöçâîû]/g, function (c) { return M[c]; }).replace(/[\s._\-+()]/g, '');
}
/* AYNI AD, FARKLI E-POSTA (11.12.2026) — yönetici: "aynı isimden ama farklı e-posta ile kayıtlı olanları da gösteren bi
   filtre". Öğretmen ve öğrenci listeleri birlikte taranır (ikisi de yüklüyse): ad aynı (büyük/küçük, Türkçe harf ve boşluk
   farkı yok sayılır), e-postalar farklıysa o adın bütün hesapları işaretlenir — öğrenci hesabı da açmış öğretmen de çıkar.
   Dönen: { uid: 'öğretmen' | 'öğrenci' | 'öğretmen+öğrenci' (o adın öbür hesaplarının türü) }. */
function _ayniAdKume() {
    var G = {};
    function ekle(uid, ad, ep, tur) {
        var a = _araNorm(ad);
        if (!uid || a.length < 3 || a === 'belirtilmedi' || a === 'isimyok') return;
        (G[a] = G[a] || []).push({ uid: uid, ep: String(ep || '').trim().toLowerCase(), tur: tur });
    }
    try { Object.keys(_adminOgretmenler || {}).forEach(function (u) { var o = _adminOgretmenler[u]; ekle(u, o.ad, o.email, 'öğretmen'); }); } catch (e) { }
    try { ((_aos && _aos.L) || []).forEach(function (o) { ekle(o.uid, o.ad, o.email, 'öğrenci'); }); } catch (e) { }
    var K = {};
    Object.keys(G).forEach(function (a) {
        var L = G[a], ep = {};
        L.forEach(function (x) { ep[x.ep || ('#' + x.uid)] = 1; });
        if (Object.keys(ep).length < 2) return;
        L.forEach(function (x) {
            var t = {};
            L.forEach(function (y) { if (y.uid !== x.uid) t[y.tur] = 1; });
            K[x.uid] = Object.keys(t).sort().join('+');
        });
    });
    return K;
}
function _ayniAdSay(sec) {
    var K = _ayniAdKume(), n = 0;
    [].forEach.call(document.querySelectorAll(sec), function (k) {
        if (K[k.getAttribute('data-aos-uid') || k.getAttribute('data-aog-uid')]) n++;
    });
    return n;
}
function _ayniAdEtiket(grid, sec, K, acik) {
    [].forEach.call(grid ? grid.querySelectorAll(sec) : [], function (k) {
        var uid = k.getAttribute('data-aos-uid') || k.getAttribute('data-aog-uid'), e = k.querySelector('.ayni-ad-not');
        if (acik && K[uid]) {
            if (!e) {
                e = document.createElement('span');
                e.className = 'ayni-ad-not';
                e.style.cssText = 'display:inline-block; margin-top:6px; padding:2px 9px; border-radius:999px; background:#FFF4E0;' +
                    'color:#9A5B00; font-size:.76rem; font-weight:800;';
                var ic = k.querySelector('.aog-eposta');
                if (ic && ic.parentNode) ic.parentNode.insertBefore(e, ic.nextSibling); else k.appendChild(e);
            }
            e.textContent = 'Aynı adla başka ' + K[uid].replace('+', ' ve ') + ' hesabı var';
        } else if (e && e.parentNode) e.parentNode.removeChild(e);
    });
}
function _araUyar(metin, q) { return !q || _araNorm(metin).indexOf(q) >= 0; }
function _fbEsc(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function loadAdminFeedback() {
    const list = document.getElementById('admin-feedback-list');
    if (!list) return;
    list.innerHTML = 'Yükleniyor…';
    try {
        firebase.firestore().collection('mesajlar').orderBy('createdAt','asc').limit(600).get()
        .then(function(snap){
            if (snap.empty) { list.innerHTML = '<p style="color:#888;">Henüz mesaj yok.</p>'; return; }
            var groups = {}, order = [], unreadRefs = [];
            snap.forEach(function(doc){
                var m = doc.data(); var k = m.uid || ('anon-' + doc.id);
                if (!groups[k]) { groups[k] = { uid:m.uid||'', email:m.email||'', ad:m.ad||'Anonim', msgs:[], unread:0 }; order.push(k); }
                var g = groups[k];
                if (m.email) g.email = m.email;
                if (m.ad && m.ad !== 'Anonim') g.ad = m.ad;
                g.msgs.push(m);
                if (m.from === 'user' && !m.readByAdmin) { g.unread++; unreadRefs.push(doc.ref); }
            });
            var html = '';
            order.reverse().forEach(function(k){
                var g = groups[k];
                var canReply = !!g.email;
                html += '<div data-yazan="' + _fbEsc(k) + '" style="border:1px solid #E9EEF5; border-radius:10px; padding:10px; margin-bottom:12px; background:#fff;">';
                html += '<div style="display:flex; justify-content:space-between; align-items:center;"><strong style="color:#16A085;">' + _fbEsc(g.ad) + '</strong>' + (g.unread ? '<span style="background:#EF5350; color:#fff; border-radius:10px; padding:1px 8px; font-size:11px;">' + g.unread + ' yeni</span>' : '') + '</div>';
                html += '<div style="font-size:12px; color:#888; margin-bottom:6px;">' + (g.email ? _fbEsc(g.email) : 'Anonim ziyaretçi (cevaplanamaz)') + '</div>';
                html += '<div style="max-height:200px; overflow-y:auto; background:#f7f9fc; border-radius:8px; padding:6px;">';
                g.msgs.forEach(function(m){
                    var admin = (m.from === 'admin');
                    html += '<div style="text-align:' + (admin?'right':'left') + '; margin:4px 0;"><span style="display:inline-block; max-width:88%; padding:6px 10px; border-radius:10px; background:' + (admin?'#20C997':'#E9EEF5') + '; color:' + (admin?'#fff':'#333') + '; text-align:left; white-space:pre-wrap; font-size:13px;">' + _fbEsc(m.text||m.mesaj||'') + '</span></div>';
                });
                html += '</div>';
                if (canReply) {
                    var safeAd = _fbEsc(g.ad).replace(/'/g, '');
                    html += '<div style="display:flex; gap:6px; margin-top:8px;"><input id="reply-' + _fbEsc(g.uid) + '" type="text" placeholder="Cevap yazın…" style="flex:1; padding:8px; border:1px solid #E9EEF5; border-radius:8px;"><button onclick="sendAdminReply(\'' + _fbEsc(g.uid) + '\',\'' + _fbEsc(g.email) + '\',\'' + safeAd + '\')" style="background:#20C997; color:#fff; border:none; border-radius:8px; padding:0 14px; cursor:pointer;">Gönder</button></div>';
                }
                html += '</div>';
            });
            list.innerHTML = html;
            unreadRefs.forEach(function(r){ r.update({ readByAdmin:true }).catch(function(){}); });
            if (typeof checkUnreadMessages === 'function') setTimeout(checkUnreadMessages, 900);
        })
        .catch(function(e){ list.innerHTML = '<p style="color:#EF5350;">Yüklenemedi: ' + _fbEsc(e && e.message ? e.message : e) + '</p>'; });
    } catch(e) { list.innerHTML = '<p style="color:#EF5350;">Firebase hazır değil.</p>'; }
}
function sendAdminReply(uid, email, ad) {
    var inp = document.getElementById('reply-' + uid); if (!inp) return;
    var t = (inp.value||'').trim(); if (!t) return; inp.value = '';
    firebase.firestore().collection('mesajlar').add({
        uid: uid, email: email||'', ad: ad||'Kullanıcı',
        from: 'admin', kategori: 'Cevap', text: t,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        readByAdmin: true, readByUser: false
    }).then(function(){ loadAdminFeedback(); }).catch(function(e){ if (typeof showCustomAlert === 'function') showCustomAlert('Gönderilemedi: ' + (e.message||e)); });
}
window.loadAdminFeedback = loadAdminFeedback;
window.sendAdminReply = sendAdminReply;

/* ==========================================
   9. YÖNETİCİ & ÖĞRETMEN PANELLERİ
   ========================================== */
function renderAdminPanel() {
    // Panel artık yandan çıkan dock değil; sayfa içi 'admin-section' bölümüne yazılır
    const adminSection = document.getElementById('admin-section');
    if (!adminSection) return;
    _ogtStil();                                       /* ÖĞRETMENLER BİR ARADA (02.11.2026) */

    adminSection.innerHTML = `
        <div class="glass-card">
            <!-- SAYAÇ KUTUSU (02.11.2026 · 05.11.2026): en üstte, yalnız yönetici; öğretmen ve öğrenci sayısı.
                 Animasyon yok — yönetici: "rakam animasyonunu kaldıralım, en son rakam neyse o görünsün". -->
            ${_aonYoneticiMi() ? _ogsHtml() : ''}
            <!-- ÖĞRETMEN ONAYLARI EN ÜSTTE (27.10.2026): yalnız yönetici; açık başlar,
                 akordiyondan ayrı; liste 30 sn'de bir kendiliğinden yenilenir.
                 ÖĞRETMENLER BİR ARADA (02.11.2026) — yönetici: "öğretmen onayı ve öğretmenler
                 sekmelerini birleştiriyoruz, en yukarda olacaklar, öğretmen onayları açık şekilde
                 kalacak şimdiki gibi". Tek bölüm «👨‍🏫 Öğretmenler»: üstte onaylar (açık), altında
                 öğretmen listesi (açınca okunur, 10 dk önbellek; akordiyonun parçası). -->
            ${_aonYoneticiMi() ? `
            <details class="admin-details aon-ust" id="admin-onay-details" open ontoggle="if(this.open) _aonTik()">
                <summary class="admin-summary">${_aik('ogretmen')}Öğretmenler ve Öğrenciler <span id="admin-onay-badge"></span></summary>
                <div style="padding:10px 0 4px;">
                    <!-- AÇIKLAMALAR KALKTI (02.11.2026) — yönetici: "bu açıklamalar olmasın" -->
                    <div class="aon-alt-baslik" style="margin-bottom:10px;">${_aik('onay')}Öğretmen Onayları</div>
                    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
                        <button class="btn" onclick="loadOgretmenOnaylari()" style="font-size:0.9rem;">${_aik('yenile')}Yenile</button>
                        <span id="admin-onay-zaman" class="aon-zaman">Canlı: yeni kayıt anında düşer</span>
                    </div>
                    <div id="admin-onay-list" style="max-height:400px; overflow-y:auto;">Yükleniyor…</div>
                </div>
                <!-- ÖĞRETMEN LİSTESİ (eski «👨‍🏫 Öğretmenler» bölümü): OKUMA AZALT (27.10.2026) —
                     liste açılınca okunur, 10 dk saklanır. ADLARI DÜZELT (06.10.2026): küçük harfle
                     yazılmış adların baş harfini büyütür. TÜM KAYIT ANKETLERİ (19.10.2026): eski
                     «📋 Kayıt Anketi» akordiyonu burada bir tuş. ÖĞRETMEN TAKVİMİ her öğretmenin
                     penceresinde. 💛 BEKLENEN DESTEK panelin en altında (02.11.2026). -->
                <!-- İKİ SÜTUN (12.11.2026) — yönetici: "masaüstünde iki sekme olarak açılsın, solda öğretmenler sağda öğrenciler".
                     Geniş ekranda bu sarmalayıcı iki eşit sütunlu ızgara olur (_aonIkiKur); dar ekranda düz blok, eski görünüm. -->
                <div class="aog-iki">
                <details class="aog-bolum" id="admin-ogretmen-liste" name="admin-accordion" ontoggle="if(this.open) renderAdminTeacherList('onbellek')">
                    <summary>${_aik('kisiler')}Öğretmen listesi <small>arama · süzgeç · sıralama</small></summary>
                    <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                        <button class="btn" onclick="adminAdlariDuzelt()" title="Küçük harfle yazılmış ad ve soyadların baş harflerini büyütür (öğretmen ve öğrenci kayıtlarının hepsinde)"
                                style="background:#EAF4FF; color:#1f5f99; border:1px solid #CFE3F7; border-radius:9px; padding:8px 16px; font-size:.9rem; font-weight:700;">
                            Adları düzelt</button>
                        <button class="btn" onclick="if(window.KidefOgretmenDetay) KidefOgretmenDetay.anketlerAc()"
                                style="background:#F4F0FF; color:#5B3FA8; border:1px solid #E1D8FA; border-radius:9px; padding:8px 16px; font-size:.9rem; font-weight:700;">
                            ${_aik('liste')}Tüm kayıt anketleri</button>
                    </div>
                    <div id="admin-teacher-list" style="margin-top: 15px; margin-bottom: 10px; max-height: 560px; overflow-y: auto;">Bölümü açınca yüklenir…</div>
                </details>
                <!-- ÖĞRENCİ LİSTESİ AYRINTILI (05.11.2026) — yönetici: "öğrenciler kısmını öğretmenler kısmındaki
                     benzer şekilde daha detaylı bilgi içeren bi hale getirelim, öğretmenler sekmesinin altında
                     olsun … öğrencilerin hangi öğretmene bağlı olduğu, siteyi ne kadar kullandığı gibi detaylar".
                     Eski «Kayıtlı Öğrenciler (Alfabetik)» bölümü buraya taşındı: büyük sayılar, arama, süzgeç
                     (bağ durumu, öğretmen), sıralama; kartta bağlı öğretmen + sınıf, kullanım süresi, son görülme,
                     gün sayısı. Açılınca okunur (kullanicilar + ogrenciBaglari), 10 dk önbellek. -->
                <details class="aog-bolum" id="admin-ogrenci-liste" name="admin-accordion" ontoggle="if(this.open) renderAdminStudentList('onbellek')">
                    <summary>${_aik('ogrenci')}Öğrenci listesi <small>arama · süzgeç · sıralama</small></summary>
                    <div id="admin-student-list" style="margin-top: 15px; margin-bottom: 10px; max-height: 560px; overflow-y: auto;">Bölümü açınca yüklenir…</div>
                </details>
                </div>
            </details>` : ''}
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px;">
                <span></span>
                ${(appState.teacherApplications && appState.teacherApplications.length > 0) ? `
                    <div onclick="openTeacherAppsModal()" style="cursor:pointer; display:flex; align-items:center; background:#ffeaa7; padding:8px 15px; border-radius:20px; box-shadow:0 2px 5px rgba(0,0,0,0.1); animation: blink-animation 1s infinite alternate;">
                        <svg style="width:24px; height:24px; fill:#d35400; margin-right:8px;" viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
                        <span style="color:#d35400; font-weight:bold;">${appState.teacherApplications.length} Yeni Başvuru!</span>
                    </div>
                ` : ''}
            </div>
            
            <div style="margin-bottom: 25px;">
                <button class="btn btn-primary" style="background-color: #ff3b30; border-color: #ff3b30; font-size: 1.1rem; padding: 12px 24px; box-shadow: 0 4px 10px rgba(255, 59, 48, 0.4);" onclick="window.kidefCanliBaslat?kidefCanliBaslat():openLiveClassRoom()">
                    <span class="live-dot" style="background-color: white;"></span> Canlı Ders Başlat
                </button>
            </div>

            <details class="admin-details" name="admin-accordion" id="admin-orders-details" ontoggle="if(this.open) loadPaymentOrders()">
                <summary class="admin-summary">${_aik('kart')}Ödeme Onayları <span id="admin-orders-badge"></span><span id="admin-destek-badge-odeme"></span></summary>
                <div style="padding:10px 0;">
                    <button class="btn" onclick="loadPaymentOrders()" style="margin-bottom:10px; font-size:0.9rem;">${_aik('yenile')}Yenile</button>
                    <!-- BEKLENEN DESTEK (19.10.2026): öğretmenlerin "ödedim"
                         bildirimleri burada da listelenir (hesap/destek.js). -->
                    <div id="admin-destek-bekleyen"></div>
                    <div id="admin-orders-list" style="max-height:400px; overflow-y:auto;">Bölümü açınca yüklenir…</div>
                </div>
            </details>

            <details class="admin-details" name="admin-accordion" id="admin-messages-details" ontoggle="if(this.open) loadAdminFeedback()">
                <summary class="admin-summary">${_aik('mektup')}Gelen Öneriler / Mesajlar</summary>
                <div style="padding:10px 0;">
                    <button class="btn" onclick="loadAdminFeedback()" style="margin-bottom:10px; font-size:0.9rem;">${_aik('yenile')}Yenile</button>
                    <div id="admin-feedback-list" style="max-height:340px; overflow-y:auto;">Bölümü açınca yüklenir…</div>
                </div>
            </details>

            <!-- KİTAP HATA BİLDİRİMLERİ (20.11.2026): flipbook «Hata bildir» kayıtları; yalnız yönetici, açınca okunur (hesap/teacher-admin.js › kitapHataYukle) -->
            ${_aonYoneticiMi() ? `
            <details class="admin-details" name="admin-accordion" id="admin-kitaphata-details" ontoggle="if(this.open) kitapHataYukle()">
                <summary class="admin-summary"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px; margin-right:6px;"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 4v-4h-.3A2.5 2.5 0 0 1 4 13.5z"/><path d="M12 7v4"/><path d="M12 13.4v.1"/></svg>Kitap hata bildirimleri <span id="admin-kitaphata-badge"></span></summary>
                <div id="admin-kitaphata" style="padding:10px 0;">Bölümü açınca yüklenir…</div>
            </details>` : ''}
            <!-- /KİTAP HATA BİLDİRİMLERİ -->



            <details class="admin-details" name="admin-accordion" id="admin-baglama-details" ontoggle="if(this.open) adminBaglamaYukle()">
                <summary class="admin-summary">${_aik('bag')}Öğrenciyi Öğretmene Tanımla <span id="admin-baglama-badge"></span></summary>
                <div style="padding:10px 0;">
                    <p style="font-size:0.86rem; color:#7f8c8d; margin:0 0 12px;">
                        Sisteme e-posta ile giriş yapmış öğrencileri seç, bir öğretmen (istersen sınıfını da) seç
                        ve tanımla. Öğrencilerin <b>öğretmenin “Bekleyen İstekler” penceresine</b> düşer; öğretmen
                        tek tuşla onaylar ve öğrenci sınıf listesine girer.
                    </p>
                    <div id="admin-baglama">Bölümü açınca yüklenir…</div>
                </div>
            </details>

            <!-- «Kayıtlı Öğrenciler» bölümü «👨‍🏫 Öğretmenler» bölümünün içine, öğretmen listesinin altına
                 taşındı (ÖĞRENCİ LİSTESİ AYRINTILI, 05.11.2026). -->

            <!-- ÖĞRETMEN OLABİLECEK ÖĞRENCİLER (02.11.2026): öğretmen gibi kullanan öğrenci hesapları; açınca okunur -->
            ${_aonYoneticiMi() ? `
            <details class="admin-details" name="admin-accordion" id="admin-supheli-details" ontoggle="if(this.open) adminSupheliYukle()">
                <summary class="admin-summary">${_aik('ara')}Öğretmen olabilecek öğrenciler <span id="admin-supheli-badge"></span></summary>
                <div id="admin-supheli" style="margin-top:12px; margin-bottom:10px; max-height:560px; overflow-y:auto;">Bölümü açınca yüklenir…</div>
            </details>` : ''}

            <!-- ENGELLİ HESAPLAR (04.12.2026): yöneticinin mesajlı şartlı engeli (hesap/koruma.js · KidefEngel); açınca okunur -->
            ${_aonYoneticiMi() ? `
            <details class="admin-details" name="admin-accordion" id="admin-engel-details" ontoggle="if(this.open &amp;&amp; window.KidefEngel) KidefEngel.listeCiz(document.getElementById('admin-engel'))">
                <summary class="admin-summary"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px; margin-right:6px;"><rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>Engelli hesaplar <span id="admin-engel-badge"></span></summary>
                <div id="admin-engel" style="margin-top:12px; margin-bottom:10px; max-height:560px; overflow-y:auto;">Bölümü açınca yüklenir…</div>
            </details>` : ''}

            <details class="admin-details" name="admin-accordion">
                <summary class="admin-summary">
                    <span style="display: inline-flex; align-items: center;">
                        ${_aik('takvim')}Sistemdeki Tüm Randevu Talepleri
                        ${(appState.pendingLessons && appState.pendingLessons.length > 0) ? `
                            <svg style="width:24px; height:24px; fill:#e74c3c; margin-left: 10px;" viewBox="0 0 24 24">
                                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
                            </svg>
                        ` : ''}
                    </span>
                </summary>
                <div id="admin-all-lessons" style="margin-top: 15px; margin-bottom: 10px; max-height: 400px; overflow-y: auto;"></div>
            </details>

            <!-- UYGULAMALAR (26.12.2026): indirme sayfası uygulama.html, bu dönem destek verenlere açık. -->
            ${_aonYoneticiMi() ? `
            <details class="admin-details" name="admin-accordion" id="admin-uygulama-details">
                <summary class="admin-summary">${_aik('telefon')}Uygulamalar (Windows, Pardus, Android)</summary>
                <div style="padding:10px 0;"><a class="btn" href="uygulama.html" style="text-decoration:none;">İndirme sayfasını aç</a></div>
            </details>` : ''}

            <!-- «👨‍🏫 Öğretmenler» en üste, Öğretmen Onayları ile birleşti; «💛 Beklenen Destek»
                 en altta kendi akordiyonunda (ÖĞRETMENLER BİR ARADA, 02.11.2026). -->

            <details class="admin-details" name="admin-accordion">
                <summary class="admin-summary">${_aik('kutu')}Çevrimdışı Paketler ve Müfredat</summary>
                <div id="admin-offline-packages" style="margin-top: 15px; margin-bottom: 10px; max-height: 500px; overflow-y: auto;"></div>
            </details>

            <details class="admin-details" name="admin-accordion">
                <summary class="admin-summary">${_aik('kamera')}Canlı Ders Paketleri ve Müfredat</summary>
                <div id="admin-online-packages" style="margin-top: 15px; margin-bottom: 10px; max-height: 500px; overflow-y: auto;"></div>
            </details>

            <!-- BEKLENEN DESTEK EN ALTTA, AKORDİYONDA (02.11.2026) — yönetici: "bu kısım en altta ve
                 akordiyon sistem olsun". Eskiden Öğretmenler bölümünün içindeydi. İçeriği hesap/destek.js
                 çizer (panel çizilince loadPaymentOrders → rozetleriYenile → ayarCiz). -->
            <details class="admin-details" name="admin-accordion" id="admin-destek-details"
                     ontoggle="if(this.open &amp;&amp; window.KidefDestek &amp;&amp; KidefDestek.ayarCiz &amp;&amp; !document.querySelector('#admin-destek-ayar > *')) KidefDestek.ayarCiz()">
                <summary class="admin-summary">${_aik('kalp')}Beklenen Destek <span id="admin-destek-badge"></span></summary>
                <div id="admin-destek-ayar"></div>
            </details>


        </div>
        
        <div id="teacher-apps-modal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:1000; justify-content:center; align-items:center;">
            <div class="glass-card" style="width:90%; max-width:600px; max-height:80vh; overflow-y:auto; position:relative;">
                <span onclick="closeTeacherAppsModal()" style="position:absolute; top:15px; right:15px; font-size:1.5rem; cursor:pointer;">&times;</span>
                <h3 style="margin-top:0;">Öğretmen Başvuruları</h3>
                <div id="admin-teacher-applications-modal"></div>
            </div>
        </div>
    `;
    
    if (!document.getElementById('blink-style')) {
        const style = document.createElement('style');
        style.id = 'blink-style';
        style.innerHTML = `
            @keyframes blink-animation {
                from { opacity: 1; transform: scale(1); }
                to { opacity: 0.7; transform: scale(1.05); }
            }
        `;
        document.head.appendChild(style);
    }
    
    /* TAKVİM DÜZENLEYİCİ ÖĞRETMEN LİSTESİ (06.10.2026) — öğretmen:
       "takvim düzenleyici kısmında mevcut öğretmenlerin ismi çıkmıyor".
       Eskiden burada appState.teachers basılıyordu; o da hesap/ogretmen.js
       içindeki SABİT DATA_OGRETMENLER dizisi (iki demo kayıt). Gerçek
       kayıtlar Firestore'da. Liste artık oradan okunuyor. */
    adminTakvimOgretmenDoldur();
    
    renderTeacherApplications();
    /* OKUMA AZALT (27.10.2026): öğretmen ve öğrenci listeleri panel çizilince değil,
       bölüm açılınca okunur (10 dk önbellek) — eskiden her panel çiziminde bütün
       kullanıcı belgeleri yeniden okunuyordu. */
    renderAdminAllLessons();
    renderAdminOfflinePackages();
    renderAdminOnlinePackages();
    if (typeof loadPaymentOrders === 'function') loadPaymentOrders();
    _aonBaslat();                                    /* öğretmen onayları: ilk yükleme + 30 sn */
    _ogsKur();                                       /* sayaç kutusu: öğretmen + öğrenci (02.11 · 05.11.2026) */
    _aonIkiKur();                                    /* öğretmen + öğrenci listesi yan yana (12.11.2026) */
}

/* ==========================================
   ÖDEME ONAYLARI (Siparişler) — yönetici onaylayınca öğrenciye tanımlanır
   ========================================== */
function _setOrdersBadge(n) {
    var b = document.getElementById('admin-orders-badge');
    if (b) b.innerHTML = n > 0 ? ('<span style="background:#EF5350; color:#fff; border-radius:12px; padding:1px 9px; font-size:0.75rem; margin-left:8px;">' + n + '</span>') : '';
}

function loadPaymentOrders() {
    const list = document.getElementById('admin-orders-list');
    if (!list) return;
    /* Öğretmenlerin destek bildirimleri ayrı listede (status alanı yok,
       aşağıdaki mağaza sorgusuna düşmez) — hesap/destek.js */
    if (window.KidefDestek && KidefDestek.rozetleriYenile) { try { KidefDestek.rozetleriYenile(); } catch (e) { } }
    if (typeof firebase === 'undefined' || !firebase.firestore) { list.innerHTML = '<p>Firebase hazır değil.</p>'; return; }
    list.innerHTML = 'Yükleniyor…';
    firebase.firestore().collection('siparisler').where('status', '==', 'pending').limit(100).get()
        .then(function (snap) {
            var arr = [];
            snap.forEach(function (d) { arr.push({ id: d.id, m: d.data() }); });
            arr.sort(function (a, b) {
                var ta = (a.m.createdAt && a.m.createdAt.toMillis) ? a.m.createdAt.toMillis() : 0;
                var tb = (b.m.createdAt && b.m.createdAt.toMillis) ? b.m.createdAt.toMillis() : 0;
                return tb - ta;
            });
            _setOrdersBadge(arr.length);
            if (arr.length === 0) { list.innerHTML = '<p style="color:#888;">Onay bekleyen ödeme yok.</p>'; return; }
            var html = '';
            arr.forEach(function (x) {
                var o = x.m;
                var slotsHtml = '';
                if (o.type === 'online' && o.slots && o.slots.length) {
                    slotsHtml = '<div style="font-size:0.82rem; color:#555; margin-top:6px;">' + _aik('takvim') + o.slots.length + ' ders saati: ' + o.slots.map(function (s) { return _fbEsc(s); }).join(' &nbsp;•&nbsp; ') + '</div>';
                }
                html += '<div data-siparis="' + _fbEsc(x.id) + '" style="border:1px solid #E9EEF5; border-radius:10px; padding:12px; margin-bottom:12px; background:#fff;">' +
                    '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">' +
                        '<strong style="color:#16A085;">' + _fbEsc(o.name || 'Öğrenci') + '</strong>' +
                        '<span style="background:' + (o.type === 'online' ? '#4facfe' : '#20C997') + '; color:#fff; padding:2px 10px; border-radius:12px; font-size:0.72rem;">' + (o.type === 'online' ? 'Canlı Ders' : 'Çevrimdışı Paket') + '</span>' +
                    '</div>' +
                    '<div style="font-size:0.82rem; color:#888;">' + _fbEsc(o.email || '') + (o.phone ? ' • ' + _fbEsc(o.phone) : '') + '</div>' +
                    '<div style="margin-top:6px;"><strong>Paket:</strong> ' + _fbEsc(o.packageNames || '') + '</div>' +
                    slotsHtml +
                    '<div style="margin-top:6px; font-weight:bold; color:#20C997;">Tutar: ' + ((o.total || 0).toLocaleString('tr-TR')) + ' ₺</div>' +
                    '<div style="display:flex; gap:8px; margin-top:10px;">' +
                        '<button class="btn btn-success" style="padding:7px 16px;" onclick="onaylaSiparis(\'' + x.id + '\')">' + _aik('tik') + 'Onayla</button>' +
                        '<button class="btn btn-danger" style="padding:7px 16px;" onclick="reddetSiparis(\'' + x.id + '\')">Reddet</button>' +
                    '</div>' +
                '</div>';
            });
            list.innerHTML = html;
        })
        .catch(function (e) { list.innerHTML = '<p style="color:#EF5350;">Yüklenemedi: ' + _fbEsc(e && e.message ? e.message : e) + '</p>'; });
}

function onaylaSiparis(orderId) {
    if (!confirm("Bu ödemeyi onaylayıp öğrencinin hesabına tanımlansın mı?")) return;
    var fs = firebase.firestore();
    var ref = fs.collection('siparisler').doc(orderId);
    ref.get().then(function (doc) {
        if (!doc.exists) { showCustomAlert("Sipariş bulunamadı."); return; }
        var o = doc.data();
        if (!o.uid) { showCustomAlert("Öğrenci kimliği bulunamadı, tanımlanamadı."); return; }
        var userRef = fs.collection('kullanicilar').doc(o.uid);
        var payload = {};
        if (o.type === 'offline' && Array.isArray(o.packageIds) && o.packageIds.length) {
            payload.packages = firebase.firestore.FieldValue.arrayUnion.apply(null, o.packageIds);
        } else if (o.type === 'online') {
            var lesson = {
                id: 'lesson_' + orderId,
                studentEmail: o.email || '',
                studentName: o.name || 'Öğrenci',
                package: o.packageNames || '',
                slots: o.slots || [],
                teacherId: o.teacherId || 'any',
                status: 'approved',
                approvedAt: new Date().toISOString()
            };
            payload.dersler = firebase.firestore.FieldValue.arrayUnion(lesson);
        }
        userRef.set(payload, { merge: true }).then(function () {
            return ref.update({ status: 'approved', approvedAt: firebase.firestore.FieldValue.serverTimestamp() });
        }).then(function () {
            showCustomAlert("Onaylandı. Öğrencinin hesabına tanımlandı.");
            loadPaymentOrders();
        }).catch(function (e) { showCustomAlert("Onaylanamadı: " + (e.message || e)); });
    }).catch(function (e) { showCustomAlert("Hata: " + (e.message || e)); });
}

function reddetSiparis(orderId) {
    if (!confirm("Bu ödeme talebini reddetmek istiyor musunuz?")) return;
    firebase.firestore().collection('siparisler').doc(orderId)
        .update({ status: 'rejected', rejectedAt: firebase.firestore.FieldValue.serverTimestamp() })
        .then(function () { showCustomAlert("Talep reddedildi."); loadPaymentOrders(); })
        .catch(function (e) { showCustomAlert("İşlem başarısız: " + (e.message || e)); });
}
window.loadPaymentOrders = loadPaymentOrders;
window.onaylaSiparis = onaylaSiparis;
window.reddetSiparis = reddetSiparis;

function openTeacherAppsModal() {
    document.getElementById('teacher-apps-modal').style.display = 'flex';
}

function closeTeacherAppsModal() {
    document.getElementById('teacher-apps-modal').style.display = 'none';
}

function renderAdminAllLessons() {
    const listContainer = document.getElementById('admin-all-lessons');
    if (!listContainer) return;

    let html = '';
    const allPending = appState.pendingLessons || [];
    const allApproved = appState.approvedLessons || [];

    if (allPending.length === 0 && allApproved.length === 0) {
        listContainer.innerHTML = "<p>Sistemde herhangi bir randevu kaydı bulunmuyor.</p>";
        return;
    }

    if (allPending.length > 0) {
        html += `<h4 style="color:#F39C12; margin-bottom: 10px; display:flex; align-items:center;">
                    <svg style="width:24px; height:24px; margin-right:8px; fill:#e74c3c;" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                    </svg>
                    Bekleyen Talepler (${allPending.length})
                 </h4>`;
        allPending.forEach(l => {
            const t = appState.teachers.find(teacher => teacher.id === l.requestedTeacherId);
            const teacherName = t ? t.name : (l.requestedTeacherId === 'any' ? 'Havuz (Herhangi Biri)' : 'Bilinmeyen');
            html += `
                <div class="glass-card" style="margin-bottom: 10px; border-left: 4px solid #F39C12; padding: 10px;">
                    <strong>Öğrenci:</strong> ${l.studentEmail} (${l.studentPhone})<br>
                    <strong>Paket:</strong> ${l.package}<br>
                    <strong>Tarih/Saat:</strong> ${l.slots.join(', ')}<br>
                    <strong>İstenen Öğretmen:</strong> ${teacherName}
                </div>
            `;
        });
    }

    if (allApproved.length > 0) {
        html += `<h4 style="color:#20C997; margin-top: 20px; margin-bottom: 10px;">Onaylanan / Aktif Dersler</h4>`;
        allApproved.forEach(l => {
            const t = appState.teachers.find(teacher => teacher.id === l.teacherId);
            const teacherName = t ? t.name : 'Bilinmeyen';
            html += `
                <div class="glass-card" style="margin-bottom: 10px; border-left: 4px solid #20C997; padding: 10px;">
                    <strong>Öğrenci:</strong> ${l.studentEmail} (${l.studentPhone})<br>
                    <strong>Paket:</strong> ${l.package}<br>
                    <strong>Tarih/Saat:</strong> ${l.slots.join(', ')}<br>
                    <strong>Onaylayan Öğretmen:</strong> ${teacherName}
                </div>
            `;
        });
    }

    listContainer.innerHTML = html;
}

window.selectTeacherEditorWeek = function(index, isAdmin) {
    if (appState.calendarWeeks[index].isPast) return;
    appState.selectedWeekIndex = index;
    if (isAdmin) {
        renderAdminTeacherScheduleEditor();
    } else {
        renderTeacherScheduleEditor();
    }
};

function getTeacherCalendarEditorHtml(teacherId, isAdmin) {
    if (!appState.calendarWeeks || appState.calendarWeeks.length === 0) {
        generate3MonthWeeks();
    }

    const monthsMap = [];
    appState.calendarWeeks.forEach((week, index) => {
        let lastMonth = monthsMap[monthsMap.length - 1];
        if (!lastMonth || lastMonth.name !== week.monthName) {
            monthsMap.push({ name: week.monthName, weeks: [{...week, index: index}] });
        } else {
            lastMonth.weeks.push({...week, index: index});
        }
    });

    let navHtml = `<div style="display: flex; justify-content: space-between; gap: 15px; overflow-x: auto; padding-bottom: 10px; margin-bottom: 15px; user-select: none;">`;
    monthsMap.forEach(m => {
        const isMonthActive = m.weeks.some(w => w.index === appState.selectedWeekIndex);
        const monthColor = isMonthActive ? '#F39C12' : '#1f5f99';
        const monthScale = isMonthActive ? 'scale(1.1)' : 'scale(1)';
        
        navHtml += `<div style="display: flex; flex: 1; flex-direction: column; align-items: center; min-width: 100px;">
            <div style="font-weight: bold; color: ${monthColor}; margin-bottom: 8px; font-size: 0.95rem; transform: ${monthScale}; transition: 0.2s;">${m.name}</div>
            <div style="display: flex; gap: 6px;">`;
            
        m.weeks.forEach(w => {
            const isSelected = appState.selectedWeekIndex === w.index;
            let bgColor = w.isPast ? '#e0e0e0' : (isSelected ? '#F39C12' : '#4facfe');
            let cursor = w.isPast ? 'not-allowed' : 'pointer';
            let opacity = w.isPast ? '0.5' : (isSelected ? '1' : '0.8');
            let clickAttr = w.isPast ? '' : `onclick="selectTeacherEditorWeek(${w.index}, ${isAdmin})"`;
            let transform = isSelected ? 'scale(1.15)' : 'scale(1)';
            
            navHtml += `<div style="width: 35px; height: 8px; border-radius: 4px; background: ${bgColor}; cursor: ${cursor}; opacity: ${opacity}; transform: ${transform}; transition: 0.2s; margin: 4px 0;" ${clickAttr} title="${w.isPast ? 'Geçmiş Hafta' : 'Haftayı Seç'}"></div>`;
        });
        
        navHtml += `</div></div>`;
    });
    navHtml += `</div>`;

    const groupsRaw = teacherSchedules[teacherId] || [];
    const currentWeek = appState.calendarWeeks[appState.selectedWeekIndex];
    
    const groups = currentWeek.days.map(dayObj => {
        const genericSchedule = groupsRaw.find(g => g.name === dayObj.dayName) || { startH: 9, endH: 17, data: {} };
        return {
            name: dayObj.dayName,
            dateString: dayObj.dateString,
            fullDateString: dayObj.fullDateString,
            dateObj: dayObj.dateObj,
            startH: genericSchedule.startH,
            endH: genericSchedule.endH,
            data: genericSchedule.data,
            slots: generateSlots(genericSchedule.startH, genericSchedule.endH)
        };
    });

    let html = '<p>Saatlerin üzerine tıklayarak <strong>Müsait</strong> veya <strong>Dolu</strong> olarak değiştirebilirsiniz. <br><small style="color:#777;">(Not: Yapacağınız değişiklikler öğretmenin genel haftalık şablonunu günceller.)</small></p>';
    html += navHtml;
    html += `
        <div style="display: flex; overflow-x: auto; gap: 15px; padding-bottom: 15px; margin-top: 15px;">
            ${groups.map(group => {
                const today = new Date();
                today.setHours(0,0,0,0);
                const isPastDay = group.dateObj < today;

                const slotsHtml = group.slots.map(s => {
                    const slotFullString = `${group.fullDateString} ${s.time}`;
                    let durumStr = group.data && group.data[s.time] ? group.data[s.time] : "musait";
                    
                    const bookedLesson = (appState.approvedLessons || []).find(l => l.teacherId === teacherId && l.slots.includes(slotFullString));
                    if (bookedLesson) {
                        durumStr = bookedLesson.studentName || "Öğrenci";
                    }

                    if (s.isBreak) return `<div class="slot break" style="margin-bottom: 8px;">${_aik('kahve')}${s.time}</div>`;
                    
                    const isDolu = durumStr !== "musait" || isPastDay || !!bookedLesson;
                    const cName = isPastDay ? "dolu" : (isDolu ? "dolu" : "musait");
                    const label = isPastDay ? "Geçmiş" : (isDolu ? (durumStr === "musait" ? "Dolu" : `Dolu (${durumStr})`) : "Müsait");
                    const icon = _aik(isPastDay ? 'kumsaati' : (isDolu ? 'carpi' : 'tik'));
                    
                    const isStudentBooked = !!bookedLesson;
                    const clickAttr = isPastDay ? '' : `onclick="toggleSlotStatus('${teacherId}', '${group.name}', '${s.time}', this, ${isStudentBooked})"`;
                    const cursor = isPastDay ? 'not-allowed' : 'pointer';
                    const opacity = isPastDay ? '0.5' : '1';
                    
                    return `<div class="slot ${cName}" ${clickAttr} style="cursor: ${cursor}; margin-bottom: 8px; opacity: ${opacity};">${icon} ${s.time}<br><small style="font-size:0.7rem;">${label}</small></div>`;
                }).join('');

                return `
                <div style="min-width: 140px; flex: 1; display: flex; flex-direction: column;">
                    <div class="day-title" style="text-align: center; margin-bottom: 10px; padding: 10px; background: #e3f2fd; border-radius: 8px; font-weight: bold; color: #1f5f99; border: 1px solid rgba(31, 95, 153, 0.1);">
                        ${group.dateString} <br>
                        <span style="font-size: 0.85rem; font-weight: normal;">${group.name}</span>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 5px;">
                        ${slotsHtml}
                    </div>
                </div>
                `;
            }).join('')}
        </div>
    `;
    
    return html;
}

/* ======================================================================
   TAKVİM DÜZENLEYİCİ — ÖĞRETMEN AÇILIR LİSTESİ      (06.10.2026)
   kullanicilar koleksiyonundan role 'teacher' veya 'admin' olanlar.
   Kimlik = Firestore belge kimliği (uid); takvimler zaten
   takvimler/{teacherId} altında tutuluyor, böylece gerçek hesapla
   eşleşiyor. Çevrimdışıyken eski DATA_OGRETMENLER dizisi yedek.
   ====================================================================== */
/* ======================================================================
   ADLARI DÜZELT  (06.10.2026)
   Öğretmen: "isim veya soyisimlerinin baş harflerini bazen küçük
   yazıyorlar, onları otomatik yapalım, kayıtlı olanları da düzeltelim."
   Yeni kayıtlarda düzeltme hesap/kayitalani.js'te; burası ESKİ kayıtlar
   için. Düzeltici aynı işlev (KidefKayit.adDuzelt), yani iki yer
   birbirinden ayrılmaz.
   Yazmadan önce ne değişeceğini örnekleriyle gösterip soruyor; toplu
   işlem 500'lük parçalara bölünüyor (Firestore sınırı).
   ====================================================================== */
function adminAdlariDuzelt() {
    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) {
        _abUyar('Bu işlem çevrimdışıyken yapılamaz.');
        return;
    }
    if (!window.KidefKayit || typeof KidefKayit.adDuzelt !== 'function') {
        _abUyar('Ad düzeltici yüklenmemiş (hesap/kayitalani.js).');
        return;
    }
    var db = firebase.firestore();
    _abUyar('Kayıtlar taranıyor…');
    db.collection('kullanicilar').get().then(function (snap) {
        var degisecek = [];
        snap.forEach(function (d) {
            var v = d.data() || {};
            var eski = v.name;
            if (!eski || eski === 'Belirtilmedi') return;
            var yeni = KidefKayit.adDuzelt(eski);
            if (yeni && yeni !== eski) degisecek.push({ id: d.id, eski: eski, yeni: yeni });
        });
        if (!degisecek.length) {
            _abUyar('Düzeltilecek ad yok — hepsi zaten doğru yazılmış.');
            return;
        }
        var ornek = degisecek.slice(0, 10).map(function (x) {
            return '• ' + x.eski + '  →  ' + x.yeni;
        }).join('\n');
        var soru = degisecek.length + ' kaydın adı düzeltilecek:\n\n' + ornek +
            (degisecek.length > 10 ? '\n… ve ' + (degisecek.length - 10) + ' tane daha' : '') +
            '\n\nDevam edilsin mi?';
        _abSor(soru, function () {
            /* Firestore toplu işlemi en çok 500 yazma alır. */
            var parcalar = [], i;
            for (i = 0; i < degisecek.length; i += 450) parcalar.push(degisecek.slice(i, i + 450));
            var sira = Promise.resolve();
            parcalar.forEach(function (p) {
                sira = sira.then(function () {
                    var toplu = db.batch();
                    p.forEach(function (x) {
                        toplu.update(db.collection('kullanicilar').doc(x.id), { name: x.yeni });
                    });
                    return toplu.commit();
                });
            });
            sira.then(function () {
                _abUyar(degisecek.length + ' kaydın adı düzeltildi.');
                try { renderAdminTeacherList(); } catch (e) { }
                try { adminTakvimOgretmenDoldur(); } catch (e) { }
            }).catch(function (e) {
                _abUyar('Yazılamadı: ' + (e && (e.code || e.message)));
            });
        });
    }).catch(function (e) {
        _abUyar('Kayıtlar okunamadı: ' + (e && (e.code || e.message)));
    });
}
window.adminAdlariDuzelt = adminAdlariDuzelt;

function adminTakvimOgretmenDoldur() {
    var sec = document.getElementById('admin-teacher-edit-select');
    if (!sec) return;
    var secili = sec.value;
    var duzenleyici = document.getElementById('admin-teacher-schedule-editor');

    function bas(liste) {
        if (!liste.length) {
            sec.innerHTML = '<option value="">Kayıtlı öğretmen yok</option>';
            if (duzenleyici) {
                duzenleyici.innerHTML = '<p style="color:#7f8c8d;">Takvim açmak için önce ' +
                    'bir öğretmen kaydı gerekiyor. Öğretmen siteye kayıt olup onaylandığında ' +
                    'burada görünür.</p>';
            }
            return;
        }
        sec.innerHTML = liste.map(function (t) {
            var etiket = t.ad || t.email || t.id;
            if (t.ad && t.email) etiket += ' — ' + t.email;
            if (t.onay === 'bekliyor') etiket += '  (onay bekliyor)';
            else if (t.onay === 'reddedildi') etiket += '  (onaylı değil)';
            return '<option value="' + _fbEsc(t.id) + '">' + _fbEsc(etiket) + '</option>';
        }).join('');
        /* Liste yenilenince seçili öğretmen kaybolmasın. */
        if (secili && liste.some(function (t) { return t.id === secili; })) sec.value = secili;
        renderAdminTeacherScheduleEditor();
    }

    /* Çevrimdışı yedek: eski sabit dizi. */
    var yedek = (appState.teachers || []).map(function (t) {
        return { id: t.id, ad: t.name || '', email: t.email || '', onay: '' };
    });

    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) {
        bas(yedek);
        return;
    }

    sec.innerHTML = '<option value="">Yükleniyor…</option>';
    /* Koleksiyon tek seferde okunup JS'te süzülüyor: 'in' sorgusu eski
       SDK'da ya da dizin eksikken patlayabiliyor, burada o risk yok. */
    firebase.firestore().collection('kullanicilar').get()
        .then(function (snap) {
            var l = [];
            snap.forEach(function (d) {
                var v = d.data() || {};
                if (v.role !== 'teacher' && v.role !== 'admin') return;
                l.push({
                    id: d.id,
                    ad: (v.name && v.name !== 'Belirtilmedi') ? v.name : '',
                    email: v.email || '',
                    onay: v.ogretmenOnay || ''
                });
            });
            l.sort(function (a, b) {
                return String(a.ad || a.email || '').localeCompare(String(b.ad || b.email || ''), 'tr');
            });
            bas(l);
        })
        .catch(function (e) {
            try { console.warn('takvim öğretmen listesi okunamadı:', e && (e.code || e.message)); } catch (x) { }
            bas(yedek);
        });
}
window.adminTakvimOgretmenDoldur = adminTakvimOgretmenDoldur;

function renderAdminTeacherScheduleEditor() {
    /* 19.10.2026: takvim düzenleyici ayrı akordiyon değil; öğretmen
       penceresinin "Takvim" sekmesinde (hesap/ogretmen-detay.js). Hafta
       değiştirince buraya gelinir — pencere açıksa oraya çizilir. */
    const kutu = document.getElementById('ogd-takvim');
    if (kutu && kutu.getAttribute('data-uid')) {
        kutu.innerHTML = getTeacherCalendarEditorHtml(kutu.getAttribute('data-uid'), true);
        return;
    }
    const editor = document.getElementById('admin-teacher-schedule-editor');
    if (!editor) return;
    const teacherId = document.getElementById('admin-teacher-edit-select').value;
    if (!teacherId) return editor.innerHTML = "<p>Lütfen seçin.</p>";

    editor.innerHTML = getTeacherCalendarEditorHtml(teacherId, true);
}

function renderTeacherApplications() {
    const listContainer = document.getElementById('admin-teacher-applications-modal');
    if (!listContainer) return;

    appState.teacherApplications = appState.teacherApplications || [];
    
    if (appState.teacherApplications.length === 0) {
        listContainer.innerHTML = "<p>Bekleyen başvuru bulunmuyor.</p>";
        return;
    }

    let html = '';
    appState.teacherApplications.forEach(app => {
        html += `
            <div class="glass-card" style="margin-bottom: 15px; border-left: 4px solid #F39C12;">
                <p><strong>E-posta:</strong> ${app.email}</p>
                <p><strong>Telefon:</strong> <a href="tel:${app.phone}" style="color: #F39C12;">${app.phone}</a></p>
                <p><strong>Yüklenen Belge:</strong> <span style="background: #e9ecef; padding: 2px 5px; border-radius: 4px;">${app.documentName}</span></p>
                <div style="background: rgba(0,0,0,0.05); padding: 10px; border-radius: 8px; margin: 10px 0;">
                    <strong>Özgeçmiş / Motivasyon:</strong><br>
                    <span style="white-space: pre-wrap;">${app.cv}</span>
                </div>
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <button class="btn btn-success" onclick="approveTeacherApplication('${app.id}')">Onayla ve Ekle</button>
                    <button class="btn btn-danger" onclick="rejectTeacherApplication('${app.id}')">Reddet</button>
                </div>
            </div>
        `;
    });
    listContainer.innerHTML = html;
}

function approveTeacherApplication(appId) {
    const appIndex = appState.teacherApplications.findIndex(a => a.id === appId);
    if (appIndex === -1) return;
    const app = appState.teacherApplications[appIndex];
    
    const newId = 'hoca_' + Math.floor(Math.random() * 10000);
    const namePrefix = app.email.split('@')[0];
    
    appState.teachers.push({
        id: newId,
        name: `Eğitmen ${namePrefix} (Yeni)`,
        phone: app.phone,
        email: app.email,
        password: app.password,
        cv: app.cv || 'Belirtilmedi',
        documentName: app.documentName || 'Yok'
    });
    
    teacherSchedules[newId] = (typeof createDefaultSchedule === 'function') ? createDefaultSchedule() : [];   /* getDefaultSchedule hiç yoktu: onay hata verip kaydedilmiyordu (08.12.2026) */
    
    appState.teacherApplications.splice(appIndex, 1);
    saveTeachers();
    
    renderTeacherApplications();
    renderAdminTeacherList();
    refreshTeacherSelect();
    showCustomAlert("Öğretmen başvurusu onaylandı ve sisteme eklendi! Bilgileri tablodan düzenleyebilirsiniz.");
}

async function rejectTeacherApplication(appId) {
    if (await showCustomConfirm("Bu başvuruyu reddetmek istediğinize emin misiniz?")) {
        appState.teacherApplications = appState.teacherApplications.filter(a => a.id !== appId);
        saveTeachers();
        renderTeacherApplications();
    }
}

/* OKUMA AZALT (27.10.2026): panel listelerinin önbelleği — kaynak 'onbellek' ise ve
   kayıt 10 dk'dan tazeyse Firestore'a gidilmez. Kayıt değiştiren işlemler kaynaksız
   çağırır (taze okur, önbelleği yeniler). */
var _abOnbellek = {}, AB_TTL = 10 * 60e3;
function _abSnap(ad, sorgu, onbellek) {
    var c = _abOnbellek[ad];
    if (onbellek && c && Date.now() - c.t < AB_TTL) return Promise.resolve(c.snap);
    return sorgu().then(function (snap) {
        var docs = [];
        snap.forEach(function (d) { docs.push({ id: d.id, v: d.data() || {} }); });
        var sahte = {
            size: docs.length, empty: !docs.length,
            forEach: function (f) { docs.forEach(function (x) { f({ id: x.id, exists: true, data: function () { return x.v; } }); }); }
        };
        _abOnbellek[ad] = { t: Date.now(), snap: sahte };
        return sahte;
    });
}
/* ==========================================================================
   ÖĞRENCİ LİSTESİ AYRINTILI (05.11.2026) — yönetici: "öğrenciler kısmını öğretmenler kısmındaki
   benzer şekilde daha detaylı bilgi içeren bi hale getirelim, öğretmenler sekmesinin altında olsun
   … öğrencilerin hangi öğretmene bağlı olduğu, siteyi ne kadar kullandığı gibi detaylar".
   · «👨‍🏫 Öğretmenler» bölümünün içinde, öğretmen listesinin altında (#admin-ogrenci-liste).
   · Okuma: kullanicilar ('ogrenci' önbelleği — «öğretmen olabilecek öğrenciler» ile ortak; rolü
     student ya da hiç yazılmamış hesaplar) + ogrenciBaglari ('bag' önbelleği). İkisi de 10 dk
     saklanır; ek sorgu yok. Öğretmen adları aynı kullanicilar okumasından (role teacher/admin),
     yoksa bağdaki ogretmenAd. Bağ: onaylı ya da bekliyor sayılır; kopuk / red bağ yok demektir.
   · Büyük sayılar: öğrenci · öğretmene bağlı (onaylı bağı var) · onay bekliyor · bağlı değil;
     Σ süre · son 7 günde giren · kullanım kaydı yok. Üstteki sayaç kutusuna da öğrenci sayısı
     bildirilir (_ogsBildirOgr).
   · Kart: ad, bağ rozeti, e-posta, bağlı öğretmen + seviye/sınıf, toplam süre · gün · son görülme,
     kayıt tarihi (kayıt sıralamasında). Karta basınca öğrenci penceresi (openStudentCard).
   · Arama: ad, e-posta, telefon, öğretmen adı, sınıf. Süzgeç: Hepsi · Bağlı · Onay bekleyen ·
     Bağlı değil · Son 7 gün; öğretmen seçimi (yalnız o öğretmenin öğrencileri).
   · Sıralama (hatırlanır, kidef_aos_sira): A→Z (harf başlıkları) · En çok kullanan · Son kullanan ·
     Kayıt tarihi (ay başlıkları) · Öğretmen (öğretmen başlıkları; bağsızlar en sonda).
   ========================================================================== */
var _aos = { L: [], veri: {}, ogt: {}, suzgec: 'hepsi', ogtSec: '', bagYok: false,
             sira: (function () { try { var v = localStorage.getItem('kidef_aos_sira'); return /^(ad|sure|son|kayit|ogretmen|destek)$/.test(v || '') ? v : 'ad'; } catch (e) { return 'ad'; } })() };

function renderAdminStudentList(kaynak) {
    var kap = document.getElementById('admin-student-list');
    if (!kap) return;
    if (window.KidefOgretmenDetay && KidefOgretmenDetay.stil) KidefOgretmenDetay.stil();
    _ogtStil();

    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) {
        /* Firebase yok (yerel deneme): tarayıcıdaki mockUsers */
        var users = {};
        try { users = JSON.parse(localStorage.getItem('mockUsers') || '{}'); } catch (e) { }
        _aosHazirla(kap, Object.keys(users).map(function (k) {
            var v = users[k] || {}; v._docId = v._docId || k; v.email = v.email || k; return v;
        }), null, {});
        return;
    }
    kap.innerHTML = '<p style="color:#7f8c8d;">Yükleniyor…</p>';
    var D = firebase.firestore(), onb = kaynak === 'onbellek';
    Promise.all([
        _abSnap('ogrenci', function () { return D.collection('kullanicilar').get(); }, onb),
        _abSnap('bag', function () { return D.collection('ogrenciBaglari').get(); }, onb).then(null, function () { return null; })
    ]).then(function (r) {
        var L = [], ogtAd = {}, ogtSinif = {};
        r[0].forEach(function (d) {
            var v = d.data() || {};
            if (v.role === 'teacher' || v.role === 'admin') {
                ogtAd[d.id] = _abAd(v, d.id);
                ogtSinif[d.id] = _abSiniflar(v);         /* SINIF SEÇİMİ (05.11.2026): yönetici onayı için sınıf listesi */
                return;
            }
            if (v.role && v.role !== 'student') return;
            v._docId = d.id;
            L.push(v);
        });
        _aosHazirla(kap, L, r[1], ogtAd, ogtSinif);
    }).catch(function (e) {
        kap.innerHTML = '<p style="color:#EF5350;">' + _fbEsc(_abHataMetni(e)) + '</p>' +
            '<button class="btn" onclick="renderAdminStudentList()" style="margin-top:10px; font-size:.9rem;">' + _aik('yenile') + 'Yenile</button>';
    });
}

/* bağ belgeleri → { öğrenciUid: [{ogt, ad, durum, seviye, sinif, t}] }  (null: okunamadı) */
function _aosBaglar(snap, ogtAd) {
    if (!snap) return null;
    var B = {};
    snap.forEach(function (d) {
        var v = d.data() || {}, p = String(d.id).split('__');
        var ogr = v.uid || p[0], ogt = v.ogretmenUid || (p.length > 1 ? p[1] : '');
        var durum = v.durum === 'onayli' ? 'onayli' : (v.durum === 'bekliyor' ? 'bekliyor' : '');
        if (!ogr || !ogt || !durum) return;                                  /* kopuk / red: bağ yok */
        var L = B[ogr] = B[ogr] || [], i;
        var yeni = { ogt: ogt, ad: String(ogtAd[ogt] || v.ogretmenAd || '').trim(), durum: durum,
                     seviye: String(v.seviyeAd || ''), sinif: String(v.sinifAd || ''),
                     t: _aogTms(v.onayTarih) || _aogTms(v.istekTarih) || _aogTms(v.guncelleme) || 0,
                     /* SINIF SEÇİMİ (05.11.2026): bekleyen istekte önerilen sınıf, kim önerdi, yönetici onayı */
                     id: String(d.id), doc: v, satirVar: !!(v.lId && v.cId && v.tur !== 'ogretmen'),
                     onerilenLId: _aoyOneri(v) ? String(v.onerilenLId) : '', onerilenCId: _aoyOneri(v) ? String(v.onerilenCId) : '',
                     onerilenAd: _aoyOneri(v) ? String(v.onerilenAd || '') : '', onerenOgrenci: !!v.onerenOgrenci,
                     /* SINIF TAZELİĞİ (08.11.2026): eskimiş onay ve onunla yazılmış öneri sayılmaz */
                     yoneticiOnay: _aoyOnayGecerli(v), yoneticiTanimli: !!v.yoneticiTanimli };
        if (!yeni.ad) yeni.ad = '(öğretmen ' + String(ogt).slice(0, 6) + '…)';
        for (i = 0; i < L.length; i++) if (L[i].ogt === ogt) break;          /* eski tek kimlikli + yeni belge: onaylı olan kalır */
        if (i < L.length) { if (yeni.durum === 'onayli' && L[i].durum !== 'onayli') L[i] = yeni; }
        else L.push(yeni);
    });
    return B;
}
function _aosGunAd(ms) {
    var t = new Date(ms), a = t.getMonth() + 1, g = t.getDate();
    return t.getFullYear() + '-' + (a < 10 ? '0' : '') + a + '-' + (g < 10 ? '0' : '') + g;
}
/* son 7 günün toplamı (kullanim.gun) */
function _aosHaftaSn(gun, simdi) {
    var top = 0;
    for (var i = 0; i < 7; i++) top += +gun[_aosGunAd(simdi - i * 86400000)] || 0;
    return top;
}
/* sonGoruldu yoksa: sitede görüldüğü son gün */
function _aosSonGun(gun) {
    var k = Object.keys(gun || {}).sort(), s = k[k.length - 1];
    if (!s) return 0;
    var p = s.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]).getTime() || 0;
}
function _aosHazirla(kap, L, bagSnap, ogtAd, ogtSinif) {
    _aos.ogtSinif = ogtSinif || {};
    var B = _aosBaglar(bagSnap, ogtAd), simdi = Date.now(), hafta = simdi - 7 * 86400000;
    var veri = {}, liste = [], ogtler = {};
    L.forEach(function (v) {
        var uid = String(v._docId), kul = v.kullanim || {}, gun = kul.gun || {};
        var baglar = ((B && B[uid]) || []).slice().sort(function (a, b) {
            return ((a.durum === 'onayli' ? 0 : 1) - (b.durum === 'onayli' ? 0 : 1)) || a.ad.localeCompare(b.ad, 'tr');
        });
        var durum = !B ? 'bilinmiyor'
                  : (baglar.some(function (b) { return b.durum === 'onayli'; }) ? 'bagli' : (baglar.length ? 'bekliyor' : 'bagsiz'));
        var son = _aogTms(kul.sonGoruldu) || _aosSonGun(gun);
        var o = { uid: uid, ad: (v.name && v.name !== 'Belirtilmedi') ? String(v.name).trim() : '',
                  email: String(v.email || ''), tel: String(v.phone || ''), meslek: String(v.meslek || v.profession || ''),
                  cinsiyet: String(v.cinsiyet || ''), anket: v.anket || null,
                  paket: Array.isArray(v.packages) ? v.packages.length : 0,
                  sure: +kul.toplamSn || 0, son: son, gun: Object.keys(gun).length, hafta: _aosHaftaSn(gun, simdi),
                  alan: kul.alan || {}, oturum: +kul.oturum || 0, kayit: _aogKayitMs(v),
                  gunSn: son ? (+gun[_aosGunAd(son)] || 0) : 0,                    /* GÜNLÜK KULLANIM (26.11.2026): son kullanım günündeki süre */
                  baglar: baglar, durum: durum, aktif: !!son && son >= hafta, doc: v };
        baglar.forEach(function (b) {
            var t = ogtler[b.ogt] = ogtler[b.ogt] || { ad: b.ad, n: 0, bek: 0 };
            if (b.durum === 'onayli') t.n++; else t.bek++;
        });
        veri[uid] = o; liste.push(o);
    });
    _aos.L = liste; _aos.veri = veri; _aos.ogt = ogtler; _aos.bagYok = !B;
    window._adminStudentsData = veri;
    /* üstteki sayaç kutusu: liste okunduğu anın öğrenci sayısı */
    if (typeof _ogsBildirOgr === 'function') _ogsBildirOgr(liste.length, (_abOnbellek.ogrenci && _abOnbellek.ogrenci.t) || Date.now());
    _aosCiz(kap);
}
function _aosAttr(t) { return _fbEsc(t).replace(/"/g, '&quot;'); }
function _aosRozet(durum) {
    var r = durum === 'bagli' ? { renk: '#1E8449', zemin: '#E8F6EF', ad: 'Bağlı' }
          : (durum === 'bekliyor' ? { renk: '#B5670A', zemin: '#FEF3E2', ad: 'Bekliyor' }
          : (durum === 'bagsiz' ? { renk: '#7f8c8d', zemin: '#EDF1F7', ad: 'Bağlı değil' } : null));
    if (!r) return '';
    return '<span class="aos-rozet" style="display:inline-block; padding:3px 10px; border-radius:999px; font-size:.78rem; font-weight:700; color:' +
           r.renk + '; background:' + r.zemin + ';">' + r.ad + '</span>';
}
/* MADDE MADDE (04.12.2026) — yönetici: "her öğretmenin öğrenci sınıf saat oturum vs bilgileri madde madde olsun, öğrencilerle
   ilgili bilgiler de benzer şekilde". Öğrenci kartında öğretmen, sınıf, bekleyen onay, süre, gün ve son görülme ayrı
   maddeler (eskiden iki satırda «·» ile yan yanaydı). */
function _aosMaddeler(o) {
    var M = [];
    if (_aos.bagYok) M.push(_aogMadde('bag', '<i>bağ bilgisi okunamadı</i>', 'soluk'));
    else if (!o.baglar.length) M.push(_aogMadde('bag', 'öğretmene bağlı değil', 'soluk'));
    else {
        var b = o.baglar[0], yer = b.seviye + (b.sinif ? ' / ' + b.sinif : '');
        M.push(_aogMadde('ogretmen', '<b>' + _fbEsc(b.ad) + '</b>' + (o.baglar.length > 1 ? ' <small>+' + (o.baglar.length - 1) + ' öğretmen</small>' : '')));
        /* SINIF SEÇİMİ (05.11.2026): bekleyen istekte önerilen sınıf ve yönetici onayı */
        if (yer) M.push(_aogMadde('sinif', _fbEsc(yer)));
        else if (b.durum === 'bekliyor' && b.onerilenAd) M.push(_aogMadde('sinif', '<i>' + _fbEsc(b.onerilenAd) + '</i>'));
        if (b.durum === 'bekliyor') M.push(_aogMadde('kumsaati', 'onay bekliyor' + (b.yoneticiOnay ? ' · <i>yönetici onayladı</i>' : '')));
    }
    if (o.sure) M.push(_aogMadde('saat', 'sitede <b>' + _sureBicim(o.sure) + '</b>'));
    if (o.gun) M.push(_aogMadde('takvim', '<b>' + o.gun + '</b> gün girdi'));
    if (o.son) M.push(_aogMadde('goz', 'son görülme ' + _aogGun(o.son)));
    if (!o.sure && !o.gun && !o.son) M.push(_aogMadde('saat', 'kullanım kaydı yok', 'soluk'));
    return M;
}
function _aosKart(o) {
    var ton = (window.KidefOgretmenDetay && KidefOgretmenDetay.renkTonu) ? KidefOgretmenDetay.renkTonu(o.uid) : 160;
    var harf = (window.KidefOgretmenDetay && KidefOgretmenDetay.basHarf) ? KidefOgretmenDetay.basHarf(o.ad, o.email)
             : (o.ad || o.email || '?').charAt(0).toLocaleUpperCase('tr-TR');
    var ara = (o.ad + ' ' + o.email + ' ' + o.tel + ' ' +
               o.baglar.map(function (b) { return b.ad + ' ' + b.seviye + ' ' + b.sinif; }).join(' ')).toLocaleLowerCase('tr-TR');
    /* isimsizler en sonda, «#» başlığı altında (U+FFFF her harften sonra dizilir) */
    var siraAd = o.ad ? o.ad.toLocaleLowerCase('tr-TR') : ('￿' + o.email.toLocaleLowerCase('tr-TR'));
    var ilkOgt = o.baglar.length ? o.baglar[0].ad : '';          /* «Öğretmen» sıralamasının başlığı */
    return '<button type="button" class="aog-kart aos-kart" data-aos-ara="' + _aosAttr(ara) + '" data-aos-durum="' + o.durum + '"' +
        ' data-aos-ad="' + _aosAttr(siraAd) + '" data-aos-sure="' + o.sure + '" data-aos-son="' + o.son + '" data-aos-kayit="' + o.kayit + '"' +
        ' data-aos-hafta="' + (o.aktif ? 1 : 0) + '" data-aos-ogt=" ' + _aosAttr(o.baglar.map(function (b) { return b.ogt; }).join(' ')) + ' "' +
        ' data-aos-ogtad="' + _aosAttr(ilkOgt) + '"' +
        ' data-aos-uid="' + _aosAttr(o.uid) + '"' +                               /* GÜNLÜK KULLANIM (26.11.2026) */
        ' onclick="openStudentCard(\'' + encodeURIComponent(o.uid) + '\')" title="Öğrenci bilgileri ve düzenleme">' +
          '<span class="aog-avatar" style="background:hsl(' + ton + ',60%,92%); color:hsl(' + ton + ',40%,30%);">' + _fbEsc(harf) + '</span>' +
          '<span class="aog-govde">' +
            '<span class="aog-ust"><span class="aog-ad">' + _fbEsc(o.ad || '(isim yok)') + '</span>' + _aosRozet(o.durum) +
              (window.KidefEngel ? KidefEngel.rozetHtml(o.uid, o.doc && o.doc.engel) : '') + '</span>' +          /* HESAP ENGELİ (04.12.2026) */
            '<span class="aog-eposta">' + _fbEsc(o.email || '—') + '</span>' +
            '<span class="aog-alt aog-mad">' + _aosMaddeler(o).join('') +                     /* MADDE MADDE (04.12.2026) */
              '<span data-ads-madde></span>' +                                                 /* DESTEK SÜZGECİ (30.12.2026) */
              _aogMadde('takvim', o.kayit ? 'kayıt ' + _aogGun(o.kayit) : 'kayıt tarihi yok', 'aog-kayit') +
              (o.gunSn ? _aogMadde('saat', 'o gün <b>' + _sureBicim(o.gunSn) + '</b>', 'aog-gunsure') : '<span class="aog-gunsure"></span>') +
            '</span>' +
          '</span>' +
          '<span class="aog-ok" aria-hidden="true">›</span>' +
        '</button>';
}
function _aosCiz(kap) {
    var L = _aos.L;
    if (!L.length) {
        kap.innerHTML = '<p style="color:#7f8c8d;">Kayıtlı öğrenci yok.</p>' +
            '<button class="btn" onclick="renderAdminStudentList()" style="margin-top:10px; font-size:.9rem;">' + _aik('yenile') + 'Yenile</button>';
        return;
    }
    var s = { bagli: 0, bekliyor: 0, bagsiz: 0, hafta: 0, hic: 0, sure: 0 };
    L.forEach(function (o) {
        if (o.durum === 'bagli') s.bagli++; else if (o.durum === 'bekliyor') s.bekliyor++; else if (o.durum === 'bagsiz') s.bagsiz++;
        if (o.aktif) s.hafta++;
        if (!o.sure) s.hic++;
        s.sure += o.sure;
    });
    var suz = function (id, yazi) {
        return '<button type="button" class="aog-suz' + (_aos.suzgec === id ? ' sec' : '') + '" data-aos-suz="' + id + '"' +
               ' onclick="adminOgrenciSuz(\'' + id + '\')">' + yazi + '</button>';
    };
    var sira = function (id, yazi, ip) {
        return '<button type="button" class="aog-suz aog-sir' + (_aos.sira === id ? ' sec' : '') + '" data-aos-sira="' + id + '" title="' + ip + '"' +
               ' onclick="adminOgrenciSirala(\'' + id + '\')">' + yazi + '</button>';
    };
    var ogtler = Object.keys(_aos.ogt).map(function (u) { return { uid: u, ad: _aos.ogt[u].ad, n: _aos.ogt[u].n, bek: _aos.ogt[u].bek }; })
        .sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); });
    var ogtOpt = '<option value="">Öğretmen: hepsi</option>' + ogtler.map(function (t) {
        return '<option value="' + _aosAttr(t.uid) + '"' + (_aos.ogtSec === t.uid ? ' selected' : '') + '>' + _fbEsc(t.ad) +
               ' (' + t.n + (t.bek ? ' + ' + t.bek + ' bekleyen' : '') + ')</option>';
    }).join('');
    kap.innerHTML =
        /* BÜYÜK SAYILAR — öğretmen listesindeki gibi */
        '<div class="aog-sayilar">' +
          '<span class="aog-sayi ana"><b>' + L.length + '</b><small>öğrenci</small></span>' +
          (_aos.bagYok
            ? '<span class="aog-sayi sifir" title="ogrenciBaglari okunamadı"><b>?</b><small>bağ bilgisi yok</small></span>'
            : '<span class="aog-sayi ok' + (s.bagli ? '' : ' sifir') + '"><b>' + s.bagli + '</b><small>öğretmene bağlı</small></span>' +
              '<span class="aog-sayi bek' + (s.bekliyor ? '' : ' sifir') + '"><b>' + s.bekliyor + '</b><small>onay bekliyor</small></span>' +
              '<span class="aog-sayi gri' + (s.bagsiz ? '' : ' sifir') + '"><b>' + s.bagsiz + '</b><small>bağlı değil</small></span>') +
          '<span class="aog-sayi-ek">Σ ' + _sureBicim(s.sure) + ' · son 7 günde ' + s.hafta + ' · kullanım kaydı yok ' + s.hic + '</span>' +
          '<button class="btn" onclick="renderAdminStudentList()" style="margin-inline-start:auto; align-self:center; font-size:.85rem;">' + _aik('yenile') + 'Yenile</button>' +
        '</div>' +
        /* SÜZGEÇLER KOMPAKT (08.12.2026): tek satır [arama] [Süzgeç] [Sırala]; çipler açılır panelde */
        '<div class="aog-ara aog-kompakt">' +
          '<input type="search" id="aosAra" placeholder="Ad, e-posta, telefon, öğretmen ya da sınıf ara…" oninput="adminOgrenciSuz()">' +
          _aogkTus('suz') + _aogkTus('sir') +
        '</div>' +
        '<div class="aogk-etkin"></div>' +
        '<div class="aogk-panel" data-aogk-panel="suz" hidden>' +
          '<div class="aogk-grup" data-ad="Durum"><span class="aogk-etiket">Durum</span>' +
            suz('hepsi', 'Hepsi') + suz('bagli', 'Bağlı') + suz('bekliyor', 'Onay bekleyen') + suz('bagsiz', 'Bağlı değil') + suz('hafta', 'Son 7 gün') +
            suz('ayniad', _aik('ogrenci') + 'Aynı ad, farklı e-posta' + (function () { var n = _ayniAdSay('#aosGrid .aos-kart');
                return ' <small data-ayni-say>(' + (n || Object.keys(_ayniAdKume()).filter(function (u) { return _aos.L.some(function (o) { return o.uid === u; }); }).length) + ')</small>'; })()) + '</div>' +
          (ogtler.length ? '<div class="aogk-grup" data-ad="Öğretmen"><span class="aogk-etiket">Öğretmen</span>' +
            '<select id="aosOgt" class="aos-ogt" onchange="adminOgrenciSuz()" title="Yalnız seçilen öğretmenin öğrencileri">' + ogtOpt + '</select></div>' : '') +
          _adsPanel('aos') +                                 /* DESTEK SÜZGECİ (30.12.2026) */
        '</div>' +
        '<div class="aogk-panel" data-aogk-panel="sir" hidden>' +
          '<div class="aogk-grup"><span class="aogk-etiket">Sırala</span>' +
            sira('ad', 'A → Z', 'Ada göre, baş harf başlıklarıyla') +
            sira('sure', 'En çok kullanan', 'Sitede geçirilen toplam süreye göre, çoktan aza') +
            sira('son', 'Son kullanan', 'Son görülme tarihine göre, yeniden eskiye') +
            sira('kayit', 'Kayıt tarihi', 'Kayıt tarihine göre, yeniden eskiye (ay başlıklarıyla)') +
            sira('ogretmen', 'Öğretmen', 'Bağlı olduğu öğretmene göre (öğretmen başlıklarıyla; bağsızlar en sonda)') +
            sira('destek', 'En çok destek', 'Onaylı desteklerin toplamına göre, çoktan aza') + '</div>' +
        '</div>' +
        '<div id="aosOzet"></div>' +                       /* SIRALAMA ÖZETİ (24.12.2026) */
        '<div class="aog-grid" id="aosGrid">' + L.map(_aosKart).join('') +
          '<p class="aog-bos" id="aosBos" style="display:none;">Bu süzgece uyan öğrenci yok.</p></div>';
    adminOgrenciSirala();
    adminDestekTazele();                                       /* DESTEK SÜZGECİ (30.12.2026) */
}

/* SÜZGEÇLER KOMPAKT (08.12.2026) — araç satırındaki «Süzgeç» ve «Sırala» tuşları, açılır paneller, etkin süzgeç çipleri.
   Öğretmen (#admin-teacher-list) ve öğrenci (#admin-student-list) listesinde ortak. */
function _aogkTus(tur) {
    var ok = '<svg class="aogk-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (tur === 'suz') return '<button type="button" class="aogk-tus" data-aogk="suz" aria-expanded="false" onclick="_aogkAc(this)">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16l-6.2 7.4V18l-3.6 2v-7.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' +
        '<span>Süzgeç</span><b class="aogk-say"></b>' + ok + '</button>';
    return '<button type="button" class="aogk-tus" data-aogk="sir" aria-expanded="false" onclick="_aogkAc(this)">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<span class="aogk-sira-ad">Sırala:</span><b class="aogk-sira"></b>' + ok + '</button>';
}
function _aogkKok(el) { return el && el.closest ? el.closest('#admin-teacher-list, #admin-student-list') : null; }
function _aogkKapat(kok, tur) {
    if (!kok) return;
    [].forEach.call(kok.querySelectorAll('[data-aogk-panel]'), function (p) { if (!tur || p.getAttribute('data-aogk-panel') === tur) p.hidden = true; });
    [].forEach.call(kok.querySelectorAll('.aogk-tus'), function (b) {
        if (!tur || b.getAttribute('data-aogk') === tur) { b.classList.remove('acik'); b.setAttribute('aria-expanded', 'false'); }
    });
}
window._aogkAc = function (b) {
    var kok = _aogkKok(b); if (!kok) return;
    var tur = b.getAttribute('data-aogk'), p = kok.querySelector('[data-aogk-panel="' + tur + '"]');
    if (!p) return;
    var ac = p.hidden;
    _aogkKapat(kok);                                   /* akordiyon: biri açılınca öbürü kapanır */
    if (ac) { p.hidden = false; b.classList.add('acik'); b.setAttribute('aria-expanded', 'true'); }
};
/* SEÇİNCE İSİMLER GÖRÜNSÜN (30.12.2026) — Geylani: "destek verenlere basınca isimler çıkmıyor": açık panel uzun olduğu için
   kartlar listenin kaydırma kutusunun altında kalıyordu. Süzgeç panelinde bir şey seçilince panel kapanır, liste arama satırından
   başlar; altında seçilen süzgeç, özet ve isimler durur. «Hepsi» paneli kapatmaz. */
function _aogkSonuc(e) {
    var t = e.target, p = t && t.closest ? t.closest('[data-aogk-panel="suz"]') : null, kok = _aogkKok(p);
    if (!kok) return;
    if (e.type === 'change') { if (t.tagName !== 'SELECT' || !t.value) return; }
    else {
        t = t.closest('.aog-suz');
        if (!t || p.hidden || t === t.parentNode.querySelector('.aog-suz')) return;      /* ilk çip: Hepsi */
    }
    _aogkKapat(kok);
    var ara = kok.querySelector('.aog-kompakt'); if (!ara) return;
    kok.scrollTop += ara.getBoundingClientRect().top - kok.getBoundingClientRect().top - 4;
    if (ara.getBoundingClientRect().top < 80) { ara.style.scrollMarginTop = '90px'; ara.scrollIntoView({ block: 'start' }); }
}
document.addEventListener('click', _aogkSonuc);
document.addEventListener('change', _aogkSonuc);
/* tuşlardaki özetler: süzgeç sayısı, seçili sıralama; etkin süzgeçler satırın altında çip (× ile kaldırılır) */
function _aogkTazele(kokId) {
    var kok = document.getElementById(kokId); if (!kok) return;
    var s = kok.querySelector('[data-aogk-panel="sir"] .aog-suz.sec'), l = kok.querySelector('.aogk-sira');
    if (l) l.textContent = s ? s.textContent.replace(/\s+/g, ' ').trim() : '';
    var P = [];
    [].forEach.call(kok.querySelectorAll('[data-aogk-panel="suz"] .aogk-grup'), function (g) {
        var ilk = g.querySelector('.aog-suz'), sec = g.querySelector('.aog-suz.sec'), S = g.querySelectorAll('select');
        if (ilk && sec && sec !== ilk) P.push({ ad: g.getAttribute('data-ad') || '', deger: sec.textContent.replace(/\(\d+\)/, '').replace(/\s+/g, ' ').trim(), tus: ilk });
        [].forEach.call(S, function (sel) {                                     /* DESTEK SÜZGECİ (30.12.2026): bölümde birden çok seçim olabilir */
            if (sel.value) P.push({ ad: sel.getAttribute('data-ad') || g.getAttribute('data-ad') || '', deger: (sel.options[sel.selectedIndex] || {}).text.replace(/\s*\(.*$/, ''), sel: sel });
        });
    });
    kok._aogkP = P;
    var say = kok.querySelector('.aogk-say');
    if (say) say.textContent = P.length ? String(P.length) : '';
    var et = kok.querySelector('.aogk-etkin');
    if (et) et.innerHTML = P.map(function (x, i) {
        return '<button type="button" class="aogk-cip" onclick="_aogkSil(this,' + i + ')" title="Bu süzgeci kaldır">' +
            '<small>' + _fbEsc(x.ad) + ':</small> ' + _fbEsc(x.deger) + '<i aria-hidden="true">×</i></button>';
    }).join('') + (P.length > 1 ? '<button type="button" class="aogk-cip temizle" onclick="_aogkSil(this,-1)">Hepsini temizle</button>' : '');
}
window._aogkSil = function (b, i) {
    var kok = _aogkKok(b); if (!kok || !kok._aogkP) return;
    var L = i < 0 ? kok._aogkP.slice() : [kok._aogkP[i]];
    L.forEach(function (x) {
        if (!x) return;
        if (x.tus) x.tus.click();
        else if (x.sel) { x.sel.value = ''; if (x.sel.onchange) x.sel.onchange(); }
    });
};

/* Arama kutusu, süzgeç çipleri ve öğretmen seçimi: kartları gizler/gösterir (yeniden sorgu yok). */
function adminOgrenciSuz(yeni) {
    if (yeni) _aos.suzgec = yeni;
    var ara = _araNorm((document.getElementById('aosAra') || {}).value || '');
    var AK = _aos.suzgec === 'ayniad' ? _ayniAdKume() : null;
    if (yeni === 'ayniad' && _aos.sira !== 'ad' && typeof adminOgrenciSirala === 'function') { try { adminOgrenciSirala('ad'); } catch (e) { } }
    var sel = document.getElementById('aosOgt');
    _aos.ogtSec = sel ? sel.value : '';
    var gorunen = 0;
    [].forEach.call(document.querySelectorAll('#aosGrid .aos-kart'), function (k) {
        var uy = _araUyar(k.getAttribute('data-aos-ara') || '', ara), d = k.getAttribute('data-aos-durum');
        if (uy && _aos.suzgec === 'bagli') uy = d === 'bagli';
        else if (uy && _aos.suzgec === 'bekliyor') uy = d === 'bekliyor';
        else if (uy && _aos.suzgec === 'bagsiz') uy = d === 'bagsiz';
        else if (uy && _aos.suzgec === 'hafta') uy = k.getAttribute('data-aos-hafta') === '1';
        else if (uy && AK) uy = !!AK[k.getAttribute('data-aos-uid')];
        if (uy && _aos.ogtSec) uy = (k.getAttribute('data-aos-ogt') || '').indexOf(' ' + _aos.ogtSec + ' ') >= 0;
        if (uy) uy = _adsUyar('aos', k.getAttribute('data-aos-uid'));              /* DESTEK SÜZGECİ (30.12.2026) */
        k.style.display = uy ? '' : 'none';
        if (uy) gorunen++;
    });
    /* başlık: altındaki kartların hepsi gizliyse o da gizli */
    [].forEach.call(document.querySelectorAll('#aosGrid .aog-harf'), function (h) {
        var e = h.nextElementSibling, var_ = false;
        while (e && !e.classList.contains('aog-harf')) { if (e.classList.contains('aos-kart') && e.style.display !== 'none') { var_ = true; break; } e = e.nextElementSibling; }
        h.style.display = var_ ? '' : 'none';
    });
    _ayniAdEtiket(document.getElementById('aosGrid'), '.aos-kart', AK || {}, !!AK);
    [].forEach.call(document.querySelectorAll('#admin-student-list [data-aos-suz]'), function (b) {
        b.classList.toggle('sec', b.getAttribute('data-aos-suz') === _aos.suzgec);
    });
    /* GÜNLÜK KULLANIM (26.11.2026): «Son kullanan»daki gün başlıklarının sayıları görünen kartlara göre */
    _aogGunBasliklariDoldur(document.getElementById('aosGrid'), '.aos-kart', function (k) {
        var o = _aos.veri[k.getAttribute('data-aos-uid')];
        return o ? { son: o.son, gun: (o.doc && o.doc.kullanim && o.doc.kullanim.gun) || {} } : null;
    }, 'öğrenci', (!gorunen || ara) ? 0 : (_adsEtkin('aos') ? 0 : (_aos.suzgec !== 'hepsi' || _aos.ogtSec) ? 1 : 2));
    _aozCiz('aos', [_aos.sira], 'öğrenci');                                    /* SIRALAMA ÖZETİ (24.12.2026) */
    var bos = document.getElementById('aosBos');
    if (bos) bos.style.display = gorunen ? 'none' : '';
    _adsCiz('aos', 'öğrenci');                                                 /* DESTEK SÜZGECİ (30.12.2026) */
    _aogkTazele('admin-student-list');                                         /* SÜZGEÇLER KOMPAKT (08.12.2026) */
}
window.adminOgrenciSuz = adminOgrenciSuz;

/* Kartları yerinde sıralar: ad (A→Z, harf başlıkları) · sure · son · kayit (ay başlıkları) ·
   ogretmen (bağlı öğretmen başlıkları; bağsızlar en sonda). Eşitlikte ada göre. */
function adminOgrenciSirala(yeni) {
    if (yeni) { _aos.sira = yeni; try { localStorage.setItem('kidef_aos_sira', yeni); } catch (e) { } _aogkKapat(document.getElementById('admin-student-list'), 'sir'); }
    var grid = document.getElementById('aosGrid');
    if (!grid) return;
    var S = _aos.sira;
    var kartlar = [].slice.call(grid.querySelectorAll('.aos-kart'));
    [].forEach.call(grid.querySelectorAll('.aog-harf'), function (h) { h.parentNode.removeChild(h); });
    var ad = function (k) { return k.getAttribute('data-aos-ad') || ''; };
    var say = function (k, n) { return parseFloat(k.getAttribute(n)) || 0; };
    var ogt = function (k) { var v = k.getAttribute('data-aos-ogtad') || ''; return v ? v.toLocaleLowerCase('tr-TR') : '￿'; };
    kartlar.sort(function (a, b) {
        var f = 0;
        if (S === 'sure') f = say(b, 'data-aos-sure') - say(a, 'data-aos-sure');
        else if (S === 'son') f = say(b, 'data-aos-son') - say(a, 'data-aos-son');
        else if (S === 'kayit') f = (say(b, 'data-aos-kayit') || -1) - (say(a, 'data-aos-kayit') || -1);
        else if (S === 'ogretmen') f = ogt(a).localeCompare(ogt(b), 'tr');
        else if (S === 'destek') f = say(b, 'data-aos-destek') - say(a, 'data-aos-destek');   /* DESTEK SÜZGECİ (30.12.2026) */
        return f || ad(a).localeCompare(ad(b), 'tr');
    });
    var bos = document.getElementById('aosBos'), sonBaslik = null;
    if (S === 'son') {                                       /* GÜNLÜK KULLANIM (26.11.2026): gün başlıkları */
        _aogGunBasliklariKur(grid, kartlar, bos, function (k) { return say(k, 'data-aos-son'); });
        kartlar = [];
    }
    kartlar.forEach(function (k) {
        var baslik = null, sinif = 'aog-harf';
        if (S === 'ad') {
            baslik = (ad(k).charAt(0) || '#').toLocaleUpperCase('tr-TR');
            if (!/[A-ZÇĞİÖŞÜ]/.test(baslik)) baslik = '#';
        } else if (S === 'kayit') { baslik = _aogAy(say(k, 'data-aos-kayit')); sinif = 'aog-harf aog-ay'; }
        else if (S === 'ogretmen') { baslik = k.getAttribute('data-aos-ogtad') || 'Öğretmene bağlı değil'; sinif = 'aog-harf aos-ogt-baslik'; }
        if (baslik !== null && baslik !== sonBaslik) {
            sonBaslik = baslik;
            var b = document.createElement('div');
            b.className = sinif; b.textContent = baslik;
            grid.insertBefore(b, bos);
        }
        grid.insertBefore(k, bos);
    });
    grid.classList.toggle('aog-sira-kayit', S === 'kayit');
    grid.classList.toggle('aog-sira-son', S === 'son');                        /* GÜNLÜK KULLANIM (26.11.2026): kartta o günün süresi */
    [].forEach.call(document.querySelectorAll('#admin-student-list [data-aos-sira]'), function (b) {
        b.classList.toggle('sec', b.getAttribute('data-aos-sira') === S);
    });
    adminOgrenciSuz();
}
window.adminOgrenciSirala = adminOgrenciSirala;

/* kayıt anketi cevapları → okunur yazı (hesap/kayitanketi.js'in soru listesinden) */
function _aosAnketYazi(anket) {
    if (!anket || typeof anket !== 'object') return '';
    var S = (window.KidefAnket && KidefAnket.sorular && KidefAnket.sorular.student) || [];
    var p = [];
    ['sinif', 'seviye', 'amac'].forEach(function (id) {
        var v = anket[id];
        if (!v) return;
        var soru = S.filter(function (q) { return q.id === id; })[0];
        var sec = soru ? (soru.c || []).filter(function (c) { return c[0] === v; })[0] : null;
        p.push(sec ? sec[1] : String(v));
    });
    return p.join(' · ');
}
function _aosStil() {
    if (document.getElementById('aos-stil')) return;
    var st = document.createElement('style');
    st.id = 'aos-stil';
    st.textContent = [
        '#student-card-overlay .sc-pencere{background:#fff; border-radius:18px; width:100%; max-width:520px; max-height:92vh; overflow:auto; box-shadow:0 20px 60px rgba(0,0,0,.3); font-family:inherit;}',
        '#student-card-overlay .sc-bas{background:linear-gradient(135deg,#16A085,#F39C12); padding:20px 22px; border-radius:18px 18px 0 0; color:#fff; display:flex; align-items:center; gap:14px;}',
        '#student-card-overlay .sc-simge{font-size:2.3rem; line-height:1;}',
        '#student-card-overlay .sc-bas-yazi{flex:1; min-width:0;}',
        '#student-card-overlay .sc-ad{font-size:1.15rem; font-weight:800; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;}',
        '#student-card-overlay .sc-ep{font-size:.82rem; opacity:.92; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;}',
        '#student-card-overlay .sc-kapat{background:rgba(255,255,255,.25); border:none; color:#fff; width:34px; height:34px; border-radius:50%; font-size:1.4rem; cursor:pointer; flex-shrink:0; line-height:1;}',
        '#student-card-overlay .sc-bol{padding:14px 22px; border-bottom:1px solid #EEF2F7;}',
        '#student-card-overlay .sc-bol:last-child{border-bottom:0;}',
        '#student-card-overlay h4{margin:0 0 10px; font-size:.9rem; color:#1B4F9C; font-weight:900;}',
        '#student-card-overlay .sc-kutular{display:flex; gap:8px; flex-wrap:wrap;}',
        '#student-card-overlay .sc-k{flex:1 1 95px; background:#F7F9FC; border:1px solid #E6EBF2; border-radius:12px; padding:9px 12px;}',
        '#student-card-overlay .sc-k b{display:block; font-size:1.15rem; color:#1F2430; line-height:1.2;}',
        '#student-card-overlay .sc-k span{font-size:.76rem; color:#8A94A3; font-weight:700;}',
        '#student-card-overlay .sc-satir{font-size:.86rem; color:#55606D; margin-top:8px;}',
        '#student-card-overlay .sc-alan{display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; font-size:.8rem; color:#5B6B7C;}',
        '#student-card-overlay .sc-alan span{background:#F4F7FB; border:1px solid #E3E9F1; border-radius:999px; padding:3px 10px;}',
        '#student-card-overlay .sc-alan b{color:#1B4F9C;}',
        '#student-card-overlay .sc-bag{display:flex; align-items:center; gap:8px; flex-wrap:wrap; padding:8px 10px; border-radius:10px; background:#F7F9FC; border:1px solid #E6EBF2; margin-bottom:6px; font-size:.88rem;}',
        '#student-card-overlay .sc-bag-ad{font-weight:800; color:#1F2430;}',
        '#student-card-overlay .sc-bag-yer{color:#55606D;}',
        '#student-card-overlay .sc-bag-t{margin-inline-start:auto; font-size:.76rem; color:#8A94A3;}',
        /* bekleyen istek: sınıf seçimi + öğretmen adına onayla (SINIF SEÇİMİ, 05.11.2026) */
        '#student-card-overlay .sc-bag-onay{flex-basis:100%; display:flex; flex-direction:column; gap:6px; padding-top:6px; border-top:1px dashed #E6EBF2; font-size:.82rem; color:#55606D;}',
        '#student-card-overlay .sc-onay-ok{color:#1E8449; font-weight:700;}',
        '#student-card-overlay .sc-bag-yok{color:#A9B2BD;}',
        '#student-card-overlay .sc-bag-tus{display:flex; gap:8px; flex-wrap:wrap; align-items:center;}',
        '#student-card-overlay .sc-bag-sec{flex:1 1 180px; width:auto; padding:8px 10px; font-size:.86rem;}',
        '#student-card-overlay .sc-onayla{flex:0 0 auto; padding:8px 12px; border:none; border-radius:9px; background:#16A085; color:#fff; font-weight:800; font-size:.84rem; cursor:pointer; font-family:inherit;}',
        '#student-card-overlay .sc-yok{margin:0; color:#A9B2BD; font-size:.88rem;}',
        '#student-card-overlay .sc-bilgi{display:flex; gap:8px 18px; flex-wrap:wrap; font-size:.86rem; color:#555;}',
        '#student-card-overlay .sc-alanlar{display:flex; flex-direction:column; gap:12px;}',
        '#student-card-overlay label{font-size:.76rem; font-weight:700; color:#16A085; margin-bottom:4px; display:block; text-transform:uppercase; letter-spacing:.3px;}',
        '#student-card-overlay input, #student-card-overlay select{width:100%; padding:10px 12px; border:1px solid #E9EEF5; border-radius:10px; font-family:inherit; font-size:.95rem; box-sizing:border-box; background:#FCFDFE;}',
        '#student-card-overlay .sc-tus{display:flex; gap:10px; margin-top:4px;}',
        '#student-card-overlay .sc-kaydet{flex:1; padding:12px; border:none; border-radius:10px; background:#16A085; color:#fff; font-weight:700; cursor:pointer; font-family:inherit; font-size:.95rem;}',
        '#student-card-overlay .sc-sil{padding:12px 16px; border:none; border-radius:10px; background:#EF5350; color:#fff; font-weight:700; cursor:pointer; font-family:inherit; font-size:.95rem;}',
        '@media (max-width:560px){ #student-card-overlay{padding:0 !important;} #student-card-overlay .sc-pencere{max-height:100vh; border-radius:0;}',
        '  #student-card-overlay .sc-bas{border-radius:0;} #student-card-overlay .sc-bol{padding:12px 14px;} }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
}

/* ÖĞRENCİ PENCERESİ: öğretmen bağları, kullanım, kayıt/paket/anket; ad · telefon · meslek · cinsiyet
   düzenleme ve sil (eski karttaki gibi). uid = kullanicilar belge kimliği (yerel denemede e-posta). */
function openStudentCard(uidEnc) {
    var uid = decodeURIComponent(String(uidEnc || ''));
    var o = _aos.veri && _aos.veri[uid];
    if (!o) return;
    _aosStil();
    var e = _fbEsc;
    var simge = _aik('ogrenci', 'tek');
    var kutu = function (b, s) { return '<div class="sc-k"><b>' + b + '</b><span>' + s + '</span></div>'; };

    var bag;
    if (_aos.bagYok) bag = '<p class="sc-yok">Bağ bilgisi okunamadı (ogrenciBaglari).</p>';
    else if (!o.baglar.length) bag = '<p class="sc-yok">Henüz bir öğretmene bağlı değil.</p>';
    else bag = o.baglar.map(function (b) {
        var yer = b.seviye + (b.sinif ? ' / ' + b.sinif : '');
        var satir = '<div class="sc-bag"><span class="sc-bag-ad">' + _aik('ogretmen') + e(b.ad) + '</span>' +
               (yer ? '<span class="sc-bag-yer">' + e(yer) + '</span>' : '') +
               _aosRozet(b.durum === 'onayli' ? 'bagli' : 'bekliyor') +
               (b.t ? '<span class="sc-bag-t">' + _aogGun(b.t) + '</span>' : '') + '</div>';
        if (b.durum !== 'bekliyor') return satir;
        /* SINIF SEÇİMİ · YÖNETİCİ ONAYI (05.11.2026) — yönetici: "öğretmen ister onaylar ister başka sınıfına
           tanımlar, ayrıca yönetici de". Bekleyen istekte öğretmenin sınıfları listelenir (öğrencinin seçimi
           hazır seçili); «Öğretmen adına onayla» isteğe yoneticiOnay yazar; öğretmenin tarayıcısı siteye girince
           öğrenciyi o sınıfa kendiliğinden ekler. Kendi koduyla gelen istekte satır bellidir, sınıf seçilmez. */
        var S = (_aos.ogtSinif && _aos.ogtSinif[b.ogt]) || [], sec = b.onerilenLId ? b.onerilenLId + '|||' + b.onerilenCId : '';
        var kaynak = b.onerilenAd
            ? (b.onerenOgrenci ? 'Öğrencinin seçtiği sınıf: <b>' + e(b.onerilenAd) + '</b>' : 'Önerilen sınıf: <b>' + e(b.onerilenAd) + '</b>')
            : (b.satirVar ? 'Kendi koduyla geldi; satırı ' + e(yer || 'listede') + ' sınıfında' : 'Sınıf seçilmedi');
        var durumYazi = b.yoneticiOnay
            ? '<span class="sc-onay-ok">' + _aik('tik') + 'Yönetici onayladı' + (b.onerilenAd ? ' · ' + e(b.onerilenAd) : '') + ' — öğretmen siteye girince eklenir</span>'
            : '';
        var secim = (!b.satirVar && S.length)
            ? '<select id="sc-bag-sec-' + e(b.ogt) + '" class="sc-bag-sec"><option value="">— sınıf seç —</option>' +
              S.map(function (c) {
                  var v = c.lId + '|||' + c.cId;
                  return '<option value="' + _aosAttr(v) + '" data-ad="' + _aosAttr(c.ad) + '"' + (v === sec ? ' selected' : '') + '>' + e(c.ad) + ' (' + c.mevcut + ')</option>';
              }).join('') + '</select>'
            : (!b.satirVar ? '<span class="sc-bag-yok">öğretmenin sınıf listesi okunamadı</span>' : '');
        return satir.replace('</div>', '') +
               '<div class="sc-bag-onay"><span class="sc-bag-kaynak">' + kaynak + '</span>' + durumYazi +
                 '<div class="sc-bag-tus">' + secim +
                   '<button type="button" class="sc-onayla" onclick="adminBagOnayla(\'' + encodeURIComponent(o.uid) + '\',\'' + encodeURIComponent(b.ogt) + '\')">' +
                   (b.yoneticiOnay ? _aik('dongu') + 'Sınıfı güncelle' : _aik('tik') + 'Öğretmen adına onayla') + '</button>' +
                 '</div></div></div>';
    }).join('');

    var sonYazi = '—';
    if (o.son) {
        try { sonYazi = new Date(o.son).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
        catch (x) { sonYazi = _aogGun(o.son); }
    }
    var ALAN = [['site', 'Ana sayfa'], ['kitap', 'Dijital kitap'], ['defter', 'Defter'], ['tahta', 'Tahta'],
                ['canli', 'Canlı ders'], ['etkinlik', 'Etkinlik ve araçlar']];        /* KUMANDA AYRI (04.12.2026) */
    var _al = _tahtaAlan(o.alan);                               /* TAHTA TEK BAŞLIK (09.12.2026) */
    var alan = ALAN.filter(function (x) { return (+_al[x[0]] || 0) >= 60; })
        .map(function (x) { return '<span><b>' + e(_sureBicim(_al[x[0]])) + '</b> ' + x[1] + '</span>'; }).join('');
    var kul = (o.sure || o.gun)
        ? '<div class="sc-kutular">' + kutu(e(_sureBicim(o.sure)), 'toplam süre') + kutu(o.gun, 'gün girdi') +
          kutu(e(_sureBicim(o.hafta)), 'son 7 gün') + (o.oturum ? kutu(o.oturum, 'ziyaret') : '') + '</div>' +
          '<ul class="sc-mad sc-satir"><li>' + _aik('goz') + '<span>Son görülme: <b>' + e(sonYazi) + '</b></span></li></ul>' +
          (alan ? '<div class="sc-alan">' + alan + '</div>' : '')
        : '<p class="sc-yok">Kullanım kaydı yok — siteyi henüz kullanmamış.</p>';

    var anket = _aosAnketYazi(o.anket);
    /* MADDE MADDE (04.12.2026): kayıt, paket, anket alt alta maddeler */
    var bilgi = '<ul class="sc-mad"><li>' + _aik('takvim') + '<span><b>Kayıt:</b> ' + (o.kayit ? _aogGun(o.kayit) : '—') + '</span></li>' +
                '<li>' + _aik('kutu') + '<span><b>Paket:</b> ' + o.paket + '</span></li>' +
                (anket ? '<li class="genis">' + _aik('anket') + '<span><b>Anket:</b> ' + e(anket) + '</span></li>' : '') + '</ul>';

    var sec = function (v, y) { return '<option value="' + v + '"' + (o.cinsiyet === v ? ' selected' : '') + '>' + y + '</option>'; };
    var duzen =
        '<div class="sc-alanlar">' +
          '<div><label for="sc-ad">Ad Soyad</label><input id="sc-ad" value="' + e(o.ad).replace(/"/g, '&quot;') + '" placeholder="Belirtilmedi"></div>' +
          '<div><label for="sc-tel">Telefon</label><input id="sc-tel" value="' + e(o.tel).replace(/"/g, '&quot;') + '" placeholder="Belirtilmedi"></div>' +
          '<div><label for="sc-meslek">Meslek</label><input id="sc-meslek" value="' + e(o.meslek).replace(/"/g, '&quot;') + '" placeholder="Belirtilmedi"></div>' +
          '<div><label for="sc-cins">Cinsiyet</label><select id="sc-cins">' + sec('', 'Belirtilmedi') + sec('erkek', 'Erkek') + sec('kadin', 'Kadın') + '</select></div>' +
          '<div class="sc-tus">' +
            '<button type="button" class="sc-kaydet" onclick="saveStudentCard(\'' + encodeURIComponent(uid) + '\')">' + _aik('kaydet') + 'Kaydet</button>' +
            '<button type="button" class="sc-sil" onclick="deleteStudentCard(\'' + encodeURIComponent(uid) + '\')">' + _aik('cop') + 'Sil</button>' +
            (window.KidefEngel ? KidefEngel.tusHtml(uid, o.doc && o.doc.engel, 'sc-engel', { ad: o.ad || o.email, email: o.email, rol: 'student',
                ogtler: (o.baglar || []).map(function (b) { return b.ogt; }) }) : '') +                     /* HESAP ENGELİ (04.12.2026) */
          '</div>' +
        '</div>';

    var ov = document.getElementById('student-card-overlay');
    if (ov) ov.remove();
    ov = document.createElement('div');
    ov.id = 'student-card-overlay';
    ov.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.45); z-index:10000; display:flex; align-items:center; justify-content:center; padding:20px;';
    ov.onclick = function (ev) { if (ev.target === ov) ov.remove(); };
    ov.innerHTML =
        '<div class="sc-pencere" role="dialog" aria-label="Öğrenci bilgileri">' +
          '<div class="sc-bas"><div class="sc-simge">' + simge + '</div>' +
            '<div class="sc-bas-yazi"><div class="sc-ad">' + e(o.ad || 'İsimsiz Öğrenci') + '</div><div class="sc-ep">' + e(o.email || '—') + '</div></div>' +
            '<button type="button" class="sc-kapat" onclick="document.getElementById(\'student-card-overlay\').remove()" aria-label="Kapat">&times;</button>' +
          '</div>' +
          '<div class="sc-bol"><h4>' + _aik('bag') + 'Öğretmen bağı</h4>' + bag + '</div>' +
          '<div class="sc-bol"><h4>' + _aik('saat') + 'Site kullanımı</h4>' + kul + '</div>' +
          '<div class="sc-bol">' + bilgi + '</div>' +
          '<div class="sc-bol">' + duzen + '</div>' +
        '</div>';
    document.body.appendChild(ov);
}

/* YÖNETİCİ ONAYI (05.11.2026): bekleyen isteğe önerilen sınıf + yoneticiOnay yazılır; ekleme öğretmenin
   tarayıcısında olur (hesap/ogrencihesap.js → OH.yoneticiOnaylariIsle). Kendi koduyla gelen istekte sınıf
   seçilmez, satır bellidir. */
function adminBagOnayla(uidEnc, ogtEnc) {
    var uid = decodeURIComponent(String(uidEnc || '')), ogt = decodeURIComponent(String(ogtEnc || ''));
    var o = _aos.veri && _aos.veri[uid];
    if (!o) return;
    var b = o.baglar.filter(function (x) { return x.ogt === ogt; })[0];
    if (!b || b.durum !== 'bekliyor') return;
    var payload = { yoneticiOnay: true };
    try { payload.yoneticiOnayTarih = firebase.firestore.FieldValue.serverTimestamp(); } catch (e) { payload.yoneticiOnayTarih = Date.now(); }
    var secAd = '';
    if (!b.satirVar) {
        var sel = document.getElementById('sc-bag-sec-' + ogt), v = sel ? sel.value : '';
        if (!v) { _abUyar('Önce öğrencinin ekleneceği sınıfı seç.'); return; }
        var pr = v.split('|||'), opt = sel.options[sel.selectedIndex];
        secAd = (opt && opt.getAttribute('data-ad')) || '';
        payload.onerilenLId = pr[0]; payload.onerilenCId = pr[1]; payload.onerilenAd = secAd;
        if (!(b.onerenOgrenci && v === b.onerilenLId + '|||' + b.onerilenCId)) payload.onerenOgrenci = false;
    }
    var bitti = function () {
        Object.assign(b.doc, payload);                       /* önbellekteki bağ belgesi de güncel kalsın */
        b.yoneticiOnay = true;
        if (secAd) { b.onerilenLId = payload.onerilenLId; b.onerilenCId = payload.onerilenCId; b.onerilenAd = secAd; b.onerenOgrenci = !!payload.onerenOgrenci || b.onerenOgrenci; }
        _abUyar('Onay yazıldı: «' + (o.ad || o.email) + '» → ' + b.ad + (secAd ? ' · ' + secAd : '') +
                '. Öğretmen siteye girince öğrenci sınıfa kendiliğinden eklenir.');
        renderAdminStudentList('onbellek');
        openStudentCard(encodeURIComponent(uid));
    };
    if (typeof firebase !== 'undefined' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
        firebase.firestore().collection('ogrenciBaglari').doc(b.id).set(payload, { merge: true }).then(bitti, function (err) {
            _abUyar('Yazılamadı: ' + ((err && (err.message || err.code)) || err));
        });
    } else bitti();
}
window.adminBagOnayla = adminBagOnayla;

function saveStudentCard(uidEnc) {
    var uid = decodeURIComponent(String(uidEnc || '')), o = _aos.veri && _aos.veri[uid];
    if (!o) return;
    var al = function (id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
    var payload = { name: al('sc-ad') || 'Belirtilmedi', phone: al('sc-tel'), meslek: al('sc-meslek'), cinsiyet: al('sc-cins') };
    var bitti = function () {
        Object.assign(o.doc, payload);                       /* önbellekteki belge de güncel kalsın (10 dk) */
        _abUyar('Öğrenci bilgileri güncellendi.');
        var ov = document.getElementById('student-card-overlay'); if (ov) ov.remove();
        renderAdminStudentList('onbellek');
    };
    if (typeof firebase !== 'undefined' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
        firebase.firestore().collection('kullanicilar').doc(uid).update(payload).then(bitti, function (err) {
            _abUyar('Güncellenemedi: ' + ((err && (err.message || err.code)) || err));
        });
    } else {
        try {
            var users = JSON.parse(localStorage.getItem('mockUsers') || '{}');
            if (users[uid]) { Object.assign(users[uid], payload); users[uid].profession = payload.meslek; localStorage.setItem('mockUsers', JSON.stringify(users)); }
        } catch (e) { }
        bitti();
    }
}

function deleteStudentCard(uidEnc) {
    var uid = decodeURIComponent(String(uidEnc || '')), o = _aos.veri && _aos.veri[uid];
    if (!o) return;
    _abSor('Bu öğrenciyi listeden silmek istediğinize emin misiniz?\n\n' + (o.ad ? o.ad + ' — ' : '') + (o.email || uid) +
           '\n\n(Bu işlem öğrencinin kayıt bilgisini kaldırır.)', function () {
        var bitti = function () {
            _abUyar('Öğrenci silindi.');
            var ov = document.getElementById('student-card-overlay'); if (ov) ov.remove();
            delete _abOnbellek.ogrenci;                        /* önbellek eski: liste yeniden okunur */
            renderAdminStudentList();
        };
        if (typeof firebase !== 'undefined' && typeof isFirebaseReady !== 'undefined' && isFirebaseReady) {
            firebase.firestore().collection('kullanicilar').doc(uid).delete().then(bitti, function (err) {
                _abUyar('Silinemedi: ' + ((err && (err.message || err.code)) || err));
            });
        } else {
            try {
                var users = JSON.parse(localStorage.getItem('mockUsers') || '{}');
                delete users[uid]; localStorage.setItem('mockUsers', JSON.stringify(users));
            } catch (e) { }
            bitti();
        }
    });
}


/* ==========================================================================
   ÖĞRETMEN ONAYLARI  (sistem/erisim.js ile birlikte çalışır)
   Öğretmen kaydı kullanicilar/{uid}.ogretmenOnay = 'bekliyor' ile açılır;
   hesap onaylanana kadar siteye giremez. Buradan onaylanınca alan 'onayli'
   olur ve öğretmenin ekranındaki perde ANINDA kalkar (kendi belgesini
   onSnapshot ile dinliyor). "Reddet" hesabı silmez, yalnız kapalı tutar.
   ========================================================================== */
/* Onay bekleyenlerin ad/e-postası. Onay mesajında kullanılıyor; adı inline
   onclick'e gömmek tırnak kaçışı gerektirirdi (Ayşe'nin gibi bir ad HTML'i
   kırardı), bu yüzden uid ile burada tutuluyor. */
var _onayBekleyen = {};

/* REDDEDİLENLER (26.10.2026) — yönetici: "yöneticinin reddettiği
   öğretmenleri görüp sonradan onay verebilmesini istiyorum". Bölüm artık
   iki liste: üstte onay bekleyenler (eskisi gibi), altta «Reddedilenler»
   (KidefErisim.reddedilenler). Reddedilen hesap silinmez, kapalı durur;
   «Onayla» onu açar ve hoş geldin mesajı gider — bekleyeni onaylamakla
   aynı yol (ogretmenOnayVer → KidefErisim.onayla). Red tarihi bu günden
   sonra reddedilenlerde görünür (reddet → redTarihi). Ad ve meslek artık
   HTML'e kaçırılarak basılıyor. */
function _onayBaslik(ikon, yazi, n, renk) {
    return '<div style="display:flex; align-items:center; gap:8px; margin:4px 0 8px; font-weight:800; color:' + renk + ';">' +
             ikon + ' ' + yazi +
             (n ? '<span style="background:' + renk + '; color:#fff; border-radius:999px; padding:1px 9px; font-size:0.78rem;">' + n + '</span>' : '') +
           '</div>';
}
function _onaySatir(o, red, muk) {                 /* muk: MÜKERRER ÖĞRETMEN KAYDI (04.12.2026) */
    var isim = (o.name && o.name !== 'Belirtilmedi') ? o.name : '';
    var ad = isim || o.email || o._id;
    /* TELEFON DA TAŞINIYOR (08.10.2026) — hoş geldin mesajı
       doğrudan öğretmenin numarasına açılabilsin diye. */
    _onayBekleyen[o._id] = { ad: isim, email: (o.email || ''), tel: (o.phone || '') };
    var tarih = '';
    if (red) {
        var t = [], kayit = o.onayIstekTarihi || o.createdAt;
        if (kayit && kayit.toDate) t.push('Kayıt ' + _ogrTarih(kayit));
        if (o.redTarihi && o.redTarihi.toDate) t.push('Reddedildi ' + _ogrTarih(o.redTarihi));
        if (t.length) tarih = '<span class="aon-tarih" style="display:block; font-size:0.8rem; color:#9AA3AE; margin-top:3px;">' + t.join(' · ') + '</span>';
    }
    return '<div class="aon-satir' + (red ? ' aon-red' : '') + '" data-aon-uid="' + o._id + '" style="display:flex; align-items:center; gap:12px; ' +
                'background:' + (red ? '#FFFBFA' : '#fff') + '; border:1px solid ' + (red ? '#F3D9D5' : '#E9EEF5') + '; ' +
                'border-radius:10px; padding:11px 14px; margin-bottom:8px; flex-wrap:wrap;">' +
             '<div style="flex:1; min-width:180px;">' +
               '<strong style="display:block; color:#2c3e50;">' + _fbEsc(ad) + '</strong>' +
               /* TELEFON KOPYALANABİLİR (05.10.2026) — öğretmen:
                  "öğretmen telefonunu kolayca kopyalayabilsin".
                  Eskiden e-posta/meslek ile aynı yazının içindeydi,
                  fareyle seçmek zordu. Artık kendi rozetinde:
                  tıkla → panoya kopyalanır. (sistem/telkopya.js) */
               '<span style="font-size:0.85rem; color:#7f8c8d;">' + _fbEsc(o.email || '') +
                 (o.meslek ? ' · ' + _fbEsc(o.meslek) : '') + '</span>' +
               (window.KidefTelKopya ? window.KidefTelKopya.rozet(o.phone)
                                    : (o.phone ? '<span style="font-size:0.85rem; color:#7f8c8d;"> · ' + _fbEsc(o.phone) + '</span>' : '')) +
               tarih +
               _amkSatir(o, red, muk) +                   /* MÜKERRER ÖĞRETMEN KAYDI (04.12.2026) */
             '</div>' +
             /* BELGE İSTE (13.10.2026) — yönetici: "onaylamadan
                önce öğretmen olduğunu ispatlamasını istediğim bi
                mesaj olacak, öğretmenin ismi de olacak."
                Onaylamadan açılır; metin öğretmenin adıyla gelir,
                kopyalanıp WhatsApp'tan gönderilir. */
             '<button class="btn" style="background:#FEF3E2; color:#B5670A; padding:7px 14px; font-size:0.9rem; font-weight:700;" ' +
               'title="Onaylamadan önce öğretmenlik belgesi iste" ' +
               'onclick="ogretmenBelgeIste(\'' + o._id + '\')">Belge iste</button>' +
             '<button class="btn" style="background:#27ae60; color:#fff; padding:7px 16px; font-size:0.9rem;" ' +
               (red ? 'title="Hesabı aç; hoş geldin mesajı gider" ' : '') +
               'onclick="ogretmenOnayVer(\'' + o._id + '\', true)">Onayla</button>' +
             ((red || !_amk.asil[o._id]) ? '' :              /* MÜKERRER ÖĞRETMEN KAYDI (04.12.2026) */
             '<button class="btn" style="background:#FDEBD0; color:#935116; padding:7px 14px; font-size:0.9rem; font-weight:700;" ' +
               'title="Aynı kişinin ikinci kaydı: kapat (hesap silinmez)" onclick="ogretmenMukerrer(\'' + o._id + '\')">Mükerrer · kapat</button>') +
             (red ? '' :
             '<button class="btn" style="background:#EDF1F7; color:#5b6b80; padding:7px 16px; font-size:0.9rem;" ' +
               'onclick="ogretmenOnayVer(\'' + o._id + '\', false)">Reddet</button>') +
           '</div>';
}

/* ÖĞRETMEN ONAYLARI EN ÜSTTE (27.10.2026) — yönetici: "yönetici panelinde en üstte
   öğretmen onaylayı ekleyelim, sadece yönetici giriş yaptığında görünecek sakın öğretmen
   girdiğinde görünmesin" · "30 saniyede bi otomatik güncellensin".
   · Bölüm panelin en üstünde, açık başlar; akordiyondan ayrı.
   · YALNIZ YÖNETİCİ: renderAdminPanel bölümü yalnız appState.userRole === 'admin' iken
     çizer. Rol değişirse (çıkış, başka hesap) _aonTik bölümü sayfadan söker, listeyi ve
     önbelleği siler (_aonSok). Sorgular zaten yalnız yöneticiye açık (kurallar).
   · Panel ekrandayken ve sekme önündeyken 30 sn'de bir SESSİZ yenileme: imza (kimlik, ad,
     e-posta, telefon, meslek, tarihler) değişmediyse liste yeniden çizilmez, yalnız saat
     yazısı tazelenir; değiştiyse kaydırma yeri korunarak çizilir, yeni bekleyen bir an
     parlar. Panel kapalıyken / sekme arkadayken sorgu yok. Panel yeniden çizilince son liste
     hemen konur (_aon.html), 30 sn'den eskiyse arkadan tazelenir. */
var _aon = { son: 0, imza: '', html: '', rozet: '', dolu: false, yuk: null, zam: null, bek: null, gor: false,
             din: null, dinUid: '', canli: null, kopuk: 0 };
function _aonYoneticiMi() {
    try { return typeof appState !== 'undefined' && !!appState && appState.userRole === 'admin'; }
    catch (e) { return false; }
}
function _aonMs(t) {
    try { return (t && t.toDate) ? (t.toDate().getTime() || 0) : (typeof t === 'number' ? t : 0); }
    catch (e) { return 0; }
}
function _aonImza(liste, red) {
    var f = function (o) {
        return [o._id, o.name || '', o.email || '', o.phone || '', o.meslek || '',
                _aonMs(o.onayIstekTarihi || o.createdAt), _aonMs(o.redTarihi)].join('\u0001');
    };
    return liste.map(f).join('\u0002') + '\u0003' + (red.hata ? '!' + red.hata : red.map(f).join('\u0002'));
}
function _aonSaat(hata) {
    var z = document.getElementById('admin-onay-zaman');
    if (!z) return;
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    var d = new Date(hata ? Date.now() : (_aon.son || Date.now()));
    var saat = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    z.textContent = hata ? 'Canlı bağlantı koptu (' + saat + ') — yeniden bağlanılacak; «Yenile» ile de tazelenir'
                         : 'Canlı · son güncelleme ' + saat;
    z.classList.toggle('aon-zaman-hata', !!hata);
}
function _aonCerceve() {
    var d = document.getElementById('admin-onay-details');
    if (d) d.classList.toggle('aon-var', !!_aon.dolu);
}
/* yönetici değilse bölüm sayfada kalmasın; liste ve önbellek silinir */
function _aonSok() {
    var d = document.getElementById('admin-onay-details');
    if (d && d.parentNode) d.parentNode.removeChild(d);
    if (typeof _ogsDur === 'function') _ogsDur();      /* canlı öğretmen sayacı (02.11.2026) */
    var ogsK = document.getElementById('ogs-kutu');
    if (ogsK && ogsK.parentNode) ogsK.parentNode.removeChild(ogsK);
    var aspD = document.getElementById('admin-supheli-details');      /* öğretmen olabilecek öğrenciler */
    if (aspD && aspD.parentNode) aspD.parentNode.removeChild(aspD);
    _onayBekleyen = {};
    _amk.tel = {}; _amk.doc = {}; _amk.asil = {}; _aon.sonListe = null; _aon.sonRed = null;   /* MÜKERRER ÖĞRETMEN KAYDI (04.12.2026) */
    _aon.son = 0; _aon.imza = ''; _aon.html = ''; _aon.rozet = ''; _aon.dolu = false; _aon.bek = null;
    if (_aon.zam) { clearInterval(_aon.zam); _aon.zam = null; }
    _aonDinlemeyiBirak();
}
/* OKUMA AZALT (27.10.2026): 30 sn'de bir sorgu yerine iki canlı dinleyici. İlk açılışta
   listeler bir kez okunur, sonra yalnız değişen belge gelir. Dinleyici koparsa (ağ, kural)
   60 sn sonra yeniden bağlanır; o arada «🔄 Yenile» elle okur. */
function _aonDinlemeyiBirak() {
    if (_aon.din) { _aon.din.forEach(function (u) { try { u(); } catch (e) { } }); }
    _aon.din = null; _aon.dinUid = ''; _aon.canli = null;
}
function _aonUid() {
    try { var u = firebase.auth().currentUser; return u ? u.uid : ''; } catch (e) { return ''; }
}
function _aonDinle() {
    if (!_aonYoneticiMi()) { _aonSok(); return; }
    if (typeof firebase === 'undefined' || !isFirebaseReady) return;
    var uid = _aonUid();
    if (_aon.din && _aon.dinUid === uid) return;
    _aonDinlemeyiBirak();
    _aon.dinUid = uid; _aon.canli = { liste: null, red: null };
    _ogs.bek = null;                                   /* canlı öğretmen sayacı: ilk teslim taban */
    var kol = firebase.firestore().collection('kullanicilar');
    var ad = function (x) { return String(x.name || ''); };
    var ms = function (t) { try { return (t && t.toDate) ? (t.toDate().getTime() || 0) : (typeof t === 'number' ? t : 0); } catch (e) { return 0; } };
    var koptu = function (e) {
        _aon.kopuk = Date.now();
        _aonDinlemeyiBirak();
        _aonSaat(true);
        try { console.warn('öğretmen onayları dinleyicisi koptu:', e && (e.code || e.message)); } catch (x) { }
    };
    var u1 = kol.where('ogretmenOnay', '==', 'bekliyor').onSnapshot(function (snap) {
        var l = [];
        snap.forEach(function (d) { var v = d.data() || {}; v._id = d.id; l.push(v); });
        l.sort(function (a, b) { return ad(a).localeCompare(ad(b), 'tr'); });
        _ogsBekleyen(l);                               /* yeni kayıt → sayaç yeniden sayar */
        if (_aon.canli) { _aon.canli.liste = l; _aonCanliCiz(); }
    }, koptu);
    var u2 = kol.where('ogretmenOnay', '==', 'reddedildi').onSnapshot(function (snap) {
        var l = [];
        snap.forEach(function (d) { var v = d.data() || {}; v._id = d.id; l.push(v); });
        l.sort(function (a, b) { return (ms(b.redTarihi) - ms(a.redTarihi)) || ad(a).localeCompare(ad(b), 'tr'); });
        if (_aon.canli) { _aon.canli.red = l; _aonCanliCiz(); }
    }, function (e) {
        /* reddedilenler alınamazsa bekleyenler yine gelsin */
        if (_aon.canli) { _aon.canli.red = { hata: (e && (e.code || e.message)) || String(e) }; _aonCanliCiz(); }
    });
    _aon.din = [u1, u2];
}
function _aonCanliCiz() {
    var c = _aon.canli;
    if (!c || !c.liste || !c.red) return;                 /* ikisi de gelsin */
    _aonCiz(c.liste, c.red, true);
}
function _aonStil() {
    if (document.getElementById('aon-stil')) return;
    var st = document.createElement('style');
    st.id = 'aon-stil';
    st.textContent =
        '#admin-onay-details.aon-var{ border-color:#F5C77E; box-shadow:0 0 0 2px rgba(245,199,126,.35), 0 4px 10px rgba(0,0,0,.05); }' +
        '.aon-zaman{ font-size:.78rem; color:#9AA3AE; }' +
        '.aon-zaman.aon-zaman-hata{ color:#B03A2E; }' +
        '#admin-onay-list .aon-satir.aon-yeni{ animation: aonYeni 3s ease-out 1; }' +
        '@keyframes aonYeni{ 0%, 40%{ background:#FFF3C4; box-shadow:0 0 0 3px #FFE08A; } 100%{ box-shadow:0 0 0 0 rgba(255,224,138,0); } }' +
        '@media (prefers-reduced-motion: reduce){ #admin-onay-list .aon-satir.aon-yeni{ animation:none; background:#FFF8DC; } }';
    (document.head || document.documentElement).appendChild(st);
}
function loadOgretmenOnaylari(sessiz) {
    sessiz = (sessiz === true);
    if (!_aonYoneticiMi()) { _aonSok(); return; }
    var kutu = document.getElementById('admin-onay-list');
    if (!kutu) return;
    if (typeof firebase === 'undefined' || !isFirebaseReady || !window.KidefErisim) {
        kutu.innerHTML = '<p>Bu kip çevrimdışıyken kullanılamaz.</p>';
        return;
    }
    if (sessiz && _aon.yuk) return;                     /* sessiz yenileme üst üste binmesin */
    _aonStil();
    if (!sessiz) kutu.innerHTML = '<p>Yükleniyor…</p>';
    /* reddedilenler alınamazsa bekleyenler yine gelsin */
    var redSoz = (window.KidefErisim.reddedilenler ? window.KidefErisim.reddedilenler() : Promise.resolve([]))
        .catch(function (e) { return { hata: (e && (e.code || e.message)) || String(e) }; });
    var is = Promise.all([window.KidefErisim.bekleyenler(), redSoz]).then(function (s) {
        if (_aon.yuk === is) _aon.yuk = null;
        if (!_aonYoneticiMi()) { _aonSok(); return; }
        _aonCiz(s[0] || [], s[1] || [], sessiz);
    }).catch(function (e) {
        if (_aon.yuk === is) _aon.yuk = null;
        if (!_aonYoneticiMi()) { _aonSok(); return; }
        var k = document.getElementById('admin-onay-list');
        if (!k) return;
        if (sessiz && _aon.html) { _aon.son = Date.now(); _aonSaat(true); return; }   /* eski liste kalsın */
        k.innerHTML = '<p>' + _fbEsc(_abHataMetni(e)) + '</p>' +
            '<button class="btn" onclick="loadOgretmenOnaylari()" style="margin-top:10px; font-size:.9rem;">' + _aik('yenile') + 'Yenile</button>';
        k.removeAttribute('data-aon-imza');
        _aon.son = Date.now();
    });
    _aon.yuk = is;
}
window.loadOgretmenOnaylari = loadOgretmenOnaylari;
/* ==========================================================================
   MÜKERRER ÖĞRETMEN KAYDI (04.12.2026) — yönetici: "bi kere kayıt olmak için bilgilerini gönderen bir
   öğretmen, tekrar kaydolmaya çalışınca bi uyarı verilsin, şuan aynı hesaptan iki tane bildirim var, aynı
   hesaptan". Kayıt formu artık uyarıyor (hesap/kayitalani.js › ikinciKayitBak); yine de açılmış ikinci
   kayıtlar «Onay bekleyenler»de işaretlenir — satırın altında «Aynı kişi olabilir»: öbür öğretmen hesabının
   adı, e-postası, durumu ve işaretler:
     · aynı telefon  — bekleyen her kayıt için kullanicilar'da phone eşitliği (sayfada bir kez; birkaç okuma),
     · aynı cihaz    — kayıtta yazılan kayitIzi.ogt (o tarayıcıda açılmış öğretmen hesapları; listede olmayan
                       belge tek tek okunur),
     · aynı e-posta  — Gmail'de nokta / + eki farkı (aynı gelen kutusu),
     · e-posta benzer, aynı ad — ikisi birlikte sayılır; öbür kayıt da onay bekliyorsa (iki bekleyen) biri yeter.
   «uyarıyı geçti»: kişi kayıtta uyarıyı görüp «Başka bir öğretmenim» demiş (kayitIzi.uyari).
   Yalnız öğretmen hesapları karşılaştırılır (aynı telefonla açılmış öğrenci hesapları sayılmaz).
   «Mükerrer · kapat»: kaydı «Reddedilenler»e alır (KidefErisim.mukerrer: redNeden 'mukerrer', asıl hesabın
   gizli e-postası); kişi o hesapla girince öbür hesabıyla girmesi gerektiğini görür (sistem/erisim.js).
   Hesap silinmez; «Onayla» yine açar. Havuz: bekleyenler + reddedilenler + okunmuşsa öğretmen listesi +
   bu sorgularla gelenler.
   ========================================================================== */
var _amk = { tel: {}, doc: {}, asil: {}, surum: 0 };
function _amkAd(s) {
    s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    s = s.split('I').join('ı').split('İ').join('i');
    try { s = s.toLocaleLowerCase('tr-TR'); } catch (e) { s = s.toLowerCase(); }
    s = s.replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
    return s.replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}
function _amkTel(t) { var d = String(t == null ? '' : t).replace(/\D/g, ''); return d.length >= 10 ? d.slice(-10) : ''; }
function _amkEp(e) {
    e = String(e == null ? '' : e).trim().toLowerCase();
    var at = e.lastIndexOf('@');
    if (at < 1) return { tam: e, kanon: e, yerel: e.replace(/[._-]/g, '') };
    var y = e.slice(0, at), a = e.slice(at + 1);
    if (a === 'googlemail.com') a = 'gmail.com';
    var y2 = y.split('+')[0];
    if (a === 'gmail.com') y2 = y2.replace(/\./g, '');
    return { tam: e, kanon: y2 + '@' + a, yerel: y2.replace(/[._-]/g, '') };
}
function _amkGizle(e) {
    if (window.KidefKayit && KidefKayit.epGizle) return KidefKayit.epGizle(e);
    e = String(e == null ? '' : e).trim().toLowerCase();
    var at = e.lastIndexOf('@');
    if (at < 1) return e ? e.charAt(0) + '•••' : '';
    var y = e.slice(0, at);
    return y.slice(0, y.length <= 3 ? 1 : 2) + '•••' + e.slice(at);
}
/* iki yazım arası düzeltme sayısı; sinir'i geçince erken çıkar */
function _amkMesafe(a, b, sinir) {
    if (Math.abs(a.length - b.length) > sinir) return sinir + 1;
    var on = [], i, j, su, en;
    for (j = 0; j <= b.length; j++) on[j] = j;
    for (i = 1; i <= a.length; i++) {
        su = [i]; en = i;
        for (j = 1; j <= b.length; j++) {
            su[j] = Math.min(on[j] + 1, su[j - 1] + 1, on[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
            if (su[j] < en) en = su[j];
        }
        if (en > sinir) return sinir + 1;
        on = su;
    }
    return on[b.length];
}
/* 'bekliyor' | 'onayli' | 'reddedildi' — öğretmen değilse '' */
function _amkDurum(o) {
    if (!o) return '';
    var r = o.role || (o.ogretmenOnay ? 'teacher' : '');
    if (r !== 'teacher') return '';
    return o.ogretmenOnay === 'bekliyor' ? 'bekliyor' : (o.ogretmenOnay === 'reddedildi' ? 'reddedildi' : 'onayli');
}
/* a ile b aynı kişi olabilir mi → işaretler [] | null */
function _amkIsaret(a, b) {
    var s = [], guclu = 0, zayif = 0;
    var ta = _amkTel(a.phone), tb = _amkTel(b.phone);
    if (ta && ta === tb) { s.push('aynı telefon'); guclu++; }
    var ia = a.kayitIzi && a.kayitIzi.ogt, ib = b.kayitIzi && b.kayitIzi.ogt;
    if ((ia && typeof ia === 'object' && ia[b._id]) || (ib && typeof ib === 'object' && ib[a._id])) { s.push('aynı cihaz'); guclu++; }
    var ea = _amkEp(a.email), eb = _amkEp(b.email);
    if (ea.tam && eb.tam) {
        if (ea.kanon === eb.kanon) { s.push('aynı e-posta'); guclu++; }
        else if ((ea.yerel.length >= 4 && ea.yerel === eb.yerel) ||
                 (ea.yerel.length >= 6 && eb.yerel.length >= 6 && _amkMesafe(ea.tam, eb.tam, 2) <= 2)) { s.push('e-posta benzer'); zayif++; }
    }
    var na = _amkAd(a.name), nb = _amkAd(b.name);
    if (na && na !== 'belirtilmedi' && na.indexOf(' ') > 0 && na === nb) { s.push('aynı ad'); zayif++; }
    return (guclu || zayif >= 2 || (zayif && _amkDurum(b) === 'bekliyor')) ? s : null;
}
function _amkMs(t) {
    try { return (t && t.toDate) ? (t.toDate().getTime() || 0) : (typeof t === 'number' ? t : 0); } catch (e) { return 0; }
}
/* 03.12.2026 14:05 — aynı gün açılmış iki kayıt saatle ayırt edilir */
function _amkZaman(ms) {
    if (!ms) return '';
    var d = new Date(ms), p = function (n) { return (n < 10 ? '0' : '') + n; };
    if (isNaN(d.getTime())) return '';
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
/* bekleyen her kayıt için eşleşmeler: { uid: [{o, s, d}] } — eksik okumaları başlatır */
function _aonMukerrer(liste, red) {
    var havuz = {}, ekle = function (o) { if (o && o._id && !havuz[o._id]) havuz[o._id] = o; };
    (liste || []).forEach(ekle);
    if (red && red.forEach) red.forEach(ekle);
    try {
        var c = _abOnbellek.ogretmen;
        if (c && c.snap) c.snap.forEach(function (d) {
            if (havuz[d.id]) return;
            var v = d.data() || {}, x = {};
            for (var k in v) if (v.hasOwnProperty(k)) x[k] = v[k];
            x._id = d.id; havuz[d.id] = x;
        });
    } catch (e) { }
    Object.keys(_amk.doc).forEach(function (u) { if (_amk.doc[u]) ekle(_amk.doc[u]); });
    Object.keys(_amk.tel).forEach(function (t) { (_amk.tel[t] || []).forEach(ekle); });
    var sira = { onayli: 0, bekliyor: 1, reddedildi: 2 }, sonuc = {};
    _amk.asil = {};
    (liste || []).forEach(function (a) {
        var L = [];
        Object.keys(havuz).forEach(function (u) {
            if (u === a._id) return;
            var b = havuz[u], d = _amkDurum(b);
            if (!d) return;                                         /* yalnız öğretmen hesapları */
            var s = _amkIsaret(a, b);
            if (s) L.push({ o: b, s: s, d: d });
        });
        if (!L.length) return;
        L.sort(function (x, y) {
            return (sira[x.d] - sira[y.d]) || (y.s.length - x.s.length) ||
                   (_amkMs(x.o.createdAt || x.o.onayIstekTarihi) - _amkMs(y.o.createdAt || y.o.onayIstekTarihi));
        });
        sonuc[a._id] = L.slice(0, 4);
        /* «Mükerrer · kapat» yalnız açık ya da bekleyen bir öbür hesap varken (asıl hesap o) */
        var ac = L.filter(function (m) { return m.d !== 'reddedildi'; })[0];
        if (ac) _amk.asil[a._id] = { uid: ac.o._id, email: ac.o.email || '', ad: (ac.o.name && ac.o.name !== 'Belirtilmedi') ? ac.o.name : '' };
    });
    _amkGetir(liste || [], havuz);
    return sonuc;
}
/* aynı telefonlu hesaplar ve kayitIzi'ndeki öğretmen belgeleri (sayfada bir kez); gelince liste yeniden çizilir */
function _amkGetir(liste, havuz) {
    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) return;
    var kol, isler = [];
    try { kol = firebase.firestore().collection('kullanicilar'); } catch (e) { return; }
    liste.slice(0, 30).forEach(function (a) {
        var t = String(a.phone || '');
        if (_amkTel(t) && !_amk.tel.hasOwnProperty(t)) {
            _amk.tel[t] = null;
            isler.push(kol.where('phone', '==', t).limit(8).get().then(function (snap) {
                var l = [];
                snap.forEach(function (d) { var v = d.data() || {}; v._id = d.id; l.push(v); });
                _amk.tel[t] = l;
            }, function () { _amk.tel[t] = []; }));
        }
        var iz = a.kayitIzi && a.kayitIzi.ogt;
        if (iz && typeof iz === 'object') Object.keys(iz).slice(0, 8).forEach(function (u) {
            if (u === a._id || havuz[u] || _amk.doc.hasOwnProperty(u)) return;
            _amk.doc[u] = null;
            isler.push(kol.doc(u).get().then(function (d) {
                if (d.exists) { var v = d.data() || {}; v._id = d.id; _amk.doc[u] = v; } else _amk.doc[u] = false;
            }, function () { _amk.doc[u] = false; }));
        });
    });
    if (!isler.length) return;
    Promise.all(isler).then(function () {
        _amk.surum++;
        if (_aon.sonListe && document.getElementById('admin-onay-list')) _aonCiz(_aon.sonListe, _aon.sonRed || [], true);
    });
}
function _amkStil() {
    if (document.getElementById('amk-stil')) return;
    var st = document.createElement('style');
    st.id = 'amk-stil';
    st.textContent =
        '.amk-not{ display:block; margin-top:7px; padding:8px 10px; border-radius:10px; background:#FFF8E6; ' +
        ' border:1px solid #F3D9A4; color:#5B4A1F; font-size:.82rem; line-height:1.5; }' +
        '.amk-bas{ display:flex; align-items:center; gap:6px; font-weight:800; color:#8A5A00; margin-bottom:2px; }' +
        '.amk-bas svg{ width:16px; height:16px; flex:0 0 auto; }' +
        '.amk-bu{ margin-left:auto; font-weight:600; color:#8A6D2F; font-size:.78rem; }' +
        '.amk-kim{ display:block; }' +
        '.amk-kim b{ color:#2c3e50; }' +
        '.amk-d{ display:inline-block; padding:0 7px; border-radius:999px; font-size:.74rem; font-weight:800; }' +
        '.amk-d-onayli{ background:#E3F6EC; color:#1E8449; } .amk-d-bekliyor{ background:#FEF3E2; color:#B5670A; }' +
        '.amk-d-reddedildi{ background:#FBE9E7; color:#B03A2E; }' +
        '.amk-is{ color:#8A6D2F; font-weight:700; }' +
        '.amk-gecti{ display:inline-block; margin-top:3px; padding:1px 8px; border-radius:999px; background:#FDEDEC; ' +
        ' color:#A93226; font-size:.74rem; font-weight:800; }' +
        '.amk-etiket{ display:inline-block; margin-left:6px; padding:1px 8px; border-radius:999px; background:#FDEBD0; ' +
        ' color:#935116; font-size:.74rem; font-weight:800; vertical-align:middle; }';
    (document.head || document.documentElement).appendChild(st);
}
var _AMK_IKON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8.2" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/>' +
    '<path d="M16.2 5.4a3.2 3.2 0 0 1 0 6.2M17.4 14.6A5.6 5.6 0 0 1 21 20"/></svg>';
var _AMK_DURUM = { onayli: 'onaylı', bekliyor: 'onay bekliyor', reddedildi: 'reddedildi' };
/* satırın altı: bekleyende «Aynı kişi olabilir», reddedilende «Mükerrer» etiketi */
function _amkSatir(o, red, muk) {
    var h = '';
    if (red) {
        if (o.redNeden === 'mukerrer') {
            h += '<span class="amk-etiket" title="Aynı kişinin başka bir kaydı olduğu için kapatıldı">Mükerrer</span>' +
                 (o.mukerrerEp ? '<span style="font-size:0.8rem; color:#9AA3AE;"> · asıl hesap ' + _fbEsc(o.mukerrerEp) + '</span>' : '');
        }
        return h ? '<span style="display:block; margin-top:3px;">' + h + '</span>' : '';
    }
    var uyari = !!(o.kayitIzi && o.kayitIzi.uyari);
    if (!muk || !muk.length) {
        return uyari ? '<span class="amk-gecti" title="Kayıtta «bu tarayıcıda öğretmen hesabı var» uyarısını görüp yine de kayıt oldu">uyarıyı geçti</span>' : '';
    }
    var bu = _amkZaman(_amkMs(o.createdAt || o.onayIstekTarihi));
    h = '<span class="amk-not"><span class="amk-bas">' + _AMK_IKON + 'Aynı kişi olabilir' +
        (bu ? '<span class="amk-bu">bu kayıt ' + _fbEsc(bu) + '</span>' : '') + '</span>';
    muk.forEach(function (m) {
        var b = m.o, ad = (b.name && b.name !== 'Belirtilmedi') ? b.name : '', ms = _amkZaman(_amkMs(b.createdAt || b.onayIstekTarihi));
        var dy = (m.d === 'reddedildi' && b.redNeden === 'mukerrer') ? 'mükerrer · kapalı' : _AMK_DURUM[m.d];
        h += '<span class="amk-kim">' + (ad ? '<b>' + _fbEsc(ad) + '</b> · ' : '') + _fbEsc(b.email || '') +
             ' <span class="amk-d amk-d-' + m.d + '">' + dy + '</span>' +
             (ms ? ' · kayıt ' + _fbEsc(ms) : '') +
             ' · <span class="amk-is">' + _fbEsc(m.s.join(' · ')) + '</span></span>';
    });
    if (uyari) h += '<span class="amk-gecti" title="Kayıtta «bu tarayıcıda öğretmen hesabı var» uyarısını görüp yine de kayıt oldu">uyarıyı geçti</span>';
    return h + '</span>';
}
/* «Mükerrer · kapat»: bu kaydı aynı kişinin ikinci kaydı diye kapatır (hesap silinmez) */
function ogretmenMukerrer(uid) {
    var a = _onayBekleyen[uid] || {}, asil = _amk.asil[uid];
    if (!asil || !window.KidefErisim || !KidefErisim.mukerrer) return;
    var kim = a.ad || a.email || uid;
    var soru = kim + (a.email && a.ad ? ' (' + a.email + ')' : '') + ' kaydı mükerrer diye kapatılsın mı?\n\n' +
        'Asıl hesap: ' + (asil.ad ? asil.ad + ' · ' : '') + asil.email + '\n\n' +
        '• Kayıt «Reddedilenler»e geçer; hesap silinmez, «Onayla» ile yine açılır.\n' +
        '• Kişi bu hesapla girince öbür hesabıyla girmesi gerektiğini görür.';
    _abSor(soru, function () {
        KidefErisim.mukerrer(uid, asil.uid, _amkGizle(asil.email)).then(function () {
            _abUyar('Mükerrer kayıt kapatıldı; «Reddedilenler»de «Mükerrer» etiketiyle duruyor.');
            loadOgretmenOnaylari();
            if (document.getElementById('aogGrid') && typeof renderAdminTeacherList === 'function') renderAdminTeacherList();
        }).catch(function (e) {
            _abUyar('İşlem başarısız: ' + ((e && (e.code || e.message)) || e));
        });
    });
}
window.ogretmenMukerrer = ogretmenMukerrer;

/* listeyi çizer (elle yenileme ve canlı dinleyici aynı yoldan) */
function _aonCiz(liste, red, sessiz) {
    (function () {
        var k = document.getElementById('admin-onay-list');   /* panel bu arada yeniden çizilmiş olabilir */
        if (!k) return;
        _aon.sonListe = liste; _aon.sonRed = red;        /* MÜKERRER ÖĞRETMEN KAYDI (04.12.2026): okumalar gelince yeniden çizilir */
        var imza = _aonImza(liste, red) + '\u0004' + _amk.surum;
        _aon.son = Date.now();
        if (sessiz && imza === _aon.imza && k.getAttribute('data-aon-imza') === imza) { _aonSaat(); return; }
        var rozetHtml = liste.length
            ? '<span style="background:#e74c3c; color:#fff; border-radius:999px; padding:2px 10px; font-size:0.8rem; margin-left:8px;">' + liste.length + '</span>'
            : '';
        var rozet = document.getElementById('admin-onay-badge');
        if (rozet) rozet.innerHTML = rozetHtml;
        _onayBekleyen = {};
        var html = _onayBaslik(_aik('kumsaati', 'tek'), 'Onay bekleyenler', liste.length, '#B5670A');
        if (!liste.length) html += '<p style="margin:0 0 6px;">Onay bekleyen öğretmen yok.</p>';
        var muk = _aonMukerrer(liste, red);              /* MÜKERRER ÖĞRETMEN KAYDI (04.12.2026) */
        _amkStil();
        liste.forEach(function (o) { html += _onaySatir(o, false, muk[o._id]); });
        html += '<div class="aon-red-bolum" style="margin-top:16px; padding-top:12px; border-top:1px dashed #E3C9C5;">' +
                _onayBaslik(_aik('yasak', 'tek'), 'Reddedilenler', red.hata ? 0 : red.length, '#B03A2E');
        if (red.hata) html += '<p style="margin:0; color:#B03A2E; font-size:0.85rem;">Reddedilenler alınamadı: ' + _fbEsc(red.hata) + '</p>';
        else if (!red.length) html += '<p style="margin:0; font-size:0.85rem; color:#9AA3AE;">Reddedilen öğretmen yok.</p>';
        else {
            html += '<p style="margin:0 0 8px; font-size:0.82rem; color:#8A94A3; line-height:1.5;">' +
                    'Reddedilen hesap silinmez, kapalı durur. <b>Onayla</b>ya basınca açılır ve hoş geldin mesajı gider.</p>';
            red.forEach(function (o) { html += _onaySatir(o, true); });
        }
        html += '</div>';
        var ust = k.scrollTop;
        k.innerHTML = html;
        k.setAttribute('data-aon-imza', imza);
        k.scrollTop = ust;
        /* yeni gelen bekleyen bir an parlasın (ilk yüklemede değil) */
        if (_aon.bek) liste.forEach(function (o) {
            if (_aon.bek[o._id]) return;
            var r = k.querySelector('.aon-satir[data-aon-uid="' + String(o._id).replace(/["\\]/g, '') + '"]');
            if (r) r.classList.add('aon-yeni');
        });
        _aon.bek = {};
        liste.forEach(function (o) { _aon.bek[o._id] = 1; });
        _aon.imza = imza; _aon.html = html; _aon.rozet = rozetHtml; _aon.dolu = liste.length > 0;
        _aonCerceve();
        _aonSaat();
    })();
}
/* Her saniye bakar (yalnız birkaç karşılaştırma): yönetici değilse söker; dinleyici koptuysa
   60 sn sonra yeniden bağlanır. (30 sn'lik sorgu kalktı — OKUMA AZALT 27.10.2026) */
function _aonTik() {
    if (!_aonYoneticiMi()) { _aonSok(); return; }
    if (!document.getElementById('admin-onay-list')) return;
    if (_aon.din && _aon.dinUid === _aonUid()) return;
    if (document.visibilityState === 'hidden') return;          /* sekme arkada */
    if (Date.now() - _aon.kopuk < 60000) return;
    _aonDinle();
}
window._aonTik = _aonTik;
function _aonBaslat() {
    if (!_aonYoneticiMi()) { _aonSok(); return; }
    _aonStil();
    if (!_aon.zam) _aon.zam = setInterval(_aonTik, 1000);
    if (!_aon.gor) {
        _aon.gor = true;
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') _aonTik(); });
    }
    var kutu = document.getElementById('admin-onay-list');
    if (!kutu) return;
    if (_aon.html) {                                   /* son liste hemen görünsün */
        kutu.innerHTML = _aon.html;
        kutu.setAttribute('data-aon-imza', _aon.imza);
        var rz = document.getElementById('admin-onay-badge');
        if (rz) rz.innerHTML = _aon.rozet;
        _aonCerceve();
        _aonSaat();
    } else kutu.innerHTML = '<p>Yükleniyor…</p>';
    _aonDinle();                                       /* canlı: ilk liste gelince çizilir */
    if (_aon.canli && _aon.canli.liste && _aon.canli.red && !_aon.html) _aonCanliCiz();
}

/* ÖĞRETMENLER VE ÖĞRENCİLER YAN YANA (12.11.2026) — yönetici: "yönetici panelinde öğretmenler kısmına basınca öğretmen ve
   öğrenci kısmı açılıyor ya, masaüstünde açıldığında iki sekme olarak açılsın, başlık öğretmenler olmasın, solda
   öğretmenler sağda öğrenciler olsun, hem bir kerede karşılaştırma yapmış oluruz, hem ikisini aynı anda görmüş olurum".
   · Bölüm başlığı «👨‍🏫 Öğretmenler ve Öğrenciler» (iki listeyi de kapsıyor).
   · GENİŞ EKRAN (≥ 1024 px: masaüstü, yatay tablet): «👥 Öğretmen listesi» solda, «🎓 Öğrenci listesi» sağda; ikisi
     aynı anda AÇIK, başlıkları katlanmaz, her liste kendi içinde kayar. İkisi akordiyondan çıkarılır (name kalkar):
     «Ödeme Onayları» gibi öbür bölümleri açmak bunları kapatmaz. Arama · süzgeç · sıralama her listede ayrı çalışır
     (kimlikler ve kapsamlar ayrı: aog* / aos*).
   · DAR EKRAN (telefon, dik tablet): eskisi gibi — iki liste kapalı başlar, akordiyonun parçasıdır (name="admin-accordion").
     Pencere eşiği geçerse düzen kendiliğinden döner (geniş → dar: ikisi kapanır ve akordiyona girer).
   · OKUMA AZALT (27.10.2026) korunur: listeler panel çizilince değil, iki sütun EKRANDA GÖRÜNÜNCE açılır ve okunur
     (IntersectionObserver): panel gizliyken, bölüm kapalıyken ya da sütunlar sayfada henüz aşağıdayken sorgu yok.
     Okuma yine 'onbellek' (10 dk): taze önbellek varsa Firestore'a gidilmez. */
var _aoi = { mq: null, io: null };
function _aonIkiBolumler() {
    return { d: document.getElementById('admin-onay-details'),
             a: document.getElementById('admin-ogretmen-liste'),
             b: document.getElementById('admin-ogrenci-liste') };
}
/* iki sütun kipindeyken ve bölüm açıkken iki listeyi de aç (açıksa dokunmaz; ontoggle listeleri çizer) */
function _aonIkiAc() {
    var p = _aonIkiBolumler();
    if (!p.d || !p.a || !p.b || !p.d.open || !p.d.classList.contains('aog-iki-acik')) return;
    if (!p.a.open) p.a.open = true;
    if (!p.b.open) p.b.open = true;
}
/* iki sütun ekranda görününce _aonIkiAc çağrılır; her çağrıda gözcü yeniden kurulur (ilk bildirim bugünkü durumu verir) */
function _aonIkiGoz() {
    if (_aoi.io) { try { _aoi.io.disconnect(); } catch (e) { } _aoi.io = null; }
    var w = document.querySelector('#admin-onay-details .aog-iki');
    if (!w) return;
    if (typeof IntersectionObserver === 'undefined') { _aonIkiAc(); return; }          /* çok eski tarayıcı: görünürlük ölçülemez */
    _aoi.io = new IntersectionObserver(function (g) {
        for (var i = 0; i < g.length; i++) { if (g[i].isIntersecting) { _aonIkiAc(); return; } }
    }, { rootMargin: '0px 0px 240px 0px' });
    _aoi.io.observe(w);
}
/* genişliğe göre kipi uygula: geniş → sınıf + name kalkar; dar → iki liste kapanır, name geri gelir */
function _aonIkiUygula() {
    var p = _aonIkiBolumler();
    if (!p.d || !p.a || !p.b) return;
    var iki = !!(_aoi.mq && _aoi.mq.matches);
    if (iki === p.d.classList.contains('aog-iki-acik')) return;
    p.d.classList.toggle('aog-iki-acik', iki);
    if (iki) {
        p.a.removeAttribute('name'); p.b.removeAttribute('name');
    } else {
        p.a.open = false; p.b.open = false;                                              /* eski düzen: ikisi kapalı başlar */
        p.a.setAttribute('name', 'admin-accordion'); p.b.setAttribute('name', 'admin-accordion');
    }
}
/* renderAdminPanel her çizişte çağırır (yönetici değilse bölüm yoktur: hiçbir şey yapmaz) */
function _aonIkiKur() {
    var p = _aonIkiBolumler();
    if (!p.d || !p.a || !p.b) return;
    if (!_aoi.mq && window.matchMedia) {
        _aoi.mq = window.matchMedia('(min-width: 1024px)');
        var degisti = function () { _aonIkiUygula(); _aonIkiGoz(); };
        if (_aoi.mq.addEventListener) _aoi.mq.addEventListener('change', degisti);
        else if (_aoi.mq.addListener) _aoi.mq.addListener(degisti);
    }
    [p.a, p.b].forEach(function (s) {
        var ozet = s.querySelector(':scope > summary');
        if (ozet) ozet.addEventListener('click', function (e) {
            if (p.d.classList.contains('aog-iki-acik')) e.preventDefault();            /* iki sütunda başlıklar katlanmaz */
        });
    });
    p.d.addEventListener('toggle', function () { if (p.d.open) _aonIkiGoz(); });         /* bölüm kapatılıp yeniden açılınca */
    _aonIkiUygula();
    _aonIkiGoz();
}

/* Onaydan hemen sonra, elle paylaşılacak kısa mesajı gösterir.
   Öğretmen kodu varsa mesaja girsin diye OH.koduTuret'ten okunuyor;
   modül ya da kod yoksa kart yine açılıyor, yalnız kod satırı olmuyor.
   Kart açılmazsa onay YİNE GEÇERLİ — asıl iş rol güncellemesi. */
function paylasilacakMesaj(uid, bilgi) {
    try {
        if (!window.KidefHosgeldin) return;
        var kod = '';
        try { if (window.OH && OH.koduTuret) kod = OH.koduTuret(uid) || ''; } catch (e) { kod = ''; }
        /* E-POSTA (03.11.2026): kayıt e-postası da karta gider («E-postayla gönder») */
        window.KidefHosgeldin.goster((bilgi && bilgi.ad) || '', kod,
                                    (bilgi && bilgi.tel) || '', (bilgi && bilgi.email) || '');
    } catch (e) {
        try { console.warn('Paylaşılacak mesaj açılamadı:', e); } catch (x) {}
    }
}

/* Onaylarken öğretmenin adı/e-postası _onayBekleyen'den okunur ve hoş
   geldin mesajına geçirilir (KidefErisim.onayla). */
function ogretmenOnayVer(uid, onay) {
    if (!window.KidefErisim) return;
    var islem = onay
        ? window.KidefErisim.onayla(uid, _onayBekleyen[uid] || {})
        : window.KidefErisim.reddet(uid);
    var _bilgi = _onayBekleyen[uid] || {};
    islem.then(function () {
        if (typeof showCustomAlert === 'function') {
            showCustomAlert(onay ? 'Öğretmen onaylandı, hoş geldin mesajı gönderildi.'
                                 : 'Başvuru reddedildi. Hesap silinmedi; altta «Reddedilenler»de duruyor, istersen sonradan onaylayabilirsin.');
        }
        /* PAYLAŞILACAK MESAJ (07.10.2026) — öğretmen: "onayladıktan sonra
           onun ismiyle bi hoşgeldin mesajı ... hızlıca kopyalayabileyim,
           WhatsApp'tan paylaşacağım." Site içi mesaj zaten gidiyor
           (KidefErisim.onayla); bu kart ayrıca elde kopyalanacak kısa
           metni veriyor. */
        if (onay) paylasilacakMesaj(uid, _bilgi);
        loadOgretmenOnaylari();
        /* Öğretmenler listesi açıksa onun durum rozetleri de tazelensin (26.10.2026) */
        if (document.getElementById('aogGrid') && typeof renderAdminTeacherList === 'function') renderAdminTeacherList();
    }).catch(function (e) {
        if (typeof showCustomAlert === 'function') showCustomAlert('İşlem başarısız: ' + (e && (e.code || e.message)));
    });
}
window.ogretmenOnayVer = ogretmenOnayVer;

/* ONAYDAN ÖNCE: öğretmenlik belgesi isteyen mesajı açar (13.10.2026).
   Onay durumuna dokunmaz — yalnız kopyalanacak metni gösterir. */
function ogretmenBelgeIste(uid) {
    var b = _onayBekleyen[uid] || {};
    try {
        if (window.KidefHosgeldin && KidefHosgeldin.ispatIste) {
            KidefHosgeldin.ispatIste(b.ad || '', b.tel || '', b.email || '');   /* E-POSTA (03.11.2026) */
        } else if (typeof showCustomAlert === 'function') {
            showCustomAlert('Mesaj penceresi yüklenemedi.');
        }
    } catch (e) {
        try { console.warn('Belge isteme mesajı açılamadı:', e); } catch (x) { }
    }
}
window.ogretmenBelgeIste = ogretmenBelgeIste;

/* ===================================================================
   ÖĞRETMENLER — GERÇEK LİSTE (Firestore)

   ESKİDEN: bu tablo appState.teachers'ı yani hesap/ogretmen.js içindeki
   SABİT DATA_OGRETMENLER dizisini basıyordu (2 demo kayıt). Yani siteye
   kayıt olan gerçek öğretmenlerin hiçbiri burada görünmüyordu; tablonun
   Firestore ile bağlantısı yoktu.

   ŞİMDİ: kullanicilar koleksiyonundan role == 'teacher' olanlar okunur.
   Onay durumu, öğretmen kodu ve kayıt tarihi de gösterilir; buradan
   onaylanabilir ya da onayı kaldırılabilir (KidefErisim.onayla/reddet —
   onaylama aynı zamanda hoş geldin mesajını da gönderir).

   NOT: role alanı hiç yazılmamış eski öğretmen hesapları bu sorguya
   düşmez; o hesaplar bir kez giriş yapınca sistem/rol.js kendiliğinden
   role:'teacher' yazar ve listede belirirler.
   =================================================================== */
var _adminOgretmenler = {};      /* uid -> {ad, email, ogrenci, kullanim, anket} */
/* Firestore hatası → Türkçe (hesap/kayitalani.js). 26.10.2026: günlük okuma kotası dolunca
   listeler "resource-exhausted" diyordu; şimdi ne olduğu ve ne zaman düzeleceği yazıyor. */
function _abHataMetni(e) {
    if (window.KidefKayit && KidefKayit.hataMetni) return KidefKayit.hataMetni(e, 'okuma');
    return 'Liste alınamadı: ' + ((e && (e.code || e.message)) || e);
}

/* Öğretmenin KENDİ sınıf listesinden sınıf/öğrenci sayısı.
   userData, listelerim.js'in buluta yazdığı JSON metindir. "bagli":
   gerçekten hesabı olan ve bu öğretmene bağlanmış öğrenci sayısı. */
function _ogrSayisi(userData) {
    var s = { sinif: 0, ogrenci: 0, bagli: 0, seviye: 0 };
    if (!userData) return s;
    var d = null;
    try { d = (typeof userData === 'string') ? JSON.parse(userData) : userData; } catch (e) { return s; }
    var L = (d && d.levels) || {};
    Object.keys(L).forEach(function (lid) {
        s.seviye++;
        var C = (L[lid] && L[lid].classes) || {};
        Object.keys(C).forEach(function (cid) {
            s.sinif++;
            var o = (C[cid] && C[cid].students) || [];
            s.ogrenci += o.length;
            for (var i = 0; i < o.length; i++) if (o[i] && o[i].hesapUid) s.bagli++;
        });
    });
    return s;
}
function _sureBicim(sn) {
    if (window.KidefKullanim && KidefKullanim.bicim) return KidefKullanim.bicim(sn);
    sn = Math.max(0, Math.round(sn || 0));
    if (sn < 60) return sn + ' sn';
    var d = Math.floor(sn / 60), s2 = Math.floor(d / 60);
    return s2 < 1 ? d + ' dk' : s2 + ' sa ' + (d % 60) + ' dk';
}

function _ogrDurumRozet(onay) {
    var r = { renk: '#7f8c8d', zemin: '#EDF1F7', ad: 'Eski kayıt' };
    if (onay === 'onayli')     r = { renk: '#1E8449', zemin: '#E8F6EF', ad: 'Onaylı' };
    else if (onay === 'bekliyor')   r = { renk: '#B5670A', zemin: '#FEF3E2', ad: 'Bekliyor' };
    else if (onay === 'reddedildi') r = { renk: '#B03A2E', zemin: '#FDEDEC', ad: 'Reddedildi' };
    return '<span style="display:inline-block; padding:3px 10px; border-radius:999px; ' +
           'font-size:.78rem; font-weight:700; color:' + r.renk + '; background:' + r.zemin + ';">' +
           r.ad + '</span>';
}

function _ogrTarih(ts) {
    try {
        var d = (ts && ts.toDate) ? ts.toDate() : null;
        if (!d) return '—';
        return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (e) { return '—'; }
}

/* ===================================================================
   ÖĞRETMENLER LİSTESİ — KART + PENCERE              (19.10.2026)
   Öğretmen: "her öğretmenle ilgili bilgileri bi satırda göstermek
   yerine her şeyi bi popup içine ekleyelim". Eskiden geniş bir tablo
   satırıydı (ad, e-posta, telefon, durum, kod, kayıt, öğrenci, süre,
   tuşlar). Artık her öğretmen küçük bir kart: ad, durum, e-posta, tek
   satır özet ve destek rozeti. Karta basınca hesap/ogretmen-detay.js
   penceresi açılır: Genel · Ücret durumu · Takvim · Kayıt anketi ve
   Onayla / Onayı kaldır / Sil tuşları.
   Liste gelince Beklenen Destek özeti de hesaplanır (hesap/destek.js →
   KidefDestek.listeGeldi): son 30 günde giren onaylı öğretmen sayısı
   ve kişi başı tutar mufredat/_destek'e yazılır.
   =================================================================== */
var _aogSuzgec = 'hepsi';
/* OTURUM SÜZGECİ (08.11.2026) — yönetici: "yönetici panelindeki öğretmenler kısmında, filtrelere oturum
   sayısına göre de filtre ekleyelim". Oturum = siteye giriş sayısı (sistem/kullanimsure.js → kullanim.oturum;
   30 dakikadan uzun aradan sonraki her giriş yeni oturum). Durum süzgeci ve aramayla birlikte uygulanır
   (hepsi uymalı); çipte o aralıktaki öğretmen sayısı. Sıralamada «En çok oturum», kartta «N oturum». */
var _aogOturum = 'hepsi';
var _AOG_OTURUM = [['o0', 'Hiç', 0, 0], ['o1', '1', 1, 1], ['o2', '2–5', 2, 5], ['o6', '6–20', 6, 20], ['o21', '21+', 21, Infinity]];
function _aogOturumSayi(n) { return Math.max(0, parseInt(n, 10) || 0); }
function _aogOturumDilim(n) {
    n = _aogOturumSayi(n);
    for (var i = 0; i < _AOG_OTURUM.length; i++) if (n >= _AOG_OTURUM[i][2] && n <= _AOG_OTURUM[i][3]) return _AOG_OTURUM[i][0];
    return 'o0';
}
/* SIRALAMA (21.10.2026) — öğretmen: "öğretmenleri isimlerinin baş harfine, en
   çok siteyi kullanandan en az kullanana, en son kullanandan en eski kullanana
   göre sıralayabilelim". ad | sure | son; seçim hatırlanır. */
/* + ogrenci (21.10.2026): "en çok öğrencisi bulunanlardan da" — kendi sınıf listesindeki öğrenci sayısı */
var _aogSira = (function () { try { var v = localStorage.getItem('kidef_aog_sira'); if (v === 'kumanda') v = 'tahta'; return /^(ad|sure|son|ogrenci|kayit|oturum|tahta|destek)$/.test(v || '') ? v : 'ad'; } catch (e) { return 'ad'; } })();
/* KUMANDA SÜZGECİ (04.12.2026) — yönetici: "yönetici kısmında en çok tahtayı başka bi cihazı kumanda olarak kullananlara göre de
   filtreleyebilmek istiyorum". Tahtaya yansıtmanın süresi: kumanda yanı (kullanim.alan.kumanda — bilgisayar ya da telefon,
   tahta.html?rol=yansit) + tahta yanı (alan.tahta); canlı ders ayrı (alan.canli). sistem/kullanimsure.js bunları 04.12.2026'dan
   beri ayırır; öncesinde üçü de alan.tahta'daydı. Gün: kullanim.tahtaGun. Süzgeç «Kumandayla tahta» (en az 1 dk), sıralama
   «En çok kumanda»; kartta «tahta 3 sa 10 dk · 12 gün». */
/* TAHTA TEK BAŞLIK (09.12.2026) — yönetici: "kumanda ismi olmasın filtrelerde iptal edelim, tahta başlığında birleşsin,
   aynı şeye denk geliyor". Kumanda (öğretmenin cihazı) ile tahta (sınıf ekranı) aynı dersin iki ucu: ikisi toplanınca süre
   iki kat çıkıyordu. Artık tek «Tahta» değeri = ikisinden BÜYÜĞÜ. Kayıt (sistem/kullanimsure.js) eskisi gibi ayrı tutar. */
function _tahtaSn(a) { a = a || {}; return Math.round(Math.max(+a.tahta || 0, +a.kumanda || 0)); }
function _tahtaAlan(a) { var b = {}; a = a || {}; Object.keys(a).forEach(function (k) { if (k !== 'kumanda') b[k] = a[k]; }); b.tahta = _tahtaSn(a); return b; }
function _aogKumanda(kul) {
    var a = (kul && kul.alan) || {}, g = (kul && kul.tahtaGun) || {};
    return { sn: _tahtaSn(a), gun: Object.keys(g).length };
}
/* ÖĞRETMENLER BİR ARADA (02.11.2026) — birleşik bölüm, iç liste, büyük sayılar, kayıt tarihi,
   en alttaki Beklenen Destek için biçim (yalnız yönetici panelinde). */
function _ogtStil() {
    if (document.getElementById('ogt-birlesik-stil')) return;
    var st = document.createElement('style');
    st.id = 'ogt-birlesik-stil';
    st.textContent = [
        '#admin-onay-details .aon-alt-baslik{font-weight:800; color:#B5670A; font-size:1.02rem; margin:2px 0 6px;}',
        /* iç bölümler: öğretmen listesi + öğrenci listesi (ÖĞRENCİ LİSTESİ AYRINTILI, 05.11.2026) */
        '#admin-onay-details .aog-bolum{margin-top:14px; padding-top:12px; border-top:1px dashed #D5DEE8;}',
        '#admin-onay-details .aog-bolum > summary{cursor:pointer; list-style:none; display:flex; align-items:center; gap:8px;',
        '  font-weight:800; font-size:1.08rem; color:#1f5f99; outline:none;}',
        '#admin-onay-details .aog-bolum > summary::-webkit-details-marker{display:none;}',
        /* ok: emoji gibi çizilen «▶» yerine çizgi (04.12.2026) */
        '#admin-onay-details .aog-bolum > summary::before{content:""; display:inline-block; box-sizing:border-box; width:.5em; height:.5em; margin:0 4px 0 2px;',
        '  border-right:2.4px solid #F39C12; border-bottom:2.4px solid #F39C12; border-radius:1px; transform:rotate(-45deg); transition:transform .3s; flex:0 0 auto;}',
        '#admin-onay-details .aog-bolum[open] > summary::before{transform:rotate(45deg);}',
        '#admin-onay-details .aog-bolum > summary small{font-weight:600; font-size:.78rem; color:#8A94A3;}',
        '#admin-ogrenci-liste > summary{color:#0E7C66;}',
        /* büyük sayılar (iki listede) */
        '#admin-onay-details .aog-sayilar{display:flex; align-items:stretch; gap:8px; flex-wrap:wrap; margin:0 0 12px;}',
        '#admin-onay-details .aog-sayi{display:flex; flex-direction:column; justify-content:center; min-width:86px;',
        '  padding:8px 14px; border-radius:12px; background:#F4F7FB; border:1px solid #E3E9F1;}',
        '#admin-onay-details .aog-sayi b{font-size:1.9rem; line-height:1.05; font-weight:900; color:#2c3e50; font-variant-numeric:tabular-nums;}',
        '#admin-onay-details .aog-sayi small{font-size:.78rem; font-weight:700; color:#7f8c8d; margin-top:3px;}',
        '#admin-onay-details .aog-sayi.ana{background:#EEF4FF; border-color:#D3E2FB;}',
        '#admin-onay-details .aog-sayi.ana b{font-size:2.3rem; color:#1B4F9C;}',
        '#admin-student-list .aog-sayi.ana{background:#EAF7F3; border-color:#CDEBE2;}',
        '#admin-student-list .aog-sayi.ana b{color:#0E7C66;}',
        '#admin-onay-details .aog-sayi.ok{background:#EAF7F3; border-color:#CDEBE2;}',
        '#admin-onay-details .aog-sayi.ok b{color:#16A085;}',
        '#admin-onay-details .aog-sayi.bek{background:#FFF4E6; border-color:#F8DDB8;}',
        '#admin-onay-details .aog-sayi.bek b{color:#E67E22;}',
        '#admin-onay-details .aog-sayi.red{background:#FDEDEC; border-color:#F5C6C1;}',
        '#admin-onay-details .aog-sayi.red b{color:#B03A2E;}',
        '#admin-onay-details .aog-sayi.gri b{color:#55606D;}',
        '#admin-onay-details .aog-sayi.sifir b{color:#B8C1CC;}',
        '#admin-onay-details .aog-sayi-ek{align-self:center; font-size:.9rem; color:#1B4F9C; font-weight:700;}',
        '#admin-student-list .aog-sayi-ek{color:#0E7C66;}',
        '@media (max-width:560px){',
        '  #admin-onay-details .aog-sayi{min-width:0; flex:1 1 40%; padding:6px 10px;}',
        '  #admin-onay-details .aog-sayi b{font-size:1.6rem;} #admin-onay-details .aog-sayi.ana b{font-size:1.9rem;}}',
        /* kayıt tarihi: yalnız «Kayıt tarihi» sıralamasında görünür */
        '#aogGrid .aog-kayit, #aosGrid .aog-kayit{display:none; font-size:.76rem; color:#8A94A3;}',
        '#aogGrid.aog-sira-kayit .aog-kayit, #aosGrid.aog-sira-kayit .aog-kayit{display:block;}',
        /* GÜNLÜK KULLANIM (26.11.2026): «Son kullanan»da gün başlıkları — o gün kullanan sayısı ve saat dilimleri */
        '#aogGrid .aog-gun, #aosGrid .aog-gun{display:flex; flex-wrap:wrap; align-items:center; gap:5px 10px; margin:10px 0 -2px; padding:8px 12px;',
        '  border:1px solid #D3E2FB; border-radius:12px; background:#F4F8FF; letter-spacing:0; color:#55606D; font-weight:700;}',
        '#aosGrid .aog-gun{border-color:#CDEBE2; background:#F1FAF7;}',
        '#aogGrid .aog-gun:first-child, #aosGrid .aog-gun:first-child{margin-top:0;}',
        '.aog-gun .aog-gun-ad{font-size:.92rem; font-weight:900; color:#1B4F9C;}',
        '#aosGrid .aog-gun .aog-gun-ad{color:#0E7C66;}',
        '.aog-gun .aog-gun-say{font-size:.86rem; font-weight:700; color:#2c3e50;}',
        '.aog-gun .aog-gun-say b{font-size:1.35rem; line-height:1; font-weight:900; color:#1B4F9C; font-variant-numeric:tabular-nums;}',
        '#aosGrid .aog-gun .aog-gun-say b{color:#0E7C66;}',
        '.aog-gun .aog-gun-say.sifir{font-weight:600; color:#A9B2BD;}',
        '.aog-gun .aog-gun-dilim{display:inline-flex; flex-wrap:wrap; gap:5px; margin-inline-start:auto;}',
        '.aog-gun .aog-gd{display:inline-flex; align-items:baseline; gap:5px; padding:2px 9px; border-radius:999px; background:#fff;',
        '  border:1px solid #D5DEE8; font-size:.76rem; font-weight:700; color:#55606D; white-space:nowrap;}',
        '.aog-gun .aog-gd b{font-size:.95rem; font-weight:900; color:#1F2430; font-variant-numeric:tabular-nums;}',
        '.aog-gun .aog-gd.sifir{opacity:.55;}',
        '.aog-gun .aog-gd.sifir b{color:#A9B2BD;}',
        '.aog-gun .aog-gun-not{flex:1 1 100%; font-size:.76rem; font-weight:600; color:#8A94A3;}',
        '#aogGrid .aog-gun.aog-gun-bos, #aosGrid .aog-gun.aog-gun-bos{padding:4px 12px; background:transparent; border-style:dashed;}',
        '#aogGrid .aog-gun.aog-gun-yok, #aosGrid .aog-gun.aog-gun-yok{background:#F7F9FC; border-color:#E6EBF2;}',
        '#aogGrid .aog-gun-yok .aog-gun-ad, #aosGrid .aog-gun-yok .aog-gun-ad{color:#8A94A3;}',
        '#aogGrid .aog-gun-yok .aog-gun-say b, #aosGrid .aog-gun-yok .aog-gun-say b{color:#55606D;}',
        '#aogGrid .aog-gunsure, #aosGrid .aog-gunsure{display:none; font-size:.76rem; font-weight:700; color:#1B4F9C;}',
        '#aosGrid .aog-gunsure{color:#0E7C66;}',
        '#aogGrid.aog-sira-son .aog-gunsure:not(:empty), #aosGrid.aog-sira-son .aog-gunsure:not(:empty){display:block;}',
        /* SIRALAMA ÖZETİ (24.12.2026) */
        '.aoz{display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin:0 0 10px; padding:9px 12px; border:1px solid #D3E2FB; border-radius:12px; background:#F4F8FF;}',
        '.aoz-ad{flex:1 1 100%; font-size:.86rem; font-weight:900; color:#1B4F9C;}',
        '.aoz-ad small{font-size:.76rem; font-weight:700; color:#6B7F99; margin-inline-start:4px;}',
        '.aoz-cip{display:inline-flex; align-items:baseline; gap:6px; padding:3px 11px; border:1px solid #D5DEE8; border-radius:999px; background:#fff;',
        '  font-size:.8rem; font-weight:700; color:#55606D;}',
        '.aoz-cip b{font-size:1.12rem; font-weight:900; color:#1B4F9C; font-variant-numeric:tabular-nums;}',
        '.aoz-cip.kalan{background:transparent; border-style:dashed;}',
        '.aoz-cip.kalan b{color:#55606D;}',
        '.aoz-cip.sifir{opacity:.55;}',
        '#aosOzet .aoz{border-color:#CDEBE2; background:#F1FAF7;}',
        '#aosOzet .aoz-ad, #aosOzet .aoz-cip:not(.kalan) b{color:#0E7C66;}',
        /* DESTEK SÜZGECİ (30.12.2026) */
        '.ads-ayrinti{flex:1 1 100%; margin-inline-start:80px;}',
        '.ads-ayrinti summary{cursor:pointer; width:max-content; padding:4px 2px; font-size:.82rem; font-weight:800; color:#1B4F9C;}',
        '.ads-ayrinti > span{display:flex; flex-wrap:wrap; gap:6px; padding-top:4px;}',
        '.ads-sec{border:1.5px solid #E1E7EF; border-radius:999px; padding:6px 10px; font-family:inherit; font-size:.82rem; font-weight:800; color:#55606D;',
        '  background:#fff; max-width:100%; min-width:0;}',
        '.aog-suz.ads-cip small{font-size:.74rem; font-weight:700; opacity:.72; margin-inline-start:2px;}',
        '.aog-suz.ads-cip.sec{background:#B03A5B; border-color:#B03A5B; color:#fff;}',
        '[data-ads-madde]:empty{display:none;}',
        '.ads-madde .aik{color:#B03A5B;}',
        '@media (max-width:600px){.ads-ayrinti{margin-inline-start:0;} .ads-sec{flex:1 1 calc(50% - 6px);}}',
        /* öğrenci listesi (05.11.2026): öğretmen seçimi, kart satırları, öğretmen başlıkları */
        '#admin-student-list .aos-ogt{border:1.5px solid #E1E7EF; border-radius:999px; padding:6px 10px; font-family:inherit; font-size:.82rem;',
        '  font-weight:800; color:#55606D; background:#fff; max-width:260px;}',
        '#aosGrid .aog-alt small{color:#8A94A3; font-weight:700;}',
        '#aosGrid .aog-alt i{color:#A9B2BD;}',
        '#aosGrid .aos-ogt-baslik{color:#0E7C66;}',
        /* OTURUM SÜZGECİ (08.11.2026): oturum çipleri ayrı satırda, sayı soluk, seçili çip mor */
        '#admin-teacher-list .aog-oturum-grup{flex:1 1 100%; margin-inline-start:0;}',
        '#admin-teacher-list .aog-suz.aog-otr small{font-size:.74rem; font-weight:700; opacity:.72; margin-inline-start:2px;}',
        '#admin-teacher-list .aog-suz.aog-otr.sec{background:#6C3FB5; border-color:#6C3FB5; color:#fff;}',
        /* SÜZGEÇLER KOMPAKT (08.12.2026): tek satır araç çubuğu + açılır paneller + etkin süzgeç çipleri */
        '.aog-ara.aog-kompakt{flex-wrap:nowrap; gap:8px; margin:0 0 8px;}',
        '.aog-ara.aog-kompakt input{flex:1 1 140px; min-width:0; min-height:40px; box-sizing:border-box;}',
        '.aogk-tus{display:inline-flex; align-items:center; gap:6px; flex:0 0 auto; min-height:40px; padding:7px 11px; border:1.5px solid #E1E7EF;',
        '  border-radius:10px; background:#fff; color:#33404F; font-family:inherit; font-size:.84rem; font-weight:800; cursor:pointer; white-space:nowrap;',
        '  transition:border-color .15s, background .15s, color .15s;}',
        '.aog-ara.aog-kompakt .aogk-tus{box-sizing:border-box; height:42px; min-height:0; padding:0 11px; margin:0; box-shadow:none; line-height:1;}',
        '.aog-ara.aog-kompakt input{height:42px;}',
        '.aogk-tus svg{width:16px; height:16px; flex:none;}',
        '.aogk-tus .aogk-ok{width:14px; height:14px; transition:transform .2s;}',
        '.aogk-tus:hover{border-color:#BFD3F2;}',
        '.aogk-tus.acik{border-color:#1B4F9C; background:#EEF4FC; color:#1B4F9C;}',
        '.aogk-tus.acik .aogk-ok{transform:rotate(180deg);}',
        '.aogk-say{display:inline-flex; align-items:center; justify-content:center; min-width:19px; height:19px; padding:0 5px; box-sizing:border-box;',
        '  border-radius:999px; background:#1B4F9C; color:#fff; font-size:.72rem;}',
        '.aogk-say:empty{display:none;}',
        '.aogk-sira-ad{color:#8A94A3; font-weight:700;}',
        '.aogk-sira{color:#0E7C66; max-width:130px; overflow:hidden; text-overflow:ellipsis;}',
        '.aogk-panel{display:flex; flex-direction:column; gap:8px; margin:0 0 10px; padding:10px 12px; border:1px solid #DCE6F3;',
        '  border-radius:12px; background:#F6F9FD; animation:aogkGel .18s ease;}',
        '.aogk-panel[hidden]{display:none;}',
        '@keyframes aogkGel{from{opacity:0; transform:translateY(-4px);}to{opacity:1; transform:none;}}',
        '.aogk-grup{display:flex; flex-wrap:wrap; align-items:center; gap:6px;}',
        '.aogk-grup + .aogk-grup{padding-top:8px; border-top:1px dashed #DCE6F3;}',
        '.aogk-etiket{flex:0 0 74px; font-size:.7rem; font-weight:800; color:#8A94A3; letter-spacing:.08em; text-transform:uppercase;}',
        '.aogk-etkin{display:flex; flex-wrap:wrap; gap:6px; margin:-2px 0 10px;}',
        '.aogk-etkin:empty{display:none;}',
        '.aogk-cip{display:inline-flex; align-items:center; gap:4px; border:1px solid #C9DAF2; background:#EEF4FC; color:#1B4F9C; border-radius:999px;',
        '  padding:4px 6px 4px 10px; font-family:inherit; font-size:.78rem; font-weight:800; cursor:pointer;}',
        '.aogk-cip small{font-weight:700; color:#6B7F99;}',
        '.aogk-cip i{font-style:normal; display:inline-flex; align-items:center; justify-content:center; width:18px; height:18px; border-radius:50%;',
        '  background:#fff; color:#1B4F9C; font-size:.85rem; margin-inline-start:2px;}',
        '.aogk-cip.temizle{background:#fff; border-color:#E1E7EF; color:#8A94A3; padding-right:10px;}',
        '#admin-student-list .aogk-grup .aos-ogt{max-width:100%;}',
        '@media (prefers-reduced-motion: reduce){.aogk-panel{animation:none;} .aogk-tus .aogk-ok{transition:none;}}',
        '@media (max-width:600px){.aog-ara.aog-kompakt{flex-wrap:wrap;} .aog-ara.aog-kompakt input{flex:1 1 100%;}',
        '  .aog-ara.aog-kompakt .aogk-tus{flex:1 1 calc(50% - 4px); width:auto !important; max-width:calc(50% - 4px); min-width:0; justify-content:center;} .aogk-sira-ad{display:none;} .aogk-etiket{flex-basis:100%;}}',
        /* ÖĞRETMENLER VE ÖĞRENCİLER YAN YANA (12.11.2026): geniş ekranda iki eşit sütun, solda öğretmenler sağda öğrenciler */
        '#admin-onay-details.aog-iki-acik .aog-iki{display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:16px;',
        '  align-items:stretch; margin-top:14px; padding-top:14px; border-top:1px dashed #D5DEE8;}',
        '#admin-onay-details.aog-iki-acik .aog-bolum{margin-top:0; padding:12px 14px 14px; border:1px solid #E3E9F1; border-top:4px solid #1f5f99;',
        '  border-radius:14px; background:#FBFCFE; min-width:0;}',
        '#admin-onay-details.aog-iki-acik #admin-ogrenci-liste{border-top-color:#0E7C66;}',
        '#admin-onay-details.aog-iki-acik .aog-bolum > summary{cursor:default; font-size:1.15rem;}',
        '#admin-onay-details.aog-iki-acik .aog-bolum > summary::before, #admin-onay-details.aog-iki-acik .aog-bolum > summary small{display:none;}',
        '#admin-onay-details.aog-iki-acik #admin-teacher-list, #admin-onay-details.aog-iki-acik #admin-student-list{',
        '  max-height:max(460px, calc(100vh - 230px)) !important; margin-top:12px !important; margin-bottom:0 !important;}',
        /* Beklenen Destek kendi akordiyonunda: içteki başlık tekrar etmesin */
        '#admin-destek-details #admin-destek-ayar .dst-a-ust > b:first-child{display:none;}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
}
/* KAYIT TARİHİ (02.11.2026) — yönetici: "sırala kısmında kayıt tarihine göre de öğretmenleri
   sıralayabilelim". createdAt; yoksa onay isteği tarihi; o da yoksa sitede görüldüğü ilk gün. */
function _aogTms(t) {
    try {
        if (!t) return 0;
        if (typeof t.toDate === 'function') return t.toDate().getTime() || 0;
        if (typeof t.seconds === 'number') return t.seconds * 1000;
        if (typeof t === 'number') return t;
        var d = new Date(t).getTime();
        return isNaN(d) ? 0 : d;
    } catch (e) { return 0; }
}
/* SINIF TAZELİĞİ (08.11.2026): «yönetici onayladı» işareti istek belgesinde kalıcı durur; öğrenci sonradan
   yeniden istek gönderince (istekTarih yenilenir) eski onay geçerli sayılmaz. hesap/ogrencihesap.js →
   OH.yoneticiOnayGecerli ile aynı kural; öğretmenin tarayıcısı da eski onayla öğrenci eklemez. */
function _aoyOnayGecerli(v) {
    if (!v || !v.yoneticiOnay) return false;
    var y = _aogTms(v.yoneticiOnayTarih), i = _aogTms(v.istekTarih);
    return !(y && i && y < i);
}
/* Önerilen sınıf eskimiş onayla birlikte yazıldıysa (öğrenci kendisi seçmediyse) o da eskidir: seçim kutusunda
   hazır seçili gelmez, «önerilen sınıf» yazmaz — yönetici öğrenciyi yanlışlıkla yine eski sınıfa onaylamasın. */
function _aoyOneri(v) {
    if (!v || !v.onerilenLId || !v.onerilenCId) return false;
    return !(v.yoneticiOnay && !_aoyOnayGecerli(v) && !v.onerenOgrenci);
}
function _aogKayitMs(o) {
    var ms = _aogTms(o && o.createdAt) || _aogTms(o && o.onayIstekTarihi);
    if (!ms) {
        var g = o && o.kullanim && o.kullanim.gun, ilk = g ? Object.keys(g).sort()[0] : '';
        if (ilk) { var p = ilk.split('-'); ms = new Date(+p[0], +p[1] - 1, +p[2]).getTime() || 0; }
    }
    return ms || 0;
}
function _aogGun(ms) {
    try { return new Date(ms).toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' }); }
    catch (e) { return '—'; }
}
var _AOG_AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function _aogAy(ms) {
    if (!ms) return 'Kayıt tarihi bilinmeyen';
    var d = new Date(ms);
    return _AOG_AYLAR[d.getMonth()] + ' ' + d.getFullYear();
}

/* ==========================================================================
   GÜNLÜK KULLANIM (26.11.2026) — yönetici: "yönetici panelinde öğretmen öğrenci kısmında son kullanan
   kısmında o gün kaç öğretmenin kullandığını rakamla belirt, saat bazlı şöyle bi şey olsun mesela 1 saat
   kullanan 5 saat üstü kullanan". Seçimleri: gün başlıkları · saat saat dilimler.
   «Son kullanan» sıralamasında iki listede de (öğretmen · öğrenci) kartlar SON KULLANIM GÜNÜNE göre
   başlıklara ayrılır: Bugün · Dün · 24 Kasım Salı … Her başlıkta O GÜN siteyi kullananların sayısı
   (kullanim.gun'da o günün saniyesi olan ya da son görülmesi o gün olan herkes; yalnız o başlığın
   altındaki kartlar değil) ve o günkü etkin süreye göre altı dilim: 1 saatten az · 1–2 · 2–3 · 3–4 ·
   4–5 · 5 saat üstü (alt sınır dahil: tam 1 saat «1–2 sa»).
   · Sonraki günlerde yeniden girenin kartı kendi son gününün altındadır; başlık bunu yazar
     («bugün de giren 8, yukarıda»): başlıktaki sayı = altındaki kartlar + yukarıdakiler.
   · Bugün ve önceki 6 gün her zaman başlık olur (altında kart kalmasa da, o günün sayısı görünsün);
     daha eski günler yalnız kartı varsa. Hiç kaydı olmayanlar en sonda «Kullanım kaydı yok».
   · Sayılar ekrandaki süzgece ve aramaya uyar (yalnız GÖRÜNEN kartların sahipleri sayılır). Altında kart
     kalmayan sabit gün başlığı: süzgeç yokken hep görünür; bir süzgeç seçiliyken yalnız o gün kullananı
     varsa; arama yazılıyken ya da hiçbir kart uymuyorken gizlenir.
   · Kartta, yalnız bu sıralamada, o kişinin son kullanım günündeki süresi: «o gün 1 sa 20 dk».
   · Gün = kullanıcının cihazındaki tarih (sistem/kullanimsure.js → kullanim.gun anahtarı); son görülme
     sunucu damgası, yöneticinin saatine göre güne çevrilir. Ek sorgu yok.
   ========================================================================== */
var _AOG_DILIM = ['1 sa’ten az', '1–2 sa', '2–3 sa', '3–4 sa', '4–5 sa', '5 sa üstü'];
var _AOG_DILIM_UZUN = ['o gün 1 saatten az kullanan', 'o gün 1 saat ile 2 saat arası kullanan', 'o gün 2 saat ile 3 saat arası kullanan',
                       'o gün 3 saat ile 4 saat arası kullanan', 'o gün 4 saat ile 5 saat arası kullanan', 'o gün 5 saat ve üstü kullanan'];
var _AOG_HAFTA = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
var _AOG_SABIT_GUN = 7;                                   /* bugün + önceki 6 gün her zaman başlık */
/* bugünden i gün öncesinin anahtarı (YYYY-AA-GG; takvimle — yaz saati kaymasından etkilenmez) */
function _aogGunGeri(i) {
    var t = new Date();
    return _aosGunAd(new Date(t.getFullYear(), t.getMonth(), t.getDate() - i).getTime());
}
function _aogDilimNo(sn) {
    var s = Math.floor(Math.max(0, +sn || 0) / 3600);
    return s > 5 ? 5 : s;
}
/* gün başlığının adı: «Bugün · 26 Kasım Perşembe» · «Dün · …» · «24 Kasım Salı» (başka yılsa yılıyla) */
function _aogGunBaslikAd(anahtar) {
    var p = String(anahtar).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    if (isNaN(d.getTime())) return String(anahtar);
    var ad = d.getDate() + ' ' + _AOG_AYLAR[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') +
             ' ' + _AOG_HAFTA[d.getDay()];
    if (anahtar === _aogGunGeri(0)) return 'Bugün · ' + ad;
    if (anahtar === _aogGunGeri(1)) return 'Dün · ' + ad;
    return ad;
}
/* kişiler [{ son: ms, gun: { gün: saniye } }] → { gün: { n, d: [altı dilim], sonra } }
   n: o gün kullanan · d: o günkü süreye göre dilimler · sonra: o günden SONRA da girmiş olanlar (kartı yukarıda) */
function _aogGunSay(K) {
    var S = {};
    (K || []).forEach(function (k) {
        var son = k.son ? _aosGunAd(k.son) : '', gun = k.gun || {}, gor = {};
        Object.keys(gun).forEach(function (g) { if ((+gun[g] || 0) > 0) gor[g] = +gun[g]; });
        if (son && !(son in gor)) gor[son] = 0;          /* son görülmesi o gün: saniyesi henüz yazılmamış olsa da kullandı */
        Object.keys(gor).forEach(function (g) {
            var s = S[g] = S[g] || { n: 0, d: [0, 0, 0, 0, 0, 0], sonra: 0 };
            s.n++; s.d[_aogDilimNo(gor[g])]++;
            if (son && g < son) s.sonra++;
        });
    });
    return S;
}
/* başlığın içi. st: _aogGunSay'ın o günü (yoksa kullanan yok) · kisiAd: 'öğretmen' | 'öğrenci' · kartSay: altındaki görünen kart */
function _aogGunBaslikHtml(anahtar, st, kisiAd, kartSay) {
    if (!anahtar) return '<span class="aog-gun-ad">Kullanım kaydı yok</span><span class="aog-gun-say"><b>' + kartSay + '</b> ' + kisiAd + '</span>';
    var bugun = _aogGunGeri(0), h = '<span class="aog-gun-ad">' + _fbEsc(_aogGunBaslikAd(anahtar)) + '</span>';
    if (!st || !st.n) return h + '<span class="aog-gun-say sifir">' + (anahtar === bugun ? 'henüz kullanan yok' : 'kullanan yok') + '</span>';
    h += '<span class="aog-gun-say"><b>' + st.n + '</b> ' + kisiAd + ' kullandı</span><span class="aog-gun-dilim">';
    for (var i = 0; i < _AOG_DILIM.length; i++) {
        h += '<span class="aog-gd' + (st.d[i] ? '' : ' sifir') + '" data-aog-dilim="' + i + '" title="' + _AOG_DILIM_UZUN[i] + ' ' + kisiAd + ' sayısı">' +
             _AOG_DILIM[i] + ' <b>' + st.d[i] + '</b></span>';
    }
    h += '</span>';
    if (st.sonra) {
        var ne = anahtar === _aogGunGeri(1) ? 'bugün de' : 'sonra da';
        h += '<span class="aog-gun-not">' + (st.sonra >= st.n ? 'hepsi ' + ne + ' girdi' : ne + ' giren ' + st.sonra) + ', yukarıda</span>';
    }
    return h;
}
/* «Son kullanan» sıralaması: kartları (yeniden eskiye sıralı) gün başlıklarıyla ızgaraya dizer. sonAl(kart) → ms */
function _aogGunBasliklariKur(grid, kartlar, bos, sonAl) {
    var sabit = [], basildi = {}, si = 0, i;
    for (i = 0; i < _AOG_SABIT_GUN; i++) sabit.push(_aogGunGeri(i));
    var koy = function (anahtar, sabitMi) {
        if (basildi[anahtar]) return;
        basildi[anahtar] = 1;
        var b = document.createElement('div');
        b.className = 'aog-harf aog-gun' + (sabitMi ? ' aog-gun-sabit' : '') + (anahtar ? '' : ' aog-gun-yok');
        b.setAttribute('data-aog-gun', anahtar);
        grid.insertBefore(b, bos);
    };
    kartlar.forEach(function (k) {
        var ms = sonAl(k), a = ms ? _aosGunAd(ms) : '';
        /* bu karttan önce gelen sabit günler (kartın gününden yeni ya da aynı; kayıtsız karttan önce hepsi) */
        while (si < sabit.length && (!a || sabit[si] >= a)) { koy(sabit[si], true); si++; }
        koy(a, false);
        grid.insertBefore(k, bos);
    });
    while (si < sabit.length) { koy(sabit[si], true); si++; }
}
/* gün başlıklarının sayıları — yalnız GÖRÜNEN kartların sahipleri sayılır (süzgeç + arama). kisiAl(kart) → { son, gun }.
   sabitKip — altında kart kalmayan sabit gün başlıkları: 2 = hepsi görünür (süzgeç yok) · 1 = yalnız o gün kullananı
   olanlar (bir süzgeç seçili) · 0 = hiçbiri (arama yazılı ya da hiçbir kart uymuyor) */
function _aogGunBasliklariDoldur(grid, kartSecici, kisiAl, kisiAd, sabitKip) {
    if (!grid) return;
    var bas = grid.querySelectorAll('.aog-gun');
    if (!bas.length) return;
    var K = [];
    [].forEach.call(grid.querySelectorAll(kartSecici), function (k) {
        if (k.style.display === 'none') return;
        var o = kisiAl(k);
        if (o) K.push(o);
    });
    var S = _aogGunSay(K);
    [].forEach.call(bas, function (b) {
        var a = b.getAttribute('data-aog-gun') || '', n = 0, e = b.nextElementSibling;
        while (e && !e.classList.contains('aog-harf')) {
            if (e.classList.contains('aog-kart') && e.style.display !== 'none') n++;
            e = e.nextElementSibling;
        }
        b.innerHTML = _aogGunBaslikHtml(a, S[a], kisiAd, n);
        b.setAttribute('data-aog-n', (a && S[a]) ? S[a].n : 0);
        b.classList.toggle('aog-gun-bos', !!a && !(S[a] && S[a].n));          /* o gün kullanan yok: ince satır */
        var kullanan = (a && S[a]) ? S[a].n : 0;
        b.style.display = (n || (b.classList.contains('aog-gun-sabit') && (sabitKip === 2 || (sabitKip === 1 && kullanan > 0)))) ? '' : 'none';
    });
}

/* ==========================================================================
   SIRALAMA ÖZETİ (24.12.2026) — yönetici: "en çok kullananlara bakarken saate göre bi özet olsun örneğin 5 saat üstü
   kullanan kaç öğretmen var, 10, 15, 20, 25, 50, 100 gibi, diğer filtrelere de özel özetler ekle mantıklıysa".
   Listenin üstünde, seçili sıralamaya göre kişi sayıları. «N üstü» birikimlidir ve sınır dahildir (100 saat kullanan
   5, 10 … üstünde de sayılır); sondaki kesik çizgili çipler dışarıda kalanlardır.
   · Öğretmen: sure · son · ogrenci · kayit · oturum · tahta. Öğrenci: sure · son · kayit. Ada ya da öğretmene göre
     sıralamada özet yok. «Tahta» süzgeci seçiliyken tahta özeti, sıralama ne olursa olsun, ayrıca çıkar.
   · Yalnız GÖRÜNEN kartlar sayılır (süzgeç + arama). Ek sorgu yok.
   ========================================================================== */
var _AOZ = {
    sure:    { ad: 'Toplam süre',    alan: 'sure',    kat: 3600, sinir: [5, 10, 15, 20, 25, 50, 100], ek: ' sa üstü', az: '5 saatten az', yok: 'kullanım kaydı yok' },
    tahta:   { ad: 'Tahta süresi',   alan: 'tahta',   kat: 3600, sinir: [1, 5, 10, 20, 50], ek: ' sa üstü', az: '1 saatten az', yok: 'tahta kullanmamış', enAz: 60 },
    ogrenci: { ad: 'Öğrenci sayısı', alan: 'ogrenci', kat: 1, sinir: [10, 25, 50, 100, 200], ek: '+', az: '1–9', yok: 'öğrencisi yok' },
    oturum:  { ad: 'Oturum sayısı',  alan: 'oturum',  kat: 1, sinir: [5, 10, 20, 50, 100], ek: '+', az: '1–4', yok: 'oturumu yok' },
    son:     { ad: 'Son görülme',    alan: 'son',     gun: [1, 7, 30], eski: '30 günden uzun süredir girmeyen', yok: 'kullanım kaydı yok' },
    kayit:   { ad: 'Kayıt tarihi',   alan: 'kayit',   gun: [1, 7, 30, 90], eski: '90 günden eski', yok: 'kayıt tarihi yok' }
};
/* değerler (sn, adet ya da ms) → [{ yazi, n, kalan }] */
function _aozSay(T, D) {
    var say = function (f) { return D.filter(f).length; }, C, enAz = T.enAz || 1;
    if (T.gun) {                                             /* takvim günüyle: 7 = bugün ve önceki 6 gün */
        C = T.gun.map(function (g) {
            var ilk = _aogGunGeri(g - 1);
            return { yazi: g === 1 ? 'bugün' : 'son ' + g + ' gün', n: say(function (v) { return v > 0 && _aosGunAd(v) >= ilk; }) };
        });
        C.push({ yazi: T.eski, n: say(function (v) { return v > 0; }) - C[C.length - 1].n, kalan: true });
    } else {
        C = T.sinir.map(function (s) { return { yazi: s + T.ek, n: say(function (v) { return v >= s * T.kat; }) }; });
        C.push({ yazi: T.az, n: say(function (v) { return v >= enAz && v < T.sinir[0] * T.kat; }), kalan: true });
    }
    C.push({ yazi: T.yok, n: say(function (v) { return v < enAz; }), kalan: true });
    return C;
}
/* on: 'aog' | 'aos' (kart sınıfı ve data- öneki) · turler: _AOZ anahtarları */
function _aozCiz(on, turler, kisiAd) {
    var kutu = document.getElementById(on + 'Ozet');
    if (!kutu) return;
    if (_adsEtkin(on)) turler = [];                              /* DESTEK SÜZGECİ: yalnız destek özeti (_adsCiz) */
    var K = [].filter.call(document.querySelectorAll('#' + on + 'Grid .' + on + '-kart'), function (k) { return k.style.display !== 'none'; });
    kutu.innerHTML = !K.length ? '' : turler.filter(function (t) { return _AOZ[t]; }).map(function (t) {
        var T = _AOZ[t], D = K.map(function (k) { return parseFloat(k.getAttribute('data-' + on + '-' + T.alan)) || 0; });
        return '<div class="aoz" data-aoz="' + t + '"><span class="aoz-ad">' + T.ad + ' <small>' + K.length + ' ' + kisiAd + '</small></span>' +
            _aozSay(T, D).map(function (c) {
                return '<span class="aoz-cip' + (c.kalan ? ' kalan' : '') + (c.n ? '' : ' sifir') + '" title="' + K.length + ' ' + kisiAd + ' içinde %' +
                    Math.round(c.n * 100 / K.length) + '">' + c.yazi + ' <b>' + c.n + '</b></span>';
            }).join('') + '</div>';
    }).join('');
}

/* ==========================================================================
   DESTEK SÜZGECİ (30.12.2026) — yönetici: "öğretmen öğrenci filtrelerinde destek olanları da göreyim onlara da detaylı
   filtre ekle". İki listede ortak (on: 'aog' öğretmen | 'aos' öğrenci); öbür süzgeçler ve aramayla birlikte uygulanır.
   · SADE (30.12.2026, Geylani: "destek filtresi sade olsun"): dört çip — Hepsi · Destek verenler · Onay bekleyen · Vermeyenler.
     Dönem, tutar ve son destek kapalı «Ayrıntı» satırında. Yeni bilgi çip olarak eklenmez.
   · Ayrıntı yalnız destek verenleri bırakır. Dönem seçiliyse tutar o döneme sayılan tutardır, değilse toplam. Dönem = desteğin
     SAYILDIĞI dönem (fazlası sonraki döneme geçer; hesap/destek.js dagit / ogrKapsamHesap).
   · Veri KidefDestek.listeVerisi'nden (yönetici defteri); gelene dek ya da okunamazsa süzgeç kimseyi yanlış sınıfa koymaz.
   · Eski «Destek bildirimi» çipi (Durum) buraya taşındı: «Onay bekleyen».
   ========================================================================== */
var _ads = { hal: 'bekle', aog: { d: 'hepsi', dn: '', tt: '', sn: '' }, aos: { d: 'hepsi', dn: '', tt: '', sn: '' }, kisi: { aog: {}, aos: {} } };
var _ADS_DURUM = [
    ['hepsi', 'Hepsi', ''],
    ['veren', 'Destek verenler', 'En az bir onaylı desteği olan herkes'],
    ['bekleyen', 'Onay bekleyen', 'Ödeme bildirimi onayını bekleyen'],
    ['yok', 'Vermeyenler', 'Desteği de bekleyen bildirimi de yok']
];
var _ADS_TUTAR = [['a', '500 TL altı', 1, 499], ['b', '500 – 999 TL', 500, 999], ['c', '1.000 – 1.499 TL', 1000, 1499],
                  ['d', '1.500 – 2.999 TL', 1500, 2999], ['e', '3.000 TL ve üstü', 3000, Infinity]];
var _ADS_SON = [['7', 'Son 7 gün'], ['30', 'Son 30 gün'], ['90', 'Son 90 gün'], ['eski', '90 günden eski']];
function _adsTl(n) { return Math.round(+n || 0).toLocaleString('tr-TR') + ' TL'; }
function _adsKok(on) { return document.getElementById(on === 'aog' ? 'admin-teacher-list' : 'admin-student-list'); }
function _adsDonemAd(kod) { return String(kod).replace(/^(\d{4})-\d{2}\/(\d)$/, function (m, y, n) { return y + '-' + (+y + 1) + ' · ' + n + '. dönem'; }); }
function _adsEtkin(on) { var s = _ads[on]; return s.d !== 'hepsi' || !!(s.dn || s.tt || s.sn); }
function _adsDurumUyar(x, d) {
    if (d === 'hepsi') return true;
    if (d === 'veren') return x.toplam > 0;
    if (d === 'bekleyen') return x.bek > 0;
    return x.durum === 'yok' || x.durum === 'ilkay';
}
function _adsUyar(on, uid) {
    if (!_adsEtkin(on)) return true;
    var s = _ads[on], x = _ads.kisi[on][uid];
    if (!x || !_adsDurumUyar(x, s.d)) return false;
    if (!(s.dn || s.tt || s.sn)) return true;
    if (!(x.toplam > 0)) return false;
    var tutar = s.dn ? (+x.donemler[s.dn] || 0) : x.toplam;
    if (s.dn && !(tutar > 0)) return false;
    if (s.tt) {
        var T = _ADS_TUTAR.filter(function (t) { return t[0] === s.tt; })[0];
        if (T && !(tutar >= T[2] && tutar <= T[3])) return false;
    }
    if (s.sn) {
        var son90 = x.son > 0 && _aosGunAd(x.son) >= _aogGunGeri(89);
        if (s.sn === 'eski') { if (!x.son || son90) return false; }
        else if (!x.son || _aosGunAd(x.son) < _aogGunGeri(+s.sn - 1)) return false;
    }
    return true;
}
/* süzgeç panelindeki «Destek» bölümü */
function _adsPanel(on) {
    var s = _ads[on];
    var sec = function (alan, ad, uzun, L) {
        return '<select class="ads-sec" data-ads-sec="' + alan + '" data-ad="' + uzun + '" aria-label="' + uzun +
            '" onchange="adminDestekSec(\'' + on + '\', \'' + alan + '\', this.value)"><option value="">' + ad + ': hepsi</option>' +
            L.map(function (x) { return '<option value="' + x[0] + '"' + (s[alan] === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>';
    };
    return '<div class="aogk-grup ads-grup" data-ad="Destek"><span class="aogk-etiket">Destek</span>' +
        _ADS_DURUM.map(function (d) {
            return '<button type="button" class="aog-suz ads-cip' + (s.d === d[0] ? ' sec' : '') + '" data-ads-d="' + d[0] + '"' + (d[2] ? ' title="' + d[2] + '"' : '') +
                ' onclick="adminDestekSec(\'' + on + '\', \'d\', \'' + d[0] + '\')">' + (d[0] === 'veren' ? _aik('kalp') : '') + d[1] +
                (d[0] === 'hepsi' ? '' : ' <small data-ads-n="' + d[0] + '"></small>') + '</button>';
        }).join('') +
        '<details class="ads-ayrinti"' + (s.dn || s.tt || s.sn ? ' open' : '') + '><summary>Ayrıntı</summary><span>' + sec('dn', 'Dönem', 'Destek dönemi', []) + sec('tt', 'Tutar', 'Destek tutarı', _ADS_TUTAR) + sec('sn', 'Son destek', 'Son destek', _ADS_SON) + '</span></details></div>';
}
function _adsSuz(on) { if (on === 'aog') adminOgretmenSuz(); else adminOgrenciSuz(); }
window.adminDestekSec = function (on, alan, deger) {
    if (!_ads[on]) return;
    _ads[on][alan] = deger;
    _adsSuz(on);
};
/* süzgeç uygulanınca: seçili çip, boş liste yazısı ve destek özeti */
function _adsCiz(on, kisiAd) {
    var kok = _adsKok(on), s = _ads[on]; if (!kok) return;
    [].forEach.call(kok.querySelectorAll('.ads-cip'), function (b) { b.classList.toggle('sec', b.getAttribute('data-ads-d') === s.d); });
    var bos = document.getElementById(on + 'Bos');
    if (bos) bos.textContent = (_adsEtkin(on) && _ads.hal !== 'tamam')
        ? (_ads.hal === 'hata' ? 'Destek kayıtları okunamadı; «Yenile» ile yeniden deneyin.' : 'Destek kayıtları yükleniyor…')
        : 'Bu süzgece uyan ' + kisiAd + ' yok.';
    var kutu = document.getElementById(on + 'Ozet');
    if (!kutu || _ads.hal !== 'tamam' || !(_adsEtkin(on) || (on === 'aog' ? _aogSira : _aos.sira) === 'destek')) return;
    var n = 0, veren = 0, top = 0, dn = 0, bek = 0, bekT = 0;
    [].forEach.call(kok.querySelectorAll('.' + on + '-kart'), function (k) {
        if (k.style.display === 'none') return;
        n++;
        var x = _ads.kisi[on][k.getAttribute('data-' + on + '-uid')]; if (!x) return;
        if (x.toplam > 0) veren++;
        top += x.toplam; bek += x.bek; bekT += x.bekTutar;
        if (s.dn) dn += +x.donemler[s.dn] || 0;
    });
    if (!n || !(top || bek || s.dn)) return;
    var cip = function (yazi, b, sifir) { return '<span class="aoz-cip' + (sifir ? ' sifir' : '') + '">' + yazi + ' <b>' + b + '</b></span>'; };
    kutu.insertAdjacentHTML('afterbegin', '<div class="aoz" data-aoz="ads"><span class="aoz-ad">Destek <small>' + n + ' ' + kisiAd + '</small></span>' +
        (s.d === 'hepsi' && veren < n ? cip('destek veren', veren, !veren) : '') + (top ? cip('toplam', _adsTl(top)) : '') +
        (s.dn ? cip(_adsDonemAd(s.dn), _adsTl(dn), !dn) : '') +
        (bek ? cip('onay bekleyen bildirim', bek + ' · ' + _adsTl(bekT)) : '') + '</div>');
}
/* kişi kartındaki destek satırı */
function _adsMadde(x) {
    if (!x || !(x.toplam > 0 || x.bek)) return '';
    var y = x.toplam > 0 ? 'destek <b>' + _adsTl(x.toplam) + '</b>' + (x.son ? ' · son ' + _aogGun(x.son) : '') : '';
    if (x.bek) y += (y ? ' · ' : '') + '<i>' + _adsTl(x.bekTutar) + ' onay bekliyor</i>';
    return _aogMadde('kalp', y, 'genis ads-madde');
}
function _adsYerlestir(on) {
    var kok = _adsKok(on), K = _ads.kisi[on], grid = document.getElementById(on + 'Grid');
    if (!kok || !grid) return;
    var tamam = _ads.hal === 'tamam', say = {}, donem = {};
    [].forEach.call(grid.querySelectorAll('.' + on + '-kart'), function (k) {
        var x = K[k.getAttribute('data-' + on + '-uid')];
        k.setAttribute('data-' + on + '-destek', x ? x.toplam : 0);
        var m = k.querySelector('[data-ads-madde]'); if (m) m.innerHTML = _adsMadde(x);
        if (!x) return;
        _ADS_DURUM.forEach(function (d) { if (_adsDurumUyar(x, d[0])) say[d[0]] = (say[d[0]] || 0) + 1; });
        Object.keys(x.donemler).forEach(function (kod) { if (x.donemler[kod] > 0) donem[kod] = (donem[kod] || 0) + 1; });
    });
    [].forEach.call(kok.querySelectorAll('[data-ads-n]'), function (e) { e.textContent = tamam ? '(' + (say[e.getAttribute('data-ads-n')] || 0) + ')' : ''; });
    var sel = kok.querySelector('[data-ads-sec="dn"]');
    if (sel && tamam) {
        if (_ads[on].dn && !donem[_ads[on].dn]) _ads[on].dn = '';
        sel.innerHTML = '<option value="">Dönem: hepsi</option>' + Object.keys(donem).sort().reverse().map(function (kod) {
            return '<option value="' + _aosAttr(kod) + '"' + (_ads[on].dn === kod ? ' selected' : '') + '>' + _fbEsc(_adsDonemAd(kod)) + ' (' + donem[kod] + ')</option>';
        }).join('');
    }
    if ((on === 'aog' ? _aogSira : _aos.sira) === 'destek') { if (on === 'aog') adminOgretmenSirala(); else adminOgrenciSirala(); }
    else _adsSuz(on);
}
/* liste çizilince ve destek kaydı değişince (hesap/destek.js › rozetleriYenile2) */
window.adminDestekTazele = function () {
    if (!document.getElementById('aogGrid') && !document.getElementById('aosGrid')) return;
    var soz = (window.KidefDestek && KidefDestek.listeVerisi) ? KidefDestek.listeVerisi() : Promise.reject(new Error('destek.js yok'));
    return soz.then(function (al) {
        var A = {}, S = {};
        Object.keys(_adminOgretmenler || {}).forEach(function (u) { A[u] = al(u, _adminOgretmenler[u].doc, false); });
        (_aos.L || []).forEach(function (o) { S[o.uid] = al(o.uid, o.doc, true); });
        _ads.kisi = { aog: A, aos: S }; _ads.hal = 'tamam';
    }).catch(function (e) {
        if (_ads.hal !== 'tamam') _ads.hal = 'hata';                 /* eldeki eski bilgi varsa o kalır */
        try { console.warn('destek süzgeci:', (e && e.message) || e); } catch (x) { }
    }).then(function () { _adsYerlestir('aog'); _adsYerlestir('aos'); });
};

/* ==========================================================================
   SAYAÇ KUTUSU — ÖĞRETMEN VE ÖĞRENCİ SAYISI (02.11.2026 · 05.11.2026)
   02.11 — yönetici: "yönetici giriş yaptığında güncel öğretmen sayısı en üstte görünsün …" (o gün
   sayma animasyonu, yaylanma ve esneme ile).
   05.11 — yönetici: "öğretmen kısmını açıncaki rakam animasyonunu kaldıralım, en son rakam neyse o
   görünsün, öğrencilerde de rakam görünsün": animasyon kalktı; bilinen son sayı anında yazılır,
   taze sayı gelince sessizce değişir. Kutuda iki sayı: 👨‍🏫 öğretmen · 🎓 öğrenci.
   · Yalnız yönetici, panelin en üstünde. Öğretmenlere hiçbir yerde görünmez (sayı belli olmasın).
   · Öğretmen: kullanicilar'da role=='teacher' (öğretmen listesindeki kutuyla aynı). Öğrenci:
     role=='student' ya da rolü hiç yazılmamış eski hesaplar (öğrenci listesiyle aynı) = bütün
     belgeler − öğretmenler − yöneticiler. Firestore REST runAggregationQuery/count ile, üç sayım
     paralel (bütün listeyi okumadan; her sayım 1 okuma). REST kalıcı reddederse (kural, anahtar)
     kullanicilar okumasından sayılır (öğrenci listesiyle ortak 10 dk önbellek).
   · Ne zaman: yönetici girince (panel arkada çizilir); panel açılırken 60 sn'den eskiyse; öğretmen
     ya da öğrenci listesi okununca listeden; yeni öğretmen kaydı (canlı onay dinleyicisi) gelince.
     Son sayılar tarayıcıda (kidef_ogs_son): sayım gecikirse kutu onlarla açılır. Hiç sayı yoksa
     1,2 sn sonra «—».
   ========================================================================== */
var _ogs = { n: null, t: 0, taze: false, o: null, ot: 0, oTaze: false, gorunur: false, gozcu: null, hedef: null,
             istek: null, surer: false, restYok: false, tekrar: false, sonIstek: 0, zam: [], bosZam: null, bek: null };
var OGS_DEPO = 'kidef_ogs_son', OGS_TTL = 60e3;

function _ogsBicim(n) {
    if (n == null || !isFinite(n)) return '—';
    try { return Number(n).toLocaleString('tr-TR'); } catch (e) { return String(n); }
}
function _ogsSayiMi(x) { return typeof x === 'number' && isFinite(x) && x >= 0; }
function _ogsDepoOku() {
    try {
        var v = JSON.parse(localStorage.getItem(OGS_DEPO) || 'null');
        if (!v) return;
        if (_ogs.n == null && _ogsSayiMi(v.n)) { _ogs.n = v.n; _ogs.t = +v.t || 0; _ogs.taze = false; }
        if (_ogs.o == null && _ogsSayiMi(v.o)) { _ogs.o = v.o; _ogs.ot = +v.ot || 0; _ogs.oTaze = false; }
    } catch (e) { }
}
function _ogsDepoYaz() {
    try { localStorage.setItem(OGS_DEPO, JSON.stringify({ n: _ogs.n, t: _ogs.t, o: _ogs.o, ot: _ogs.ot })); } catch (e) { }
}
function _ogsStil() {
    if (document.getElementById('ogs-stil')) return;
    var st = document.createElement('style');
    st.id = 'ogs-stil';
    st.textContent = [
        '.ogs-kutu{display:flex; align-items:center; flex-wrap:wrap; gap:10px 0; margin:0 0 16px; padding:12px 24px 12px 14px;',
        '  border-radius:18px; border:1px solid #D3E2FB;',
        '  background:linear-gradient(120deg,#EEF4FF 0%,#F8FBFF 55%,#EAF7F3 100%); box-shadow:0 6px 18px rgba(27,79,156,.08);}',
        '.ogs-kutu.ogs-ilk{visibility:hidden;}',
        '.ogs-oge{display:flex; align-items:center; gap:14px; min-width:0; padding:2px 28px 2px 0;}',
        '.ogs-oge + .ogs-oge{border-inline-start:1px solid #D3E2FB; padding-inline-start:28px;}',
        '.ogs-simge{flex:0 0 auto; width:56px; height:56px; border-radius:16px; display:flex; align-items:center;',
        '  justify-content:center; font-size:1.9rem; background:#fff; box-shadow:0 2px 8px rgba(27,79,156,.12);}',
        '.ogs-sayi{display:inline-block; font-size:3.4rem; line-height:1; font-weight:900; color:#1B4F9C;',
        '  letter-spacing:-.02em; font-variant-numeric:tabular-nums; min-width:1ch;}',
        '.ogs-ogr .ogs-sayi{color:#0E7C66;}',
        '.ogs-sayi.ogs-bos{color:#B8C1CC;}',
        '.ogs-yazi{display:flex; flex-direction:column; font-size:1.15rem; font-weight:800; color:#2c3e50; line-height:1.15;}',
        '.ogs-yazi small{font-size:.8rem; font-weight:700; color:#8A94A3; margin-top:2px;}',
        '@media (max-width:560px){ .ogs-kutu{padding:10px 14px 10px 12px; gap:8px 0;}',
        '  .ogs-oge{gap:10px; padding:2px 14px 2px 0;} .ogs-oge + .ogs-oge{border:0; padding-inline-start:0;}',
        '  .ogs-simge{width:44px; height:44px; font-size:1.4rem;} .ogs-sayi{font-size:2.4rem;} .ogs-yazi{font-size:.95rem;} }'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
}
function _ogsEtiket() {
    var p = [];
    if (_ogs.n != null) p.push(_ogsBicim(_ogs.n) + ' kayıtlı öğretmen');
    if (_ogs.o != null) p.push(_ogsBicim(_ogs.o) + ' kayıtlı öğrenci');
    return p.length ? p.join(', ') : 'Kayıtlı öğretmen ve öğrenci sayısı';
}
function _ogsOge(tur, simge, id, v, yazi) {
    return '<span class="ogs-oge ogs-' + tur + '" aria-hidden="true">' +
             '<span class="ogs-simge">' + simge + '</span>' +
             '<b class="ogs-sayi" id="' + id + '">' + (v == null ? '' : _ogsBicim(v)) + '</b>' +
             '<span class="ogs-yazi">' + yazi + '<small>kayıtlı</small></span>' +
           '</span>';
}
/* renderAdminPanel içinde, en üstte: bilinen son sayılar anında yazılır (animasyon yok) */
function _ogsHtml() {
    _ogsStil(); _ogsDepoOku();
    var bilinen = _ogs.n != null || _ogs.o != null;
    return '<div class="ogs-kutu' + (bilinen ? '' : ' ogs-ilk') + '" id="ogs-kutu" role="status" aria-label="' + _ogsEtiket() + '">' +
             _ogsOge('ogt', _aik('ogretmen', 'tek'), 'ogs-sayi', _ogs.n, 'öğretmen') +
             _ogsOge('ogr', _aik('ogrenci', 'tek'), 'ogs-sayi-ogr', _ogs.o, 'öğrenci') +
           '</div>';
}
function _ogsZaman(f, ms) { var id = setTimeout(f, ms); _ogs.zam.push(id); return id; }
function _ogsDur() {
    _ogs.zam.forEach(function (id) { clearTimeout(id); });
    _ogs.zam = []; _ogs.bosZam = null;
}
function _ogsYaz(id, v) {
    var s = document.getElementById(id);
    if (s && v != null) { s.textContent = _ogsBicim(v); s.classList.remove('ogs-bos'); }
}
/* bir süre sayı gelmezse (çevrimdışı, ilk giriş) o sayı «—» */
function _ogsBosBekle() {
    if (_ogs.bosZam) return;
    _ogs.bosZam = _ogsZaman(function () {
        _ogs.bosZam = null;
        var k = document.getElementById('ogs-kutu');
        if (!k) return;
        k.classList.remove('ogs-ilk');
        [['ogs-sayi', _ogs.n], ['ogs-sayi-ogr', _ogs.o]].forEach(function (p) {
            var s = document.getElementById(p[0]);
            if (s && p[1] == null) { s.textContent = '—'; s.classList.add('ogs-bos'); }
        });
        k.setAttribute('aria-label', _ogsEtiket());
    }, 1200);
}
/* bilinen sayıları yazar — animasyon yok (05.11.2026) */
function _ogsGoster() {
    var kutu = document.getElementById('ogs-kutu');
    if (!kutu) return;
    if (_ogs.n == null && _ogs.o == null) { _ogsBosBekle(); return; }
    kutu.classList.remove('ogs-ilk');
    _ogsYaz('ogs-sayi', _ogs.n); _ogsYaz('ogs-sayi-ogr', _ogs.o);
    kutu.setAttribute('aria-label', _ogsEtiket());
    if (_ogs.n == null || _ogs.o == null) _ogsBosBekle();
}
/* yeni öğretmen sayısı: sayımdan ya da öğretmen listesinden (t: alındığı an; eskisi yenisini ezmez) */
function _ogsBildir(n, t) {
    n = +n; t = +t || Date.now();
    if (!isFinite(n) || n < 0) return;
    if (_ogs.taze && t < _ogs.t) return;
    _ogs.n = n; _ogs.t = t; _ogs.taze = true;
    _ogsDepoYaz(); _ogsGoster();
}
/* yeni öğrenci sayısı: sayımdan ya da öğrenci listesinden (05.11.2026) */
function _ogsBildirOgr(n, t) {
    n = +n; t = +t || Date.now();
    if (!isFinite(n) || n < 0) return;
    if (_ogs.oTaze && t < _ogs.ot) return;
    _ogs.o = n; _ogs.ot = t; _ogs.oTaze = true;
    _ogsDepoYaz(); _ogsGoster();
}
/* Firestore REST count — rol: 'teacher' | 'admin' | null (bütün belgeler). Kurallar yöneticinin
   kimliğiyle denetlenir; her sayım 1 okuma faturalanır. null döner: alınamadı (4xx → restYok). */
function _ogsRestSay(op, jeton, rol) {
    var iptal = (typeof AbortController === 'function') ? new AbortController() : null;
    var sure = setTimeout(function () { try { if (iptal) iptal.abort(); } catch (e) { } }, 8000);
    var sorgu = { from: [{ collectionId: 'kullanicilar' }] };
    if (rol) sorgu.where = { fieldFilter: { field: { fieldPath: 'role' }, op: 'EQUAL', value: { stringValue: rol } } };
    return fetch('https://firestore.googleapis.com/v1/projects/' + encodeURIComponent(op.projectId) +
                 '/databases/(default)/documents:runAggregationQuery' + (op.apiKey ? '?key=' + encodeURIComponent(op.apiKey) : ''), {
        method: 'POST', cache: 'no-store', credentials: 'omit', signal: iptal ? iptal.signal : undefined,
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + jeton },
        body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: sorgu, aggregations: [{ alias: 'n', count: {} }] } })
    }).then(function (r) {
        if (!r || !r.ok) {
            /* kalıcı ret (kural, adres, anahtar): bu oturumda listeden sayılır */
            if (r && /^(400|401|403|404)$/.test(String(r.status))) _ogs.restYok = true;
            throw new Error('http ' + (r && r.status));
        }
        return r.json();
    }).then(function (j) {
        var L = Array.isArray(j) ? j : [j];
        for (var i = 0; i < L.length; i++) {
            var f = L[i] && L[i].result && L[i].result.aggregateFields && L[i].result.aggregateFields.n;
            if (f) { var v = +(f.integerValue != null ? f.integerValue : f.doubleValue); if (isFinite(v)) return v; }
        }
        throw new Error('sayı yok');
    }).then(function (v) { clearTimeout(sure); return v; },
            function (e) {
                clearTimeout(sure);
                try { console.warn((rol || 'kullanıcı') + ' sayısı alınamadı:', (e && (e.message || e.name)) || e); } catch (x) { }
                return null;
            });
}
/* üç sayım paralel: öğretmen · bütün belgeler · yönetici → {n: öğretmen, o: öğrenci} (o hesaplanamadıysa null) */
function _ogsSay() {
    if (_ogs.istek) return _ogs.istek;
    var u = null, op = null;
    try { u = firebase.auth().currentUser; op = (firebase.app && firebase.app().options) || null; } catch (e) { }
    if (!u || typeof u.getIdToken !== 'function' || !op || !op.projectId || typeof fetch !== 'function')
        return Promise.resolve(null);
    _ogs.istek = u.getIdToken().then(function (jeton) {
        return Promise.all([_ogsRestSay(op, jeton, 'teacher'), _ogsRestSay(op, jeton, null), _ogsRestSay(op, jeton, 'admin')]);
    }).then(function (r) {
        _ogs.istek = null;
        if (r[0] == null) return null;
        return { n: r[0], o: (r[1] != null && r[2] != null) ? Math.max(0, r[1] - r[0] - r[2]) : null };
    }, function (e) {
        _ogs.istek = null;
        try { console.warn('sayım yapılamadı:', (e && (e.message || e.name)) || e); } catch (x) { }
        return null;
    });
    return _ogs.istek;
}
/* yedek yol (REST kalıcı reddederse): kullanicilar okunur, iki sayı da oradan — öğrenci listesiyle
   ortak 10 dk önbellek ('ogrenci' = bütün kullanıcılar) */
function _ogsListedenSay(zorla) {
    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) return Promise.resolve(null);
    return _abSnap('ogrenci', function () {
        return firebase.firestore().collection('kullanicilar').get();
    }, !zorla).then(function (snap) {
        var n = 0, o = 0;
        snap.forEach(function (d) { var v = d.data() || {}; if (v.role === 'teacher') n++; else if (v.role === 'student' || !v.role) o++; });
        return { n: n, o: o, t: (_abOnbellek.ogrenci && _abOnbellek.ogrenci.t) || Date.now() };
    }, function () { return null; });
}
function _ogsTazele(zorla) {
    if (_ogs.surer) { if (zorla) _ogs.tekrar = true; return; }
    var ttl = _ogs.restYok ? AB_TTL : OGS_TTL, simdi = Date.now();
    var tazeN = _ogs.taze && simdi - _ogs.t < ttl, tazeO = _ogs.oTaze && simdi - _ogs.ot < ttl;
    if (!zorla && tazeN && tazeO) return;
    if (!zorla && simdi - _ogs.sonIstek < 15e3) return;      /* üst üste çizimlerde tek istek */
    _ogs.sonIstek = simdi; _ogs.surer = true;
    var is = _ogs.restYok ? _ogsListedenSay(zorla) : _ogsSay().then(function (r) {
        if (r) return { n: r.n, o: r.o, t: Date.now() };
        return _ogs.restYok ? _ogsListedenSay(zorla) : null;
    });
    is.then(null, function () { return null; }).then(function (r) {
        _ogs.surer = false;
        if (r) { _ogsBildir(r.n, r.t); if (r.o != null) _ogsBildirOgr(r.o, r.t); else _ogsGoster(); }
        else _ogsGoster();                                         /* saklı sayılarla */
        if (_ogs.tekrar) { _ogs.tekrar = false; _ogsTazele(true); }
    });
}
/* canlı onay dinleyicisi: bekleyenlere YENİ kimlik düştüyse (yeni kayıt) yeniden say */
function _ogsBekleyen(l) {
    var yeni = {}, eklendi = false;
    (l || []).forEach(function (o) { if (o && o._id) { yeni[o._id] = 1; if (_ogs.bek && !_ogs.bek[o._id]) eklendi = true; } });
    _ogs.bek = yeni;
    if (eklendi) _ogsTazele(true);
}
/* panel bölümü görünür mü: dev kök payıyla gözcü yalnız «gösteriliyor / gizli» farkını yakalar */
function _ogsGozcuHaber(es) {
    var e = es[es.length - 1], g = !!(e && e.isIntersecting);
    if (g === _ogs.gorunur) return;
    _ogs.gorunur = g;
    if (!g) { _ogsDur(); return; }
    _ogsTazele(false);                                 /* 60 sn'den eskiyse */
    _ogsGoster();
}
function _ogsKur() {
    if (!_aonYoneticiMi()) {
        _ogsDur();
        var o = document.getElementById('ogs-kutu');
        if (o && o.parentNode) o.parentNode.removeChild(o);
        return;
    }
    _ogsStil(); _ogsDepoOku();
    var sec = document.getElementById('admin-section');
    if (sec && typeof IntersectionObserver === 'function') {
        if (_ogs.hedef !== sec) {
            if (_ogs.gozcu) { try { _ogs.gozcu.disconnect(); } catch (e) { } }
            _ogs.hedef = sec; _ogs.gorunur = false;
            _ogs.gozcu = new IntersectionObserver(_ogsGozcuHaber, { rootMargin: '99999px 0px 99999px 0px' });
            _ogs.gozcu.observe(sec);
        }
    } else _ogs.gorunur = !!(sec && sec.offsetParent !== null);
    _ogsTazele(false);
    _ogsGoster();
}
window._ogsKur = _ogsKur;

function renderAdminTeacherList(kaynak) {
    var container = document.getElementById('admin-teacher-list');
    if (!container) return;
    if (window.KidefOgretmenDetay && KidefOgretmenDetay.stil) KidefOgretmenDetay.stil();
    _ogtStil();

    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) {
        container.innerHTML = '<p style="color:#7f8c8d;">Bu liste çevrimdışıyken yüklenemiyor.</p>';
        return;
    }
    container.innerHTML = '<p style="color:#7f8c8d;">Yükleniyor…</p>';

    _abSnap('ogretmen', function () {
        return firebase.firestore().collection('kullanicilar').where('role', '==', 'teacher').get();
    }, kaynak === 'onbellek')
        .then(function (snap) {
            var liste = [];
            snap.forEach(function (d) { var v = d.data() || {}; v._id = d.id; liste.push(v); });
            liste.sort(function (a, b) {
                return String(a.name || a.email || '').localeCompare(String(b.name || b.email || ''), 'tr');
            });
            /* canlı öğretmen sayacı (02.11.2026): liste okunduğu anın sayısı */
            _ogsBildir(liste.length, (_abOnbellek.ogretmen && _abOnbellek.ogretmen.t) || Date.now());

            _adminOgretmenler = {};
            if (!liste.length) {
                container.innerHTML = '<p style="color:#7f8c8d;">Kayıtlı öğretmen yok.</p>' +
                    '<button class="btn" onclick="renderAdminTeacherList()" ' +
                    'style="margin-top:10px; font-size:.9rem;">' + _aik('yenile') + 'Yenile</button>';
                if (window.KidefDestek) KidefDestek.listeGeldi(liste);
                return;
            }

            var sayac = { onayli: 0, bekliyor: 0, reddedildi: 0, eski: 0 };
            var toplam = { sure: 0, ogrenci: 0, sinif: 0, anketli: 0 };
            var kartlar = '';
            var demoTemizlenecek = [];              /* kalan demo şubeleri olan öğretmenler (21.10.2026) */
            liste.forEach(function (o) {
                var uid = o._id;
                /* KALAN DEMO ŞUBELER (21.10.2026) — öğretmen: "bazı öğretmenlerde bu demo
                   sınıflar kalmışsa onları sil otomatik olarak": liste demo düşülerek sayılır,
                   aşağıda buluta temizlenmiş yazılır (hesap/listelerim.js → llDemoTemizle) */
                try {
                    if (typeof llDemoTemizle === 'function' && o.userData) {
                        var _dd = (typeof o.userData === 'string') ? JSON.parse(o.userData) : o.userData;
                        var _dn = llDemoTemizle(_dd);
                        if (_dn) { o.userData = JSON.stringify(_dd); demoTemizlenecek.push({ uid: uid, userData: o.userData, n: _dn, o: o }); }
                    }
                } catch (e) { }
                var ad = o.name && o.name !== 'Belirtilmedi' ? o.name : '';
                var onay = o.ogretmenOnay;
                if (onay === 'onayli') sayac.onayli++;
                else if (onay === 'bekliyor') sayac.bekliyor++;
                else if (onay === 'reddedildi') sayac.reddedildi++;
                else sayac.eski++;

                var kod = '';
                try { if (window.OH && OH.koduTuret) kod = OH.koduTuret(uid); } catch (e) {}

                /* KULLANIM (08.10.2026): öğrenci sayısı öğretmenin KENDİ sınıf
                   listesinden (userData), süre kullanimsure.js'in yazdığı
                   kullanim alanından — ek sorgu yok. */
                var say = _ogrSayisi(o.userData);
                var kul = o.kullanim || {};
                _adminOgretmenler[uid] = {
                    ad: ad, email: o.email || '', tel: o.phone || '', kod: kod,
                    ogrenci: say, kullanim: kul, anket: o.anket || null,
                    userData: o.userData || '', doc: o
                };
                toplam.sure += (kul.toplamSn || 0);
                toplam.ogrenci += say.ogrenci; toplam.sinif += say.sinif;
                if (o.anket) toplam.anketli++;

                var ton = (window.KidefOgretmenDetay && KidefOgretmenDetay.renkTonu) ? KidefOgretmenDetay.renkTonu(uid) : 210;
                var harf = (window.KidefOgretmenDetay && KidefOgretmenDetay.basHarf) ? KidefOgretmenDetay.basHarf(ad, o.email) : '?';
                var sonMs = 0;
                try { if (kul.sonGoruldu && kul.sonGoruldu.toDate) sonMs = kul.sonGoruldu.toDate().getTime() || 0; else if (typeof kul.sonGoruldu === 'number') sonMs = kul.sonGoruldu; } catch (e) { }
                /* GÜNLÜK KULLANIM (26.11.2026): damga yoksa sitede görüldüğü son gün (öğrenci listesindeki gibi); o günün süresi */
                if (!sonMs) sonMs = _aosSonGun(kul.gun);
                var gunSn = sonMs ? (+((kul.gun || {})[_aosGunAd(sonMs)]) || 0) : 0;
                /* MADDE MADDE (04.12.2026) — yönetici: "her öğretmenin öğrenci sınıf saat oturum vs bilgileri madde madde olsun":
                   her bilgi kendi satırında, simgesiyle (_aogMadde); eskiden tek satırda «·» ile yan yanaydı. Son görülme, «Son
                   kullanan» sırasının kullandığı değerdir (damga; yoksa sitede görüldüğü son gün). */
                var ozet = [];
                ozet.push(_aogMadde('ogrenci', say.ogrenci ? '<b>' + say.ogrenci + '</b> öğrenci' : 'öğrenci yok', say.ogrenci ? '' : 'soluk'));
                if (say.sinif) ozet.push(_aogMadde('sinif', '<b>' + say.sinif + '</b> sınıf'));
                if (kul.toplamSn) ozet.push(_aogMadde('saat', 'sitede <b>' + _sureBicim(kul.toplamSn) + '</b>'));
                if (_aogOturumSayi(kul.oturum)) ozet.push(_aogMadde('oturum', '<b>' + _aogOturumSayi(kul.oturum) + '</b> oturum'));      /* OTURUM SÜZGECİ (08.11.2026) */
                var kmd = _aogKumanda(kul);                                                              /* KUMANDA SÜZGECİ (04.12.2026) */
                if (kmd.sn >= 60) ozet.push(_aogMadde('tahta', 'tahta <b>' + _sureBicim(kmd.sn) + '</b>' + (kmd.gun ? ' · ' + kmd.gun + ' gün' : '')));
                if (sonMs) ozet.push(_aogMadde('goz', 'son görülme ' + _aogGun(sonMs)));
                /* CANLI DERS KULLANIMI (06.11.2026): bu ayki ders, süre, veri (hesap/canlikullanim.js) */
                try { var _ckl = (window.KidefCanliKullanim && KidefCanliKullanim.satir) ? KidefCanliKullanim.satir(o) : ''; if (_ckl) ozet.push(_aogMadde('kamera', _ckl, 'genis')); } catch (e) { }
                var ara = (ad + ' ' + (o.email || '') + ' ' + kod + ' ' + (o.phone || '') + ' ' + (o.meslek || '')).toLocaleLowerCase('tr-TR');
                /* isimsizler en sonda, «#» başlığı altında (U+FFFF her harften sonra dizilir) */
                var siraAd = ad ? ad.trim().toLocaleLowerCase('tr-TR') : ('￿' + (o.email || '').toLocaleLowerCase('tr-TR'));
                var durumAd = onay === 'bekliyor' ? 'bekliyor' : (onay === 'reddedildi' ? 'reddedildi' : 'onayli');
                var kayitMs = _aogKayitMs(o);                 /* KAYIT TARİHİ (02.11.2026) */

                kartlar +=
                    '<button type="button" class="aog-kart" data-aog-ara="' + _fbEsc(ara).replace(/"/g, '&quot;') + '" data-aog-durum="' + durumAd + '"' +
                    ' data-aog-ad="' + _fbEsc(siraAd) + '" data-aog-sure="' + (kul.toplamSn || 0) + '" data-aog-son="' + sonMs + '"' +
                    ' data-aog-ogrenci="' + (say.ogrenci || 0) + '" data-aog-sinif="' + (say.sinif || 0) + '"' +
                    ' data-aog-kayit="' + kayitMs + '" data-aog-oturum="' + _aogOturumSayi(kul.oturum) + '" data-aog-tahta="' + kmd.sn + '"' +
                    ' data-aog-uid="' + _fbEsc(uid) + '"' +
                    ' onclick="adminOgretmenDetay(\'' + uid + '\')" title="Ayrıntılar, ücret durumu, takvim ve anket">' +
                      '<span class="aog-avatar" style="background:hsl(' + ton + ',70%,93%); color:hsl(' + ton + ',45%,32%);">' + _fbEsc(harf) + '</span>' +
                      '<span class="aog-govde">' +
                        '<span class="aog-ust"><span class="aog-ad">' + _fbEsc(ad || '(isim yok)') + '</span>' + _ogrDurumRozet(onay) +
                          (window.KidefEngel ? KidefEngel.rozetHtml(uid, o.engel) : '') + '</span>' +          /* HESAP ENGELİ (04.12.2026) */
                        '<span class="aog-eposta">' + _fbEsc(o.email || '—') + '</span>' +
                        '<span class="aog-alt aog-mad">' + ozet.join('') +                 /* MADDE MADDE (04.12.2026) */
                          '<span data-ads-madde></span>' +                             /* DESTEK SÜZGECİ (30.12.2026) */
                          _aogMadde('takvim', kayitMs ? 'kayıt ' + _aogGun(kayitMs) : 'kayıt tarihi yok', 'aog-kayit') +
                          (gunSn ? _aogMadde('saat', 'o gün <b>' + _sureBicim(gunSn) + '</b>', 'aog-gunsure') : '<span class="aog-gunsure"></span>') +
                        '</span>' +
                        '<span data-dst-rozet="' + uid + '"></span>' +
                      '</span>' +
                      '<span class="aog-ok" aria-hidden="true">›</span>' +
                    '</button>';
            });

            var suz = function (id, yazi) {
                return '<button type="button" class="aog-suz' + (_aogSuzgec === id ? ' sec' : '') + '" data-aog-suz="' + id + '"' +
                    ' onclick="adminOgretmenSuz(\'' + id + '\')">' + yazi + '</button>';
            };
            var sira = function (id, yazi) {
                var ip = id === 'sure' ? 'Sitede geçirilen toplam süreye göre, çoktan aza' : (id === 'son' ? 'Son görülme tarihine göre, yeniden eskiye'
                       : (id === 'ogrenci' ? 'Sınıf listesindeki öğrenci sayısına göre, çoktan aza'
                       : (id === 'kayit' ? 'Kayıt tarihine göre, yeniden eskiye (ay başlıklarıyla)'
                       : (id === 'oturum' ? 'Oturum (siteye giriş) sayısına göre, çoktan aza'
                       : (id === 'tahta' ? 'Tahtaya yansıtma süresine göre, çoktan aza'
                       : (id === 'destek' ? 'Onaylı desteklerin toplamına göre, çoktan aza' : 'Ada göre, baş harf başlıklarıyla'))))));
                return '<button type="button" class="aog-suz aog-sir' + (_aogSira === id ? ' sec' : '') + '" data-aog-sira="' + id + '" title="' + ip + '"' +
                    ' onclick="adminOgretmenSirala(\'' + id + '\')">' + yazi + '</button>';
            };
            /* OTURUM SÜZGECİ (08.11.2026): aralık çipleri, yanında o aralıktaki öğretmen sayısı */
            var oturumSay = { hepsi: liste.length };
            liste.forEach(function (o) { var dl = _aogOturumDilim((o.kullanim || {}).oturum); oturumSay[dl] = (oturumSay[dl] || 0) + 1; });
            var oturumCip = function (id, yazi) {
                return '<button type="button" class="aog-suz aog-otr' + (_aogOturum === id ? ' sec' : '') + '" data-aog-otr="' + id + '"' +
                    ' onclick="adminOgretmenOturum(\'' + id + '\')">' + yazi + ' <small>(' + (oturumSay[id] || 0) + ')</small></button>';
            };
            container.innerHTML =
                /* Firebase Authentication'dan kullanıcı silmek bu listeyi
                   DEĞİŞTİRMEZ: liste kullanicilar koleksiyonundan okunuyor.
                   Kart, öğretmen penceresindeki "Onayı kaldır" → "Sil" ile gider. */
                /* BÜYÜK SAYILAR (02.11.2026) — yönetici: "bu kısımda öğretmen sayıları büyük görünsün" */
                '<div class="aog-sayilar">' +
                  '<span class="aog-sayi ana"><b>' + liste.length + '</b><small>öğretmen</small></span>' +
                  '<span class="aog-sayi ok' + (sayac.onayli ? '' : ' sifir') + '"><b>' + sayac.onayli + '</b><small>onaylı</small></span>' +
                  '<span class="aog-sayi bek' + (sayac.bekliyor ? '' : ' sifir') + '"><b>' + sayac.bekliyor + '</b><small>bekliyor</small></span>' +
                  '<span class="aog-sayi red' + (sayac.reddedildi ? '' : ' sifir') + '"><b>' + sayac.reddedildi + '</b><small>reddedildi</small></span>' +
                  (sayac.eski ? '<span class="aog-sayi"><b>' + sayac.eski + '</b><small>eski kayıt</small></span>' : '') +
                  '<span class="aog-sayi-ek">' +
                    'Σ ' + _sureBicim(toplam.sure) + ' · ' + toplam.ogrenci + ' öğrenci · ' +
                    toplam.sinif + ' sınıf · ' + toplam.anketli + ' anket' +
                  '</span>' +
                  /* CANLI DERS KULLANIMI (06.11.2026): bu ayın toplamı ve ücretsiz paya göre durum */
                  ((window.KidefCanliKullanim && KidefCanliKullanim.toplamSatir) ? KidefCanliKullanim.toplamSatir(liste) : '') +
                  '<button class="btn" onclick="renderAdminTeacherList()" ' +
                    'style="margin-inline-start:auto; align-self:center; font-size:.85rem;">' + _aik('yenile') + 'Yenile</button>' +
                '</div>' +
                /* SÜZGEÇLER KOMPAKT (08.12.2026): tek satır [arama] [Süzgeç] [Sırala]; çipler açılır panelde */
                '<div class="aog-ara aog-kompakt">' +
                  '<input type="search" id="aogAra" placeholder="Ad, e-posta, kod ya da telefon ara…" oninput="adminOgretmenSuz()">' +
                  _aogkTus('suz') + _aogkTus('sir') +
                '</div>' +
                '<div class="aogk-etkin"></div>' +
                '<div class="aogk-panel" data-aogk-panel="suz" hidden>' +
                  '<div class="aogk-grup" data-ad="Durum"><span class="aogk-etiket">Durum</span>' +
                    suz('hepsi', 'Hepsi') + suz('onayli', 'Onaylı') + suz('bekliyor', 'Onay bekleyen') + suz('reddedildi', 'Reddedilen') +
                    suz('tahta', 'Tahta') +
                    suz('ayniad', _aik('ogretmen') + 'Aynı ad, farklı e-posta <small>(' +
                        (function () { var K = _ayniAdKume(); return Object.keys(K).filter(function (u) { return !!_adminOgretmenler[u]; }).length; })() + ')</small>') + '</div>' +              /* KUMANDA SÜZGECİ (04.12.2026) */
                  /* OTURUM SÜZGECİ (08.11.2026): durum süzgeciyle birlikte uygulanır */
                  '<div class="aogk-grup" data-ad="Oturum"><span class="aogk-etiket" title="Oturum: siteye giriş sayısı — 30 dakikadan uzun aradan sonraki her giriş yeni oturum sayılır">Oturum</span>' +
                    oturumCip('hepsi', 'Hepsi') + _AOG_OTURUM.map(function (d) { return oturumCip(d[0], d[1]); }).join('') + '</div>' +
                  _adsPanel('aog') +                                 /* DESTEK SÜZGECİ (30.12.2026) */
                '</div>' +
                '<div class="aogk-panel" data-aogk-panel="sir" hidden>' +
                  '<div class="aogk-grup"><span class="aogk-etiket">Sırala</span>' +
                    sira('ad', 'A → Z') + sira('sure', 'En çok kullanan') + sira('son', 'Son kullanan') + sira('ogrenci', 'En çok öğrencisi') +
                    sira('kayit', 'Kayıt tarihi') + sira('oturum', 'En çok oturum') + sira('tahta', 'En çok tahta') +
                    sira('destek', 'En çok destek') + '</div>' +
                '</div>' +
                '<div id="aogOzet"></div>' +                       /* SIRALAMA ÖZETİ (24.12.2026) */
                '<div class="aog-grid" id="aogGrid">' + kartlar +
                  '<p class="aog-bos" id="aogBos" style="display:none;">Bu süzgece uyan öğretmen yok.</p></div>';
            adminOgretmenSirala();
            adminOgretmenSuz();
            adminDemoTemizle(demoTemizlenecek);
            adminDestekTazele();                               /* DESTEK SÜZGECİ (30.12.2026) */

            if (window.KidefDestek && KidefDestek.listeGeldi) KidefDestek.listeGeldi(liste);
            if (window.KidefOgretmenDetay && KidefOgretmenDetay.tazele) KidefOgretmenDetay.tazele();
        })
        .catch(function (e) {
            container.innerHTML = '<p style="color:#EF5350;">' + _fbEsc(_abHataMetni(e)) + '</p>' +
                '<button class="btn" onclick="renderAdminTeacherList()" ' +
                'style="margin-top:10px; font-size:.9rem;">' + _aik('yenile') + 'Yenile</button>';
        });
}

/* KALAN DEMO ŞUBELER BULUTTAN SİLİNİR (21.10.2026): liste açılınca demo şubesi
   kalan öğretmenlerin temizlenmiş listesi buluta yazılır. Son 15 dakikada siteyi
   kullanan öğretmen atlanır: o sırada kendi listesini yazıyor olabilir, kendi
   tarayıcısı zaten açılışta temizler. Özet satırında rapor. */
function adminDemoTemizle(L) {
    if (!L || !L.length) return;
    var simdi = Date.now(), yaz = [], atla = 0;
    L.forEach(function (x) {
        var son = 0, kul = (x.o && x.o.kullanim) || {};
        try { if (kul.sonGoruldu && kul.sonGoruldu.toDate) son = kul.sonGoruldu.toDate().getTime() || 0; else if (typeof kul.sonGoruldu === 'number') son = kul.sonGoruldu; } catch (e) { }
        if (son && simdi - son < 15 * 60000) { atla++; return; }
        yaz.push(x);
    });
    var not = function (m) {
        var c = document.getElementById('admin-teacher-list');
        if (!c) return;
        var el = document.getElementById('aogDemoNot');
        if (!el) {
            el = document.createElement('p'); el.id = 'aogDemoNot';
            el.style.cssText = 'margin:0 0 10px; padding:8px 12px; border-radius:10px; background:#FFF7E0; color:#7A5A00; font-size:.85rem; line-height:1.5;';
            var grid = document.getElementById('aogGrid');
            if (grid) c.insertBefore(el, grid); else c.appendChild(el);
        }
        el.textContent = m;
    };
    if (!yaz.length) { not(atla + ' öğretmende demo sınıf var; şu an sitede olduğu için dokunulmadı — kendi tarayıcısı açılışta siler.'); return; }
    var db = firebase.firestore(), tamam = 0, hata = 0, toplamSube = 0;
    var isler = yaz.map(function (x) {
        return db.collection('kullanicilar').doc(x.uid).set({
            userData: x.userData, lastUpdate: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true }).then(function () { tamam++; toplamSube += x.n; }, function () { hata++; });
    });
    Promise.all(isler).then(function () {
        var m = tamam + ' öğretmende kalan demo sınıflar silindi (' + toplamSube + ' şube).';
        if (hata) m += ' ' + hata + ' öğretmende yazılamadı.';
        if (atla) m += ' ' + atla + ' öğretmen şu an sitede, ona dokunulmadı (kendi tarayıcısı siler).';
        not(m);
        try { console.warn(m); } catch (e) { }
    });
}
window.adminDemoTemizle = adminDemoTemizle;

/* Arama kutusu ve süzgeç çipleri: kartları gizler/gösterir (yeniden
   sorgu yok). Destek süzgeci: _adsUyar. */
function adminOgretmenSuz(yeni) {
    if (yeni) _aogSuzgec = yeni;
    var ara = _araNorm((document.getElementById('aogAra') || {}).value || '');
    var AK = _aogSuzgec === 'ayniad' ? _ayniAdKume() : null;
    if (yeni === 'ayniad' && _aogSira !== 'ad' && typeof adminOgretmenSirala === 'function') { try { adminOgretmenSirala('ad'); } catch (e) { } }
    var gorunen = 0;
    [].forEach.call(document.querySelectorAll('#aogGrid .aog-kart'), function (k) {
        var uy = _araUyar(k.getAttribute('data-aog-ara') || '', ara);
        if (uy && _aogSuzgec === 'onayli') uy = k.getAttribute('data-aog-durum') === 'onayli';
        else if (uy && _aogSuzgec === 'bekliyor') uy = k.getAttribute('data-aog-durum') === 'bekliyor';
        else if (uy && _aogSuzgec === 'reddedildi') uy = k.getAttribute('data-aog-durum') === 'reddedildi';
        else if (uy && _aogSuzgec === 'tahta') uy = (parseFloat(k.getAttribute('data-aog-tahta')) || 0) >= 60;   /* KUMANDA SÜZGECİ (04.12.2026) */
        else if (uy && AK) uy = !!AK[k.getAttribute('data-aog-uid')];                                        /* AYNI AD (11.12.2026) */
        /* OTURUM SÜZGECİ (08.11.2026): oturum aralığı da uymalı */
        if (uy && _aogOturum !== 'hepsi') uy = _aogOturumDilim(k.getAttribute('data-aog-oturum')) === _aogOturum;
        if (uy) uy = _adsUyar('aog', k.getAttribute('data-aog-uid'));              /* DESTEK SÜZGECİ (30.12.2026) */
        k.style.display = uy ? '' : 'none';
        if (uy) gorunen++;
    });
    /* harf başlığı: altındaki kartların hepsi gizliyse o da gizli */
    [].forEach.call(document.querySelectorAll('#aogGrid .aog-harf'), function (h) {
        var e = h.nextElementSibling, var_ = false;
        while (e && !e.classList.contains('aog-harf')) { if (e.classList.contains('aog-kart') && e.style.display !== 'none') { var_ = true; break; } e = e.nextElementSibling; }
        h.style.display = var_ ? '' : 'none';
    });
    _ayniAdEtiket(document.getElementById('aogGrid'), '.aog-kart', AK || {}, !!AK);
    [].forEach.call(document.querySelectorAll('#admin-teacher-list .aog-suz:not(.aog-sir):not(.aog-otr):not(.ads-cip)'), function (b) {
        b.classList.toggle('sec', b.getAttribute('data-aog-suz') === _aogSuzgec);
    });
    [].forEach.call(document.querySelectorAll('#admin-teacher-list .aog-otr'), function (b) {     /* OTURUM SÜZGECİ (08.11.2026) */
        b.classList.toggle('sec', b.getAttribute('data-aog-otr') === _aogOturum);
    });
    /* GÜNLÜK KULLANIM (26.11.2026): «Son kullanan»daki gün başlıklarının sayıları görünen kartlara göre */
    _aogGunBasliklariDoldur(document.getElementById('aogGrid'), '.aog-kart', function (k) {
        var o = _adminOgretmenler[k.getAttribute('data-aog-uid')];
        return { son: parseFloat(k.getAttribute('data-aog-son')) || 0, gun: (o && o.kullanim && o.kullanim.gun) || {} };
    }, 'öğretmen', (!gorunen || ara) ? 0 : (_adsEtkin('aog') ? 0 : (_aogSuzgec !== 'hepsi' || _aogOturum !== 'hepsi') ? 1 : 2));
    _aozCiz('aog', _aogSuzgec === 'tahta' && _aogSira !== 'tahta' ? [_aogSira, 'tahta'] : [_aogSira], 'öğretmen');   /* SIRALAMA ÖZETİ (24.12.2026) */
    var bos = document.getElementById('aogBos');
    if (bos) bos.style.display = gorunen ? 'none' : '';
    _adsCiz('aog', 'öğretmen');                                                /* DESTEK SÜZGECİ (30.12.2026) */
    _aogkTazele('admin-teacher-list');                                         /* SÜZGEÇLER KOMPAKT (08.12.2026) */
}
window.adminOgretmenSuz = adminOgretmenSuz;

/* OTURUM SÜZGECİ (08.11.2026): oturum çipi — durum süzgecinden ayrı seçilir, ikisi birlikte uygulanır */
function adminOgretmenOturum(yeni) {
    if (yeni) _aogOturum = yeni;
    adminOgretmenSuz();
}
window.adminOgretmenOturum = adminOgretmenOturum;

/* Kartları yerinde sıralar: ad (A→Z, harf başlıklarıyla) · sure (toplam
   süre, çoktan aza) · son (son görülme, yeniden eskiye) · ogrenci (öğrenci
   sayısı, çoktan aza; eşitlikte sınıf sayısı). Eşitlikte ada göre. */
function adminOgretmenSirala(yeni) {
    if (yeni) { _aogSira = yeni; try { localStorage.setItem('kidef_aog_sira', yeni); } catch (e) { } _aogkKapat(document.getElementById('admin-teacher-list'), 'sir'); }
    var grid = document.getElementById('aogGrid');
    if (!grid) return;
    var kartlar = [].slice.call(grid.querySelectorAll('.aog-kart'));
    [].forEach.call(grid.querySelectorAll('.aog-harf'), function (h) { h.parentNode.removeChild(h); });
    var ad = function (k) { return k.getAttribute('data-aog-ad') || ''; };
    var say = function (k, n) { return parseFloat(k.getAttribute(n)) || 0; };
    kartlar.sort(function (a, b) {
        var f = 0;
        if (_aogSira === 'sure') f = say(b, 'data-aog-sure') - say(a, 'data-aog-sure');
        else if (_aogSira === 'son') f = say(b, 'data-aog-son') - say(a, 'data-aog-son');
        else if (_aogSira === 'ogrenci') f = (say(b, 'data-aog-ogrenci') - say(a, 'data-aog-ogrenci')) || (say(b, 'data-aog-sinif') - say(a, 'data-aog-sinif'));
        else if (_aogSira === 'kayit') f = (say(b, 'data-aog-kayit') || -1) - (say(a, 'data-aog-kayit') || -1);
        else if (_aogSira === 'oturum') f = say(b, 'data-aog-oturum') - say(a, 'data-aog-oturum');   /* OTURUM SÜZGECİ (08.11.2026) */
        else if (_aogSira === 'tahta') f = say(b, 'data-aog-tahta') - say(a, 'data-aog-tahta');   /* KUMANDA SÜZGECİ (04.12.2026) */
        else if (_aogSira === 'destek') f = say(b, 'data-aog-destek') - say(a, 'data-aog-destek');   /* DESTEK SÜZGECİ (30.12.2026) */
        return f || ad(a).localeCompare(ad(b), 'tr');
    });
    var bos = document.getElementById('aogBos'), sonHarf = null;
    if (_aogSira === 'son') {                                /* GÜNLÜK KULLANIM (26.11.2026): gün başlıkları */
        _aogGunBasliklariKur(grid, kartlar, bos, function (k) { return say(k, 'data-aog-son'); });
        kartlar = [];
    }
    kartlar.forEach(function (k) {
        if (_aogSira === 'ad') {
            var h = (ad(k).charAt(0) || '#').toLocaleUpperCase('tr-TR');
            if (!/[A-ZÇĞİÖŞÜ]/.test(h)) h = '#';
            if (h !== sonHarf) {
                sonHarf = h;
                var b = document.createElement('div');
                b.className = 'aog-harf'; b.textContent = h;
                grid.insertBefore(b, bos);
            }
        } else if (_aogSira === 'kayit') {                       /* ay başlıkları (02.11.2026) */
            var ay = _aogAy(say(k, 'data-aog-kayit'));
            if (ay !== sonHarf) {
                sonHarf = ay;
                var b2 = document.createElement('div');
                b2.className = 'aog-harf aog-ay'; b2.textContent = ay;
                grid.insertBefore(b2, bos);
            }
        }
        grid.insertBefore(k, bos);
    });
    grid.classList.toggle('aog-sira-kayit', _aogSira === 'kayit');
    grid.classList.toggle('aog-sira-son', _aogSira === 'son');                 /* GÜNLÜK KULLANIM (26.11.2026): kartta o günün süresi */
    [].forEach.call(document.querySelectorAll('#admin-teacher-list .aog-sir'), function (b) {
        b.classList.toggle('sec', b.getAttribute('data-aog-sira') === _aogSira);
    });
    adminOgretmenSuz();
}
window.adminOgretmenSirala = adminOgretmenSirala;

/* Tablodan onay verme / geri alma. Onaylama KidefErisim.onayla ile gider:
   rol + onay alanını yazar VE hoş geldin mesajını gönderir. */
function adminOgretmenDurum(uid, onay) {
    if (!window.KidefErisim) return;
    var islem = onay
        ? window.KidefErisim.onayla(uid, _adminOgretmenler[uid] || {})
        : window.KidefErisim.reddet(uid);
    var _bilgi = _adminOgretmenler[uid] || {};
    islem.then(function () {
        if (typeof showCustomAlert === 'function') {
            showCustomAlert(onay ? 'Öğretmen onaylandı, hoş geldin mesajı gönderildi.'
                                 : 'Öğretmenin erişimi kapatıldı. Öğretmen Onayları › Reddedilenler\'de duruyor; istersen sonradan onaylayabilirsin.');
        }
        if (onay) paylasilacakMesaj(uid, _bilgi);
        renderAdminTeacherList();
        if (typeof loadOgretmenOnaylari === 'function') loadOgretmenOnaylari();
    }).catch(function (e) {
        if (typeof showCustomAlert === 'function') {
            showCustomAlert('İşlem başarısız: ' + ((e && (e.code || e.message)) || e));
        }
    });
}
window.adminOgretmenDurum = adminOgretmenDurum;

/* ===================================================================
   ÖĞRETMEN KAYDINI SİLME  (yalnız yönetici, yalnız kapalı kayıt)

   NE SİLER: kullanicilar/{uid} belgesi. Tablo bu koleksiyondan
   okunduğu için satır listeden kalkar.

   NE SİLMEZ: Firebase Authentication hesabını. Tarayıcıdan başka bir
   kullanıcının kimlik hesabı silinemez — bunun için Admin SDK, yani
   konsol ya da Cloud Function gerekir. Bu yüzden onay kutusunda
   "hesabı konsoldan da sil" yazıyor: yoksa kişi tekrar giriş
   yapabilir. Girerse yeni belgesi kurallar gereği
   ogretmenOnay:'bekliyor' ile açılır (bkz. firestore.rules →
   kullanicilar/create), yani erişimi yine kapalı olur; onay
   bekleyenler listesinde yeniden belirir.

   Öğretmene ait diğer kayıtlar (mesajlar, sınıf listeleri, siparişler)
   bilerek ELLENMİYOR: tarayıcıdan toplu silme yarı yolda kalırsa
   veriyi tutarsız bırakır. Onlar gerekiyorsa konsoldan temizlenmeli.
   =================================================================== */
/* İLK KAYIT KORUNUR (11.12.2026) — yönetici: "bi hesabı sildim diyelim sonra tekrar kayıt oldu bi hatadan dolayı, tekrar bi
   ay ücretsiz kullanmasın". Silmeden önce ilk kayıt tarihi ilkKayit/{uid}'e (yalnız yönetici okur/yazar): createdAt, yoksa
   kullanımın ilk günü; önceden kayıt varsa en eskisi kalır. Yeniden kaydolan onaylanınca (sistem/erisim.js › E.onayla)
   createdAt bu tarihe çekilir. Hiç reddetmez: yazılamazsa silme yine yapılır (konsola uyarı). */
function _ilkKayitSakla(uid) {
    function ms(t) {
        try { if (!t) return 0; if (typeof t === 'number') return t; if (t.toMillis) return t.toMillis(); if (t.toDate) return t.toDate().getTime(); } catch (e) { }
        return 0;
    }
    try {
        var D = firebase.firestore(), ref = D.collection('ilkKayit').doc(uid);
        return Promise.all([D.collection('kullanicilar').doc(uid).get(), ref.get()]).then(function (r) {
            var o = r[0].exists ? (r[0].data() || {}) : {}, x = r[1].exists ? (r[1].data() || {}) : {};
            var t = ms(o.createdAt);
            if (!t && o.kullanim && o.kullanim.gun) {
                var g = Object.keys(o.kullanim.gun).sort()[0], p = g ? g.split('-') : null;
                if (p) t = new Date(+p[0], +p[1] - 1, +p[2]).getTime() || 0;
            }
            var eski = +x.t || 0;
            if (eski && (!t || eski < t)) t = eski;
            if (!t) return null;
            return ref.set({ t: t, e: String(o.email || x.e || '').trim().toLowerCase(), g: firebase.firestore.FieldValue.serverTimestamp() });
        }).catch(function (e) { try { console.warn('ilkKayit yazılamadı:', e && (e.code || e.message)); } catch (z) { } return null; });
    } catch (e) { return Promise.resolve(null); }
}
function adminOgretmenSil(uid) {
    var bilgi = _adminOgretmenler[uid] || {};
    var kim = bilgi.ad || bilgi.email || uid;

    /* Panel zaten yönetici sekmesinde ama silme geri alınamaz:
       rolü burada bir daha doğruluyoruz. */
    var rol = '';
    try { rol = (typeof appState !== 'undefined' && appState && appState.userRole) || ''; } catch (e) {}
    if (rol && rol !== 'admin') {
        _abUyar('Bu işlem yalnız yöneticiye açıktır.');
        return;
    }
    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) {
        _abUyar('Silme çevrimdışıyken yapılamaz.');
        return;
    }

    var soru = kim + ' kaydı tamamen silinsin mi?\n\n' +
        'Bu işlem GERİ ALINAMAZ.\n\n' +
        '• Firestore\'daki öğretmen kaydı silinir, satır listeden kalkar.\n' +
        '• Firebase Authentication hesabı SİLİNMEZ — onu Firebase konsolundan\n' +
        '  ayrıca silmen gerekir, yoksa kişi tekrar giriş yapıp yeniden\n' +
        '  onay isteyebilir.\n' +
        '• Mesajları ve sınıf listeleri silinmez.';

    /* _abSor: varsa sitenin kendi onay kutusunu, yoksa confirm'i kullanır
       (bkz. dosya sonu). Onay verilmezse hiçbir şey yazılmaz. */
    _abSor(soru, function () {
        _ilkKayitSakla(uid)                                     /* İLK KAYIT KORUNUR (11.12.2026) */
            .then(function () { return firebase.firestore().collection('kullanicilar').doc(uid).delete(); })
            .then(function () {
                delete _adminOgretmenler[uid];
                _abUyar(kim + ' kaydı silindi. Kimlik hesabını Firebase konsolundan da silmeyi unutma.');
                renderAdminTeacherList();
                if (typeof loadOgretmenOnaylari === 'function') loadOgretmenOnaylari();
            })
            .catch(function (e) {
                var kod = (e && (e.code || e.message)) || e;
                /* permission-denied neredeyse her zaman tek bir şeydir: canlı
                   kurallarda kullanicilar/{uid} için "allow delete: if isAdmin()"
                   yok. Yerel firestore.rules'ta var; yayınlanmamış olabilir. */
                var ek = (String(kod).indexOf('permission-denied') >= 0)
                    ? '\n\nFirestore kurallarında kullanicilar/{uid} için ' +
                      '"allow delete: if isAdmin();" satırı canlıda yayınlanmış olmalı.'
                    : '';
                _abUyar('Silinemedi: ' + kod + ek);
            });
    });
}
window.adminOgretmenSil = adminOgretmenSil;

// updateTeacherData, removeTeacher, addTeacher disabled as per new architecture
function updateTeacherData() {}
function removeTeacher() {}
function addTeacher() {}

// --- OFFLINE PACKAGES CRUD ---

function renderAdminOfflinePackages() {
    const container = document.getElementById('admin-offline-packages');
    if (!container) return;
    if (appState.packages.length === 0) {
        container.innerHTML = "<p>Çevrimdışı paket bulunmuyor.</p>"; return;
    }
    
    let html = `<div style="display:flex; flex-direction:column; gap:10px;">`;
    appState.packages.forEach((pkg, index) => {
        const reqs = pkg.requirements ? pkg.requirements.join(', ') : '';
        html += `
        <details name="admin-offline-packages" class="admin-details" style="background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
            <summary class="admin-summary" style="padding: 10px; display: flex; justify-content: space-between; align-items: center; border-radius:8px;">
                <strong style="color:#16A085; font-size: 0.9rem;">${pkg.title}</strong>
            </summary>
            
            <div style="padding: 10px; border-top: 1px solid #eee;">
                <table style="width: 100%; border-collapse: collapse; font-size: 0.75rem; color: #555;">
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0; width: 100px;"><strong>Başlık:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.title}</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Açıklama:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.description}</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Süre:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.duration || ''} Saat</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Fiyat:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.price || ''} ₺</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Gereklilikler:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${reqs}</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Hedef:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.target || ''}</td></tr>
                </table>
                ${renderKazanimStepsHTML(pkg.id, pkg.title)}
            </div>
        </details>`;
    });
    html += `</div><p style="font-size: 0.75rem; color: #888; margin-top: 10px;">* Bu veriler <strong>js/data/paketler.js</strong> dosyasından yönetilmektedir.</p>`;
    container.innerHTML = html;
}

// updateOfflinePackageData, addOfflinePackage, removeOfflinePackage disabled as per new architecture
function updateOfflinePackageData() {}
function addOfflinePackage() {}
function removeOfflinePackage() {}

function renderAdminOnlinePackages() {
    const container = document.getElementById('admin-online-packages');
    if (!container) return;
    if (appState.onlinePackages.length === 0) {
        container.innerHTML = "<p>Canlı ders paketi bulunmuyor.</p>"; return;
    }
    
    let html = `<div style="display:flex; flex-direction:column; gap:10px;">`;
    appState.onlinePackages.forEach((pkg, index) => {
        html += `
        <details name="admin-online-packages" class="admin-details" style="background: #fff; border: 1px solid #cbd5e1; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
            <summary class="admin-summary" style="padding: 10px; display: flex; justify-content: space-between; align-items: center; border-radius:8px;">
                <strong style="color:#2980b9; font-size: 0.9rem;">${pkg.name}</strong>
            </summary>
            
            <div style="padding: 10px; border-top: 1px solid #eee;">
                <table style="width: 100%; border-collapse: collapse; font-size: 0.75rem; color: #555;">
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0; width: 100px;"><strong>Paket Adı:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.name}</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Açıklama:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.desc}</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Saat:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.hours || ''} Saat / Ay</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Fiyat:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.price || ''} ₺</td></tr>
                    <tr><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;"><strong>Materyal:</strong></td><td style="padding: 6px 4px; border-bottom: 1px solid #f0f0f0;">${pkg.material || ''}</td></tr>
                </table>
                ${renderKazanimStepsHTML(pkg.id, pkg.name)}
            </div>
        </details>`;
    });
    html += `</div><p style="font-size: 0.75rem; color: #888; margin-top: 10px;">* Bu veriler <strong>js/data/paketler.js</strong> dosyasından yönetilmektedir.</p>`;
    container.innerHTML = html;
}

// updateOnlinePackageData, addOnlinePackage, removeOnlinePackage disabled as per new architecture
function updateOnlinePackageData() {}
function addOnlinePackage() {}
function removeOnlinePackage() {}

async function removeTeacher(id) {
    if (await showCustomConfirm("Bu öğretmeni silmek istediğinize emin misiniz?")) {
        appState.teachers = appState.teachers.filter(t => t.id !== id);
        delete teacherSchedules[id];
        saveTeachers();
        renderAdminTeacherList();
        refreshTeacherSelect();
    }
}

/* ------------------------------------------------------------------
   OGRETMEN KODU KARTI
   Ogretmenin sabit kodu (teacher_static_code) ogrenci davet kodlarinin
   onekidir: "${kod}-XXXX". Ogretmen bu kodu profilinde GORMELI, cunku
   ogrenciler sisteme baglanirken bu koda dayali kisisel kodu girer.
   Kod yoksa OH.ogretmenKoduSagla() buluttan getirir/uretir; karti da
   OH.koduYansit() sessizce tazeler.
   ------------------------------------------------------------------ */
function teacherKodKarti() {
    let kod = '';
    try { kod = localStorage.getItem('teacher_static_code') || ''; } catch (e) { }
    /* Kod henuz yoksa arka planda olustur; geldiginde karti tazeleyecek. */
    if (!kod) { try { if (window.OH && OH.ogretmenKoduSagla) OH.ogretmenKoduSagla(); } catch (e) { } }
    return `
        <div class="tch-kod-karti">
            <div class="tch-kod-sol">
                <div class="tch-kod-etiket">ÖĞRETMEN KODUM</div>
                <div class="tch-kod-deger" id="tchKodDeger">${kod || '…'}</div>
            </div>
            <div class="tch-kod-sag">
                <button type="button" class="tch-kod-kopyala" onclick="if(window.OH&&OH.koduKopyala)OH.koduKopyala(this)">Kopyala</button>
                <div class="tch-kod-not">Öğrencilerinin giriş kodları bu kod ile başlar.</div>
            </div>
        </div>`;
}

function renderTeacherPanel() {
    const teacherSection = document.getElementById('teacher-section');
    if (!teacherSection) return;

    /* Bildirim izni burada artık KENDİLİĞİNDEN sorulmuyor (08.12.2026): panel çizilir çizilmez gelen açıklamasız soruya
       «Engelle» denince kumanda bildirimleri de o cihazda çalışmıyordu. İzin hatırlatıcı kurulurken / ders onaylanırken
       (dokunuşla) sorulur — sistem/alarm.js alarmBildirimIzni. */

    // Get active teacher ID based on logged in email
    const activeTeacher = appState.teachers.find(t => t.email === appState.currentUser);
    if (!activeTeacher) {
        teacherSection.innerHTML = `
            <div class="glass-card">
                <h2 style="margin-bottom: 20px;">🎓 Öğretmen Kontrol Paneli</h2>
                ${teacherKodKarti()}
                <div style="background: #FFF3CD; color: #856404; padding: 15px; border-radius: 8px;">
                    Hesabınıza bağlı bir eğitmen profili bulunamadı. Lütfen yönetici ile iletişime geçin.
                </div>
            </div>
        `;
        return;
    }

    teacherSection.innerHTML = `
        <div class="glass-card">
            <h2 style="margin-bottom: 20px;">🎓 Öğretmen Kontrol Paneli - ${activeTeacher.name}</h2>

            ${teacherKodKarti()}

            <div style="margin-bottom: 20px;">
                <button class="btn btn-primary" style="background-color: #ff3b30; border-color: #ff3b30; font-size: 1.1rem; padding: 12px 24px; box-shadow: 0 4px 10px rgba(255, 59, 48, 0.4);" onclick="window.kidefCanliBaslat?kidefCanliBaslat():openLiveClassRoom()">
                    <span class="live-dot" style="background-color: white;"></span> Canlı Ders Başlat
                </button>
            </div>

            <details class="admin-details" name="teacher-accordion">
                <summary class="admin-summary">👤 Profilim</summary>
                <div style="margin-top: 15px; margin-bottom: 25px; padding-left: 15px; border-left: 3px solid #20C997;">
                    <p><strong>Ad Soyad:</strong> ${activeTeacher.name}</p>
                    <p><strong>E-posta:</strong> ${activeTeacher.email}</p>
                    <p><strong>Öğretmen Kodum:</strong> <span class="tch-kod-satir">${(function(){try{return localStorage.getItem('teacher_static_code')||'…';}catch(e){return '…';}})()}</span></p>
                    <!-- Kutu artık MEVCUT şifreyi GÖSTERMİYOR: eskiden değeri
                         hesap/ogretmen.js'teki açık metin "password" alanından
                         geliyordu, o dosya siteyle birlikte herkese açık
                         yayımlanıyordu. Alan boş açılır, yalnız YENİ şifreyi
                         yazmak içindir; kaydedince Firebase Auth güncellenir. -->
                    <div style="display: flex; align-items: center; gap: 10px; margin-top: 15px; flex-wrap: wrap;">
                        <strong>Şifre:</strong>
                        <input type="password" id="teacher-profile-password" value="" placeholder="Yeni şifre" autocomplete="new-password" style="padding: 8px; border-radius: 4px; border: 1px solid #ccc; width: 200px;" disabled>
                        <button class="btn btn-secondary" style="padding: 8px 15px; border-radius: 4px;" onclick="toggleTeacherPasswordVisibility()">👁️ Göster/Gizle</button>
                    </div>
                    <div style="margin-top: 15px; display: flex; gap: 10px;">
                        <button id="edit-teacher-password-btn" class="btn btn-primary" onclick="enableTeacherPasswordEdit()">Şifreyi Değiştir</button>
                        <button id="save-teacher-password-btn" class="btn btn-success" style="display: none;" onclick="saveTeacherPassword('${activeTeacher.id}')">Yeni Şifreyi Kaydet</button>
                    </div>
                </div>
            </details>

            <details class="admin-details" name="teacher-accordion">
                <summary class="admin-summary">Açık Randevu Talepleri (Bekleyenler)</summary>
                <div id="teacher-pending-lessons" style="margin-top: 15px; margin-bottom: 10px;"></div>
            </details>

            <details class="admin-details" name="teacher-accordion">
                <summary class="admin-summary">Onayladığım Dersler</summary>
                <div id="teacher-approved-lessons" style="margin-top: 15px; margin-bottom: 10px;"></div>
            </details>

            <details class="admin-details" name="teacher-accordion">
                <summary class="admin-summary">Öğrenci Gelişim Takibi</summary>
                <div id="teacher-student-progress" style="margin-top: 15px; margin-bottom: 10px;"></div>
            </details>

            <details class="admin-details" name="teacher-accordion">
                <summary class="admin-summary">Alarm ve Hatırlatıcılar</summary>
                <div style="margin-top: 15px;">
                    <div id="teacher-alarms-list" style="margin-bottom: 20px;"></div>
                    <div class="dark-box" style="background: linear-gradient(135deg, #2c3e50, #34495e); color: white; border: none; box-shadow: 0 10px 20px rgba(0,0,0,0.1);">
                        <h4 style="margin-top:0; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 10px; display: flex; align-items: center; gap: 10px;">
                            <span style="font-size: 1.5rem;">⏰</span> Yeni Hatırlatıcı Kur
                        </h4>
                        <div style="display:flex; gap:15px; flex-wrap:wrap; margin-top: 15px;">
                            <div class="form-group" style="flex:1; min-width: 120px;">
                                <label style="color: rgba(255,255,255,0.8);">Saat Seçin</label>
                                <input type="time" id="new-alarm-time" style="background: rgba(255,255,255,0.1); color: white; border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; padding: 10px; font-size: 1.1rem; width: 100%; box-sizing: border-box;">
                            </div>
                            <div class="form-group" style="flex:3; min-width: 200px;">
                                <label style="color: rgba(255,255,255,0.8);">Not / Görev</label>
                                <input type="text" id="new-alarm-note" placeholder="Örn: Ayşe'nin okuma ödevini kontrol et" style="background: rgba(255,255,255,0.1); color: white; border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; padding: 10px; font-size: 1.1rem; width: 100%; box-sizing: border-box;">
                                <div style="display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap;">
                                    <span style="font-size: 0.8rem; color: #ccc;">Hızlı Seçim:</span>
                                    <button class="btn" style="background: rgba(32, 201, 151, 0.2); color: #20c997; border: 1px solid #20c997; padding: 3px 8px; font-size: 0.75rem; border-radius: 12px; cursor: pointer;" onclick="document.getElementById('new-alarm-note').value='Derse Hazırlık'">Derse Hazırlık</button>
                                    <button class="btn" style="background: rgba(253, 126, 20, 0.2); color: #fd7e14; border: 1px solid #fd7e14; padding: 3px 8px; font-size: 0.75rem; border-radius: 12px; cursor: pointer;" onclick="document.getElementById('new-alarm-note').value='Ödev Kontrolü'">Ödev Kontrolü</button>
                                    <button class="btn" style="background: rgba(13, 110, 253, 0.2); color: #0d6efd; border: 1px solid #0d6efd; padding: 3px 8px; font-size: 0.75rem; border-radius: 12px; cursor: pointer;" onclick="document.getElementById('new-alarm-note').value='Mola'">Mola</button>
                                </div>
                            </div>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 15px; flex-wrap: wrap; gap: 10px;">
                            <div style="display: flex; gap: 10px;">
                                <button class="btn" style="background: rgba(255,255,255,0.1); color: white; border: 1px solid rgba(255,255,255,0.2); padding: 5px 10px; font-size: 0.8rem;" onclick="setQuickTime(15)">+15 Dk</button>
                                <button class="btn" style="background: rgba(255,255,255,0.1); color: white; border: 1px solid rgba(255,255,255,0.2); padding: 5px 10px; font-size: 0.8rem;" onclick="setQuickTime(30)">+30 Dk</button>
                                <button class="btn" style="background: rgba(255,255,255,0.1); color: white; border: 1px solid rgba(255,255,255,0.2); padding: 5px 10px; font-size: 0.8rem;" onclick="setQuickTime(60)">+1 Saat</button>
                            </div>
                            <button class="btn btn-primary" style="background: #20C997; border: none; padding: 10px 20px; font-weight: bold;" onclick="addTeacherAlarm()">Alarmı Kur 🔔</button>
                        </div>
                    </div>
                </div>
            </details>

            <details class="admin-details" name="teacher-accordion">
                <summary class="admin-summary">📅 Ders Ver — Müsaitlik Takvimim</summary>
                <div id="teacher-schedule-editor" style="margin-top: 15px; margin-bottom: 10px;"></div>
            </details>
        </div>
    `;
    refreshTeacherDashboard();
}

function refreshTeacherDashboard() {
    renderPendingLessons();
    renderApprovedLessons();
    renderStudentProgress();
    renderTeacherAlarms();
    renderTeacherScheduleEditor();
}

function renderPendingLessons() {
    const container = document.getElementById('teacher-pending-lessons');
    if (!container) return;

    const activeTeacher = appState.teachers.find(t => t.email === appState.currentUser);
    if (!activeTeacher) return;
    const teacherId = activeTeacher.id;

    const relevantLessons = appState.pendingLessons.filter(l => l.status === "pending" && (l.requestedTeacherId === "any" || l.requestedTeacherId === teacherId));

    if (relevantLessons.length === 0) {
        container.innerHTML = "<p>Bekleyen randevu talebi bulunmuyor.</p>";
        return;
    }

    let html = '';
    relevantLessons.forEach(l => {
        let typeBadge = l.requestedTeacherId === "any" ? '<span style="background: #F39C12; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 11px;">Havuz (Farketmez)</span>' : '<span style="background: #20C997; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 11px;">Doğrudan Size Özel</span>';
        
        html += `
        <div style="background: #fff; border: 1px solid #E9EEF5; padding: 15px; border-radius: 8px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <div>
                <strong style="font-size: 1.1rem;">${l.studentEmail}</strong> <a href="tel:${l.studentPhone}" style="margin-left: 10px; font-size: 0.9rem;">${l.studentPhone}</a>
                <br>
                <span style="font-size: 0.9rem; color: #555;">Paket: ${l.package}</span><br>
                <span style="font-size: 0.9rem; color: #555;">Tarih/Saat: ${l.slots.join(', ')}</span><br>
                ${typeBadge}
            </div>
            <div>
                <button class="btn btn-success" onclick="approveLesson('${l.id}')">Dersi Kap (Onayla)</button>
            </div>
        </div>`;
    });
    container.innerHTML = html;
}

function subtractMinutes(timeStr, mins) {
    let [h, m] = timeStr.split(':').map(Number);
    let date = new Date();
    date.setHours(h, m, 0, 0);
    date.setMinutes(date.getMinutes() - mins);
    return date.getHours().toString().padStart(2, '0') + ':' + date.getMinutes().toString().padStart(2, '0');
}

function approveLesson(lessonId) {
    const lesson = appState.pendingLessons.find(l => l.id === lessonId);
    if (!lesson) return;
    
    const activeTeacher = appState.teachers.find(t => t.email === appState.currentUser);
    if (!activeTeacher) return;
    const teacherId = activeTeacher.id;

    // Check if slots are available
    if (teacherSchedules[teacherId]) {
        for (let slotStr of lesson.slots) {
            const timePart = slotStr.slice(-13); 
            const groupName = slotStr.slice(0, -14).trim();
            const group = teacherSchedules[teacherId].find(g => g.name === groupName);
            if (group) {
                const status = (group.data && group.data[timePart]) ? group.data[timePart] : "musait";
                if (status !== "musait") {
                    showCustomAlert(`Dikkat! Öğrencinin talep ettiği saatlerden biri (${groupName} ${timePart}) takviminizde "${status}" olarak işaretli. Çakışan saatler nedeniyle bu dersi onaylayamazsınız.`);
                    return; 
                }
            }
        }
    }

    lesson.status = "approved";
    lesson.teacherId = teacherId; // Teacher claimed it
    
    // Bekleyenlerden silip onaylananlara taşı
    appState.pendingLessons = appState.pendingLessons.filter(l => l.id !== lessonId);
    appState.approvedLessons.push(lesson);

    // Add alarms for the newly approved lesson
    let updatedCount = 0;
    lesson.slots.forEach(slotStr => {
        const timePart = slotStr.slice(-13); // "14:00 - 14:40"
        const startTimeStr = timePart.substring(0, 5); // "14:00"
        const alarmTime = subtractMinutes(startTimeStr, 5);
        
        if (!appState.teacherAlarms) appState.teacherAlarms = {};
        if (!appState.teacherAlarms[teacherId]) appState.teacherAlarms[teacherId] = [];
        
        appState.teacherAlarms[teacherId].push({
            id: Date.now() + Math.random(),
            time: alarmTime,
            note: `Ders Başlıyor (${slotStr}): ${lesson.studentName || 'Öğrenci'}`,
            isCompleted: false,
            isNotified: false
        });
        updatedCount++;
    });
    if (updatedCount > 0) { try { if (typeof alarmBildirimIzni === 'function') alarmBildirimIzni(); } catch (e) { } }    /* 08.12.2026 */
    
    saveTeachers();
    
    if (updatedCount > 0) {
        showCustomAlert(`Ders başarıyla onaylandı!\nÖğrencinizin seçtiği ${updatedCount} saat dilimi sisteminize işlendi.`);
    } else {
        showCustomAlert("Ders başarıyla onaylandı!");
    }

    saveTeachers();
    refreshTeacherDashboard();
}

function renderApprovedLessons() {
    const container = document.getElementById('teacher-approved-lessons');
    if (!container) return;

    const activeTeacher = appState.teachers.find(t => t.email === appState.currentUser);
    if (!activeTeacher) return;
    const teacherId = activeTeacher.id;

    const myLessons = appState.approvedLessons.filter(l => l.teacherId === teacherId);

    if (myLessons.length === 0) {
        container.innerHTML = "<p>Henüz onayladığınız bir ders bulunmuyor.</p>";
        return;
    }

    let html = '';
    myLessons.forEach(l => {
        html += `
        <div style="background: #F8FAF9; border-left: 4px solid #20C997; padding: 15px; border-radius: 8px; margin-bottom: 10px;">
            <strong style="font-size: 1.1rem;">${l.studentEmail}</strong> <a href="tel:${l.studentPhone}" style="margin-left: 10px; font-size: 0.9rem;">${l.studentPhone}</a>
            <br>
            <span style="font-size: 0.9rem; color: #555;">Paket: ${l.package}</span><br>
            <span style="font-size: 0.9rem; color: #555; font-weight: bold;">Tarih/Saat: ${l.slots.join(', ')}</span>
        </div>`;
    });
    container.innerHTML = html;
}

function renderStudentProgress() {
    const container = document.getElementById('teacher-student-progress');
    if (!container) return;

    const activeTeacher = appState.teachers.find(t => t.email === appState.currentUser);
    if (!activeTeacher) return;
    const teacherId = activeTeacher.id;

    const myLessons = appState.approvedLessons.filter(l => l.teacherId === teacherId);
    
    // Get unique students from approved lessons
    const studentsMap = {};
    myLessons.forEach(l => {
        if (!studentsMap[l.studentEmail]) {
            studentsMap[l.studentEmail] = { phone: l.studentPhone };
        }
    });

    const students = Object.keys(studentsMap);
    if (students.length === 0) {
        container.innerHTML = "<p>Kayıtlı öğrenciniz bulunmuyor.</p>";
        return;
    }

    if (!appState.studentProgress[teacherId]) {
        appState.studentProgress[teacherId] = {};
    }

    let html = '';
    students.forEach(email => {
        const progress = appState.studentProgress[teacherId][email] || { level: '', notes: '' };
        const idSafeEmail = email.replace(/[^a-zA-Z0-9]/g, '_');
        
        html += `
        <div style="background: #fff; border: 1px solid #ddd; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
            <div style="margin-bottom: 10px;">
                <strong style="font-size: 1.1rem; color:#2C3E50;">${email}</strong>
                <a href="tel:${studentsMap[email].phone}" style="margin-left: 10px; font-size: 0.9rem;">${studentsMap[email].phone}</a>
            </div>
            <div style="display: flex; gap: 15px; flex-wrap: wrap;">
                <div class="form-group" style="flex: 1; min-width: 150px;">
                    <label style="font-size: 0.85rem;">Seviye / Durum</label>
                    <input type="text" id="level_${idSafeEmail}" value="${progress.level}" placeholder="Örn: Başlangıç, A2, Harflere geçildi..." onblur="updateStudentProgress('${teacherId}', '${email}', '${idSafeEmail}')">
                </div>
                <div class="form-group" style="flex: 3; min-width: 250px;">
                    <label style="font-size: 0.85rem;">Öğretmen Notları</label>
                    <input type="text" id="notes_${idSafeEmail}" value="${progress.notes}" placeholder="Öğrenci hakkında özel notlarınız..." onblur="updateStudentProgress('${teacherId}', '${email}', '${idSafeEmail}')">
                </div>
            </div>
        </div>`;
    });
    container.innerHTML = html;
}

function updateStudentProgress(teacherId, email, idSafeEmail) {
    const level = document.getElementById(`level_${idSafeEmail}`).value.trim();
    const notes = document.getElementById(`notes_${idSafeEmail}`).value.trim();
    
    if (!appState.studentProgress[teacherId]) appState.studentProgress[teacherId] = {};
    appState.studentProgress[teacherId][email] = { level, notes };
    saveTeachers();
}

function renderTeacherAlarms() {
    const container = document.getElementById('teacher-alarms-list');
    if (!container) return;

    const activeTeacher = appState.teachers.find(t => t.email === appState.currentUser);
    if (!activeTeacher) return;
    const teacherId = activeTeacher.id;

    const alarms = appState.teacherAlarms[teacherId] || [];

    if (alarms.length === 0) {
        container.innerHTML = "<p style='color:#888;'>Kurulu bir alarm veya hatırlatıcı yok.</p>";
        return;
    }

    let html = '<div style="position: relative; padding-left: 20px; border-left: 2px solid #e3f2fd; margin-left: 10px;">';
    alarms.forEach(alarm => {
        const isPast = alarm.isCompleted;
        const iconColor = isPast ? "#ccc" : "#20C997";
        const cardBg = isPast ? "#f8f9fa" : "#ffffff";
        const textColor = isPast ? "#999" : "#333";
        const textDec = isPast ? "line-through" : "none";
        const shadow = isPast ? "none" : "0 4px 12px rgba(0,0,0,0.05)";
        const border = isPast ? "1px solid #eee" : "1px solid #e3f2fd";
        
        html += `
        <div style="position: relative; margin-bottom: 20px;">
            <div style="position: absolute; left: -29px; top: 15px; width: 16px; height: 16px; border-radius: 50%; background: ${iconColor}; border: 3px solid white; box-shadow: 0 0 0 2px ${iconColor}33;"></div>
            <div style="background: ${cardBg}; border: ${border}; box-shadow: ${shadow}; padding: 15px 20px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; transition: 0.3s ease;">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: ${iconColor};">${alarm.time}</div>
                    <div style="text-decoration: ${textDec}; color: ${textColor}; font-size: 1.1rem;">
                        ${alarm.note}
                    </div>
                </div>
                <div style="display: flex; gap: 8px;">
                    <button class="btn btn-sm" style="background: ${isPast ? '#e9ecef' : '#e8f9f4'}; color: ${isPast ? '#6c757d' : '#20c997'}; border: none; border-radius: 8px; font-weight: bold;" onclick="toggleAlarmStatus('${teacherId}', ${alarm.id})">
                        ${isPast ? 'Geri Al' : '✓ Tamamla'}
                    </button>
                    <button class="btn btn-sm" style="background: #ffebe9; color: #dc3545; border: none; border-radius: 8px; font-weight: bold;" onclick="removeTeacherAlarm('${teacherId}', ${alarm.id})">Sil</button>
                </div>
            </div>
        </div>`;
    });
    html += '</div>';
    container.innerHTML = html;
}

function addTeacherAlarm() {
    const activeTeacher = appState.teachers.find(t => t.email === appState.currentUser);
    if (!activeTeacher) return;
    const teacherId = activeTeacher.id;
    
    const time = document.getElementById('new-alarm-time').value;
    const note = document.getElementById('new-alarm-note').value.trim();

    if (!time || !note) return showCustomAlert("Lütfen saat ve not alanlarını doldurun.");
    try { if (typeof alarmBildirimIzni === 'function') alarmBildirimIzni(); } catch (e) { }      /* dokunuşla, henüz sorulmadıysa (08.12.2026) */

    if (!appState.teacherAlarms[teacherId]) appState.teacherAlarms[teacherId] = [];
    
    appState.teacherAlarms[teacherId].push({
        id: Date.now(),
        time: time,
        note: note,
        isCompleted: false
    });
    
    // Sort alarms by time
    appState.teacherAlarms[teacherId].sort((a, b) => a.time.localeCompare(b.time));
    
    saveTeachers();
    renderTeacherAlarms();
    
    document.getElementById('new-alarm-time').value = '';
    document.getElementById('new-alarm-note').value = '';
}

function setQuickTime(addMinutes) {
    const timeInput = document.getElementById('new-alarm-time');
    if (!timeInput) return;
    const now = new Date();
    now.setMinutes(now.getMinutes() + addMinutes);
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    timeInput.value = `${h}:${m}`;
}

function toggleAlarmStatus(teacherId, alarmId) {
    const alarm = appState.teacherAlarms[teacherId].find(a => a.id === alarmId);
    if (alarm) {
        alarm.isCompleted = !alarm.isCompleted;
        saveTeachers();
        renderTeacherAlarms();
    }
}

async function removeTeacherAlarm(teacherId, alarmId) {
    appState.teacherAlarms[teacherId] = appState.teacherAlarms[teacherId].filter(a => a.id !== alarmId);
    saveTeachers();
    renderTeacherAlarms();          /* eskiden olmayan renderTeacherAlarmsList çağrılıyordu: silinen hatırlatıcı listede kalıyordu (08.12.2026) */
}

function toggleTeacherPasswordVisibility() {
    const input = document.getElementById('teacher-profile-password');
    if (input) {
        input.type = input.type === 'password' ? 'text' : 'password';
    }
}

function enableTeacherPasswordEdit() {
    const input = document.getElementById('teacher-profile-password');
    const editBtn = document.getElementById('edit-teacher-password-btn');
    const saveBtn = document.getElementById('save-teacher-password-btn');
    if (input && editBtn && saveBtn) {
        input.disabled = false;
        input.type = 'text'; // Değiştirirken görsün diye
        input.focus();
        editBtn.style.display = 'none';
        saveBtn.style.display = 'inline-block';
    }
}

function saveTeacherPassword(teacherId) {
    const input = document.getElementById('teacher-profile-password');
    if (!input || !input.value.trim()) {
        showCustomAlert("Şifre boş olamaz.");
        return;
    }
    /* Firebase Auth alt sınırı 6 karakter; daha kısası updatePassword'da
       hata verip kullanıcıyı "kaydettim" sanısında bırakıyordu. */
    if (input.value.trim().length < 6) {
        showCustomAlert("Şifre en az 6 karakter olmalı.");
        return;
    }
    
    const teacher = appState.teachers.find(t => t.id === teacherId);
    if (teacher) {
        teacher.password = input.value.trim();
        saveTeachers();
        
        // Update users mock as well so they can login with new password
        let users = JSON.parse(localStorage.getItem('mockUsers') || '{}');
        if (users[teacher.email]) {
            users[teacher.email].password = teacher.password;
            localStorage.setItem('mockUsers', JSON.stringify(users));
        }

        if (typeof firebase !== 'undefined' && isFirebaseReady) {
            const user = firebase.auth().currentUser;
            if (user) {
                user.updatePassword(teacher.password).then(() => {
                    showCustomAlert("Şifreniz başarıyla güncellendi.");
                }).catch(err => {
                    showCustomAlert("Firebase şifre güncelleme hatası: " + err.message + "\nLütfen çıkış yapıp tekrar giriş yaparak deneyin.");
                });
            } else {
                showCustomAlert("Şifreniz başarıyla güncellendi.");
            }
        } else {
            showCustomAlert("Şifreniz başarıyla güncellendi.");
        }
        
        // Reset UI
        input.disabled = true;
        input.type = 'password';
        document.getElementById('edit-teacher-password-btn').style.display = 'inline-block';
        document.getElementById('save-teacher-password-btn').style.display = 'none';
    }
}



function renderTeacherScheduleEditor() {
    const editor = document.getElementById('teacher-schedule-editor');
    if (!editor) return;

    const activeTeacher = appState.teachers.find(t => t.email === appState.currentUser);
    if (!activeTeacher) return;
    const teacherId = activeTeacher.id;

    editor.innerHTML = getTeacherCalendarEditorHtml(teacherId, false);
}

// ==========================================================================
// ÖĞRETMEN MÜSAİTLİK TAKVİMİ KALICILIĞI — Firestore: takvimler/{teacherId}
// ==========================================================================
function saveTeacherSchedule(teacherId){
    if (typeof firebase === 'undefined' || !firebase.firestore) return;
    var sched = teacherSchedules[teacherId];
    if (!sched) return;
    firebase.firestore().collection('takvimler').doc(String(teacherId)).set({
        schedule: sched
    }).catch(function(e){ console.warn('takvim kaydedilemedi:', e && e.code); });
}
function loadTeacherSchedules(){
    if (typeof firebase === 'undefined' || !firebase.firestore) return;
    firebase.firestore().collection('takvimler').get().then(function(snap){
        var changed=false;
        snap.forEach(function(d){
            var saved = d.data() || {};
            if (Array.isArray(saved.schedule)) { teacherSchedules[d.id] = saved.schedule; changed=true; }
        });
        if (changed) {
            if (typeof renderTeacherScheduleEditor === 'function' && document.getElementById('teacher-schedule-editor')) renderTeacherScheduleEditor();
            if (typeof renderAdminTeacherScheduleEditor === 'function' && document.getElementById('admin-teacher-schedule-editor') && document.getElementById('admin-teacher-schedule-editor').innerHTML.trim() !== '') renderAdminTeacherScheduleEditor();
            /* öğretmen penceresinin Takvim sekmesi açıksa onu da tazele */
            if (document.getElementById('ogd-takvim') && window.KidefOgretmenDetay && KidefOgretmenDetay.takvimCiz) KidefOgretmenDetay.takvimCiz();
        }
    }).catch(function(e){ console.warn('takvimler okunamadı:', e && e.code); });
}
window.saveTeacherSchedule = saveTeacherSchedule;
window.loadTeacherSchedules = loadTeacherSchedules;

async function toggleSlotStatus(teacherId, groupName, time, element, isStudentBooked = false) {
    if (isStudentBooked) {
        showCustomAlert("Bu saat spesifik olarak bir öğrenci randevusuna ayrılmıştır.\n\nEğer bu saati açmak istiyorsanız, öncelikle 'Tüm Randevu Talepleri' (veya Derslerim) bölümünden öğrencinin randevusunu iptal etmelisiniz.");
        return;
    }

    if (!teacherSchedules[teacherId]) teacherSchedules[teacherId] = (typeof createDefaultSchedule === 'function' ? createDefaultSchedule() : []);
    const group = teacherSchedules[teacherId].find(g => g.name === groupName);
    if (!group) return;
    const currentStatus = group.data[time] || "musait";
    
    if (currentStatus !== "musait") {
        const studentName = currentStatus === "dolu" ? "Bu" : `"${currentStatus}" isimli öğrencinin`;
        if (!await showCustomConfirm(`Emin misiniz? ${studentName} dersini iptal edip bu saati müsaite çevirmek üzeresiniz.`)) {
            return;
        }
    }

    const newStatus = currentStatus === "musait" ? "dolu" : "musait";
    group.data[time] = newStatus;
    
    element.classList.remove("musait", "dolu");
    element.classList.add(newStatus);
    
    const label = newStatus === "dolu" ? "Dolu" : "Müsait";
    const icon = _aik(newStatus === "dolu" ? 'carpi' : 'tik');
    element.innerHTML = `${icon} ${time}<br><small style="font-size:0.7rem;">${label}</small>`;
    
    saveTeacherSchedule(teacherId);
}

// Sürüklenebilir Kamera Mantığı
window.addEventListener('DOMContentLoaded', () => {
    const dragItem = document.getElementById("draggable-camera");
    if (!dragItem) return;
    let active = false, currentX, currentY, initialX, initialY, xOffset = 0, yOffset = 0;

    dragItem.addEventListener("mousedown", dragStart, false);
    document.addEventListener("mouseup", dragEnd, false);
    document.addEventListener("mousemove", drag, false);
    dragItem.addEventListener("touchstart", dragStart, {passive: false});
    document.addEventListener("touchend", dragEnd, false);
    document.addEventListener("touchmove", drag, {passive: false});

    function dragStart(e) {
        initialX = (e.type === "touchstart" ? e.touches[0].clientX : e.clientX) - xOffset;
        initialY = (e.type === "touchstart" ? e.touches[0].clientY : e.clientY) - yOffset;
        if (e.target === dragItem || dragItem.contains(e.target)) active = true;
    }
    function dragEnd(e) { initialX = currentX; initialY = currentY; active = false; }
    function drag(e) {
        if (active) {
            e.preventDefault();
            currentX = (e.type === "touchmove" ? e.touches[0].clientX : e.clientX) - initialX;
            currentY = (e.type === "touchmove" ? e.touches[0].clientY : e.clientY) - initialY;
            xOffset = currentX; yOffset = currentY;
            dragItem.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        }
    }
});



/* ==========================================================================
   ÖĞRENCİYİ ÖĞRETMENE TANIMLA  (yalnız yönetici)

   NEDEN: Öğrencinin öğretmene bağlanmasının tek yolu, öğrencinin kodu
   kendi elleriyle girmesiydi. Kodu bilmeyen / girmeyen öğrenci sistemde
   duruyor ama hiçbir öğretmene bağlı olmuyordu. Artık yönetici bu işi
   öğrencinin yerine yapabiliyor.

   NASIL: Yönetici, öğrencinin ogrenciBaglari/{uid} belgesini "bekliyor"
   durumuyla açar (yoneticiTanimli:true). Bu belge öğretmenin canlı
   dinleyicisine (OH.istekleriDinle) anında düşer; öğretmen başlıktaki
   zilden görür, sınıfı seçer, onaylar.

   NİÇİN DOĞRUDAN "onayli" YAZMIYORUZ: Öğrenci satırı (adı, kodu, notları)
   öğretmenin KENDİ userData'sının içinde yaşar. Yönetici oraya yazarsa,
   öğretmenin tarayıcısındaki kopya bir sonraki save()'te üzerine yazar ve
   öğrenci kaybolur. Bu yüzden satırı her zaman öğretmenin kendisi açar.
   Yönetici yalnızca sınıfı ÖNERİR (onerilenLId/onerilenCId); öğretmenin
   penceresinde o sınıf hazır seçili gelir, tek tuş kalır.
   ========================================================================== */

var _abVeri = { ogrenciler: [], ogretmenler: [], baglar: {}, zaman: 0 };

function _abAd(v, uid) {
    var a = (v && v.name && v.name !== 'Belirtilmedi') ? v.name : '';
    return a || (v && v.email) || uid || '';
}

/* Öğretmenin userData'sındaki seviye/sınıf ağacını seçenek listesine çevirir. */
function _abSiniflar(v) {
    var cikti = [];
    try {
        var d = v && v.userData ? JSON.parse(v.userData) : null;
        if (!d || !d.levels) return cikti;
        var sira = (d.levelOrder && d.levelOrder.length) ? d.levelOrder : Object.keys(d.levels);
        sira.forEach(function (lId) {
            var lvl = d.levels[lId];
            if (!lvl || !lvl.classes) return;
            Object.keys(lvl.classes).forEach(function (cId) {
                var cls = lvl.classes[cId] || {};
                cikti.push({
                    lId: lId, cId: cId,
                    ad: (lvl.name || lId) + ' / ' + (cls.name || cId),
                    mevcut: (cls.students || []).length
                });
            });
        });
    } catch (e) { }
    return cikti;
}

function adminBaglamaYukle(zorla) {
    var kap = document.getElementById('admin-baglama');
    if (!kap) return;
    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) {
        kap.innerHTML = '<p style="color:#7f8c8d;">Bu bölüm çevrimdışıyken kullanılamaz.</p>';
        return;
    }
    /* 60 sn'lik önbellek: aynı bölümü açıp kapamak koleksiyonu tekrar okumasın. */
    if (!zorla && _abVeri.zaman && (Date.now() - _abVeri.zaman) < 60000) { _abCiz(); return; }

    kap.innerHTML = '<p style="color:#7f8c8d;">Yükleniyor…</p>';
    var db2 = firebase.firestore();

    Promise.all([
        db2.collection('kullanicilar').get(),
        db2.collection('ogrenciBaglari').get().catch(function () { return { forEach: function () { } }; })
    ]).then(function (r) {
        var ogr = [], ogt = [];
        r[0].forEach(function (doc) {
            var v = doc.data() || {};
            v._id = doc.id;
            if (v.role === 'teacher' || v.role === 'admin') {
                ogt.push({ uid: doc.id, ad: _abAd(v, doc.id), email: v.email || '',
                           onay: v.ogretmenOnay || '', siniflar: _abSiniflar(v) });
            }
            /* Rolü hiç yazılmamış eski hesaplar da öğrenci sayılır. */
            if (v.role === 'student' || !v.role) {
                ogr.push({ uid: doc.id, ad: _abAd(v, doc.id), email: v.email || '',
                           cinsiyet: v.cinsiyet || '' });
            }
        });
        var baglar = {};
        r[1].forEach(function (doc) { baglar[doc.id] = doc.data() || {}; });

        ogr.sort(function (a, b) { return String(a.ad).localeCompare(String(b.ad), 'tr'); });
        /* Onayı bekleyen/reddedilen öğretmen siteye giremez; ona tanımlamak
           boşa gider. Bu yüzden onaylı olanlar (ve rolü eski kayıt olanlar)
           listenin başına, geri kalanlar sonuna alınır. */
        ogt.sort(function (a, b) {
            var ak = (a.onay === 'bekliyor' || a.onay === 'reddedildi') ? 1 : 0;
            var bk = (b.onay === 'bekliyor' || b.onay === 'reddedildi') ? 1 : 0;
            if (ak !== bk) return ak - bk;
            return String(a.ad).localeCompare(String(b.ad), 'tr');
        });

        _abVeri = { ogrenciler: ogr, ogretmenler: ogt, baglar: baglar, zaman: Date.now() };
        _abCiz();
    }).catch(function (e) {
        kap.innerHTML = '<p style="color:#EF5350;">Liste alınamadı: ' +
            _fbEsc((e && (e.code || e.message)) || e) + '</p>' +
            '<button class="btn" onclick="adminBaglamaYukle(true)" style="margin-top:10px; font-size:.9rem;">' + _aik('yenile') + 'Yenile</button>';
    });
}
window.adminBaglamaYukle = adminBaglamaYukle;

/* Öğrencinin bağ belgeleri (eski tek kimlikli + yeni öğrenci__öğretmen kimlikli); ogretmenUid belge
   kimliğinden tamamlanır — SINIF SEÇİMİ (05.11.2026): eskiden yalnız eski kimlik bakılıyordu. */
function _abBaglari(uid) {
    var L = [];
    Object.keys(_abVeri.baglar).forEach(function (k) {
        var b = _abVeri.baglar[k] || {}, p = String(k).split('__');
        if (String(b.uid || p[0]) !== String(uid)) return;
        var ogt = b.ogretmenUid || (p.length > 1 ? p[1] : '');
        L.push(Object.assign({}, b, { _id: k, ogretmenUid: ogt }));
    });
    return L;
}
/* Bir öğrencinin şu anki bağı: rozet + açıklama (onaylı varsa o; yoksa bekleyen; önerilen sınıfla) */
function _abDurum(uid) {
    var L = _abBaglari(uid).filter(function (b) { return b.durum === 'onayli' || b.durum === 'bekliyor'; });
    L.sort(function (a, b) { return (a.durum === 'onayli' ? 0 : 1) - (b.durum === 'onayli' ? 0 : 1); });
    var b = L[0];
    if (!b) return { renk: '#9aa5b1', zemin: '#F0F3F7', ad: 'Bağlı değil', not: '' };
    var ogtAd = b.ogretmenAd || '';
    for (var i = 0; i < _abVeri.ogretmenler.length; i++) {
        if (_abVeri.ogretmenler[i].uid === b.ogretmenUid) { ogtAd = _abVeri.ogretmenler[i].ad; break; }
    }
    var yer = (b.seviyeAd || '') + (b.sinifAd ? ' / ' + b.sinifAd : '');
    if (b.durum === 'onayli') {
        return { renk: '#1E8449', zemin: '#E8F6EF', ad: 'Onaylı' + (L.length > 1 ? ' +' + (L.length - 1) : ''),
                 not: (ogtAd || '—') + (yer ? ' · ' + yer : '') };
    }
    return { renk: '#B5670A', zemin: '#FEF3E2', ad: _aoyOnayGecerli(b) ? 'Yönetici onayladı' : 'Bekliyor',
             not: (ogtAd || '—') + ((_aoyOneri(b) && b.onerilenAd) ? ' · ' + b.onerilenAd + (b.onerenOgrenci ? ' (öğrenci seçti)' : '') : (yer ? ' · ' + yer : '')) };
}

function _abCiz() {
    var kap = document.getElementById('admin-baglama');
    if (!kap) return;

    if (!_abVeri.ogretmenler.length) {
        kap.innerHTML = '<p style="color:#7f8c8d;">Sistemde kayıtlı öğretmen yok.</p>' +
            '<button class="btn" onclick="adminBaglamaYukle(true)" style="margin-top:10px; font-size:.9rem;">' + _aik('yenile') + 'Yenile</button>';
        return;
    }

    var ogtSec = _abVeri.ogretmenler.map(function (t) {
        return '<option value="' + _fbEsc(t.uid) + '">' + _fbEsc(t.ad) +
               (t.email ? ' — ' + _fbEsc(t.email) : '') +
               (t.onay === 'bekliyor' ? '  (onay bekliyor)' : '') + '</option>';
    }).join('');

    var bekleyen = 0;
    Object.keys(_abVeri.baglar).forEach(function (k) {
        if (_abVeri.baglar[k] && _abVeri.baglar[k].durum === 'bekliyor') bekleyen++;
    });
    var rozet = document.getElementById('admin-baglama-badge');
    if (rozet) rozet.innerHTML = bekleyen
        ? '<span style="background:#F39C12; color:#fff; border-radius:999px; padding:2px 10px; font-size:0.8rem; margin-left:8px;">' +
          bekleyen + ' onay bekliyor</span>' : '';

    var kut = 'padding:9px 11px; border:1px solid #cbd5e1; border-radius:9px; background:#fff; font-family:inherit; font-size:.92rem;';

    kap.innerHTML =
        '<div style="display:flex; gap:10px; flex-wrap:wrap; align-items:flex-end; margin-bottom:14px;">' +
          '<label style="flex:1 1 260px; min-width:0;">' +
            '<span style="display:block; font-size:.78rem; font-weight:700; color:#16A085; margin-bottom:4px;">ÖĞRETMEN</span>' +
            '<select id="abOgretmen" onchange="_abSinifTazele()" style="width:100%; box-sizing:border-box; ' + kut + '">' +
            ogtSec + '</select></label>' +
          '<label style="flex:1 1 240px; min-width:0;">' +
            '<span style="display:block; font-size:.78rem; font-weight:700; color:#16A085; margin-bottom:4px;">SINIF (isteğe bağlı)</span>' +
            '<select id="abSinif" style="width:100%; box-sizing:border-box; ' + kut + '"></select></label>' +
          /* ÖĞRETMEN ADINA ONAYLA (SINIF SEÇİMİ, 05.11.2026) */
          '<label style="flex:1 1 100%; display:flex; align-items:center; gap:8px; font-size:.86rem; color:#2c3e50; cursor:pointer;">' +
            '<input type="checkbox" id="abOnayla" style="width:17px; height:17px;"> Öğretmen adına onayla ' +
            '<small style="color:#8A94A3;">(sınıf seçiliyse; öğretmen siteye girince öğrenci o sınıfa kendiliğinden eklenir)</small></label>' +
        '</div>' +

        '<div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom:10px;">' +
          '<input id="abAra" type="search" placeholder="Öğrenci ara (ad ya da e-posta)…" oninput="_abSuz()" ' +
            'style="flex:1 1 240px; min-width:0; ' + kut + '">' +
          '<button class="btn" onclick="_abHepsi(true)" style="font-size:.85rem;">Tümünü seç</button>' +
          '<button class="btn" onclick="_abHepsi(false)" style="font-size:.85rem;">Temizle</button>' +
          '<button class="btn" onclick="adminBaglamaYukle(true)" style="font-size:.85rem;">' + _aik('yenile') + 'Yenile</button>' +
        '</div>' +

        '<div id="abListe" style="max-height:360px; overflow-y:auto; border:1px solid #E9EEF5; border-radius:12px; background:#fff;"></div>' +

        '<div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-top:12px;">' +
          '<span id="abSayac" style="flex:1; font-size:.86rem; color:#7f8c8d;">0 öğrenci seçildi</span>' +
          '<button class="btn" onclick="adminBagiKaldir()" ' +
            'style="background:#FDEDEC; color:#B03A2E; font-size:.9rem;">Bağı kaldır</button>' +
          '<button class="btn btn-primary" onclick="adminOgrenciTanimla()" style="font-size:.95rem;">' +
            'Seçilenleri bu öğretmene tanımla</button>' +
        '</div>';

    _abSinifTazele();
    _abSuz();
}

/* Seçili öğretmenin sınıfları — yönetici istersen sınıfı da önerir. */
function _abSinifTazele() {
    var s = document.getElementById('abOgretmen');
    var k = document.getElementById('abSinif');
    if (!s || !k) return;
    var t = null;
    for (var i = 0; i < _abVeri.ogretmenler.length; i++) {
        if (_abVeri.ogretmenler[i].uid === s.value) { t = _abVeri.ogretmenler[i]; break; }
    }
    var opt = '<option value="" data-ad="">— öğretmen kendisi seçsin —</option>';
    if (t && t.siniflar.length) {
        /* data-ad: sınıfın SADE adı. Seçenek metninde "(3 öğrenci)" de var;
           öneri kaydına o mevcut sayısı sızmasın diye ad ayrı taşınıyor. */
        opt += t.siniflar.map(function (c) {
            return '<option value="' + _fbEsc(c.lId + '|||' + c.cId) + '" data-ad="' + _fbEsc(c.ad) + '">' +
                   _fbEsc(c.ad) + ' (' + c.mevcut + ' öğrenci)</option>';
        }).join('');
    } else {
        opt = '<option value="">— bu öğretmenin sınıfı görünmüyor —</option>';
    }
    k.innerHTML = opt;
}
window._abSinifTazele = _abSinifTazele;

function _abSuz() {
    var l = document.getElementById('abListe');
    if (!l) return;
    var q = (document.getElementById('abAra') || {}).value || '';
    q = _araNorm(q);

    var secili = _abSecilenler();
    var satir = '';
    var n = 0;
    _abVeri.ogrenciler.forEach(function (o) {
        if (!_araUyar(o.ad + ' ' + o.email, q)) return;
        n++;
        var d = _abDurum(o.uid);
        var emj = _aik('kisi', 'tek');
        satir +=
            '<label style="display:flex; align-items:center; gap:10px; padding:9px 12px; border-bottom:1px solid #F2F5F9; cursor:pointer;">' +
              '<input type="checkbox" class="ab-tik" value="' + _fbEsc(o.uid) + '" onchange="_abSayacYaz()"' +
                (secili.indexOf(o.uid) > -1 ? ' checked' : '') + ' style="width:17px; height:17px; flex:0 0 auto;">' +
              '<span class="ab-simge">' + emj + '</span>' +
              '<span style="flex:1 1 auto; min-width:0;">' +
                '<b style="display:block; color:#2c3e50; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' +
                  _fbEsc(o.ad) + '</b>' +
                '<span style="font-size:.82rem; color:#8a94a3;">' + _fbEsc(o.email) +
                  (d.not ? ' · ' + _fbEsc(d.not) : '') + '</span>' +
              '</span>' +
              '<span style="flex:0 0 auto; padding:3px 10px; border-radius:999px; font-size:.76rem; font-weight:700; ' +
                'color:' + d.renk + '; background:' + d.zemin + ';">' + d.ad + '</span>' +
            '</label>';
    });

    l.innerHTML = satir || '<p style="padding:16px; color:#8a94a3; margin:0;">Eşleşen öğrenci yok.</p>';
    _abSayacYaz();
}
window._abSuz = _abSuz;

function _abSecilenler() {
    var a = [];
    var t = document.querySelectorAll('#abListe .ab-tik');
    for (var i = 0; i < t.length; i++) if (t[i].checked) a.push(t[i].value);
    return a;
}

function _abSayacYaz() {
    var s = document.getElementById('abSayac');
    if (s) {
        var n = _abSecilenler().length;
        s.textContent = n ? (n + ' öğrenci seçildi') : 'Listeden öğrenci seç';
    }
}
window._abSayacYaz = _abSayacYaz;

function _abHepsi(ac) {
    var t = document.querySelectorAll('#abListe .ab-tik');
    for (var i = 0; i < t.length; i++) t[i].checked = !!ac;
    _abSayacYaz();
}
window._abHepsi = _abHepsi;

/* --- ASIL İŞ: seçili öğrencileri seçili öğretmene tanımla --- */
function adminOgrenciTanimla() {
    var uidler = _abSecilenler();
    if (!uidler.length) { _abUyar('Önce listeden en az bir öğrenci seç.'); return; }

    var sOgt = document.getElementById('abOgretmen');
    var ogtUid = sOgt && sOgt.value;
    if (!ogtUid) { _abUyar('Önce bir öğretmen seç.'); return; }

    var ogt = null;
    for (var i = 0; i < _abVeri.ogretmenler.length; i++) {
        if (_abVeri.ogretmenler[i].uid === ogtUid) { ogt = _abVeri.ogretmenler[i]; break; }
    }
    if (!ogt) { _abUyar('Öğretmen bulunamadı, listeyi yenile.'); return; }

    var sSnf = document.getElementById('abSinif');
    var snf = (sSnf && sSnf.value) || '';
    var snfAd = '';
    if (snf && sSnf.selectedIndex > -1) {
        var o = sSnf.options[sSnf.selectedIndex];
        snfAd = o.getAttribute('data-ad') || o.text;
    }

    /* Zaten başka bir öğretmene ONAYLI bağlı olanları ayrıca söyle. */
    var cakisan = uidler.filter(function (u) {
        return _abBaglari(u).some(function (b) { return b.durum === 'onayli' && b.ogretmenUid && b.ogretmenUid !== ogtUid; });
    }).length;
    /* ÖĞRETMEN ADINA ONAYLA (SINIF SEÇİMİ, 05.11.2026): sınıf seçiliyse istek yoneticiOnay ile gider,
       öğretmenin tarayıcısı öğrenciyi o sınıfa kendiliğinden ekler. */
    var onayKutu = document.getElementById('abOnayla'), onay = !!(onayKutu && onayKutu.checked);
    if (onay && !snf) { _abUyar('Öğretmen adına onaylamak için bir sınıf seç.'); return; }

    var soru = uidler.length + ' öğrenci "' + ogt.ad + '" öğretmenine tanımlansın mı?' +
        (snf ? '\nÖnerilen sınıf: ' + snfAd : '\nSınıfı öğretmen kendisi seçecek.') +
        (onay ? '\nÖğretmen adına ONAYLANACAK: öğretmen siteye girince öğrenci bu sınıfa kendiliğinden eklenir.' : '') +
        (cakisan ? '\n\nDİKKAT: ' + cakisan + ' öğrenci şu an BAŞKA bir öğretmene onaylı bağlı; bağları bu öğretmene taşınacak.' : '');

    _abSor(soru, function () { _abYaz(uidler, ogt, snf, snfAd, onay); });
}
window.adminOgrenciTanimla = adminOgrenciTanimla;

function _abYaz(uidler, ogt, snf, snfAd, onay) {
    var db2 = firebase.firestore();
    var damga;
    try { damga = firebase.firestore.FieldValue.serverTimestamp(); } catch (e) { damga = Date.now(); }

    var isler = uidler.map(function (uid) {
        var o = null;
        for (var i = 0; i < _abVeri.ogrenciler.length; i++) {
            if (_abVeri.ogrenciler[i].uid === uid) { o = _abVeri.ogrenciler[i]; break; }
        }
        var kayit = {
            uid: uid,
            email: (o && o.email) || '',
            ad: (o && o.ad) || '',
            tur: 'ogretmen',              /* satır öğretmen onaylarken açılacak */
            ogretmenUid: ogt.uid,
            ogretmenAd: ogt.ad,
            durum: 'bekliyor',
            yoneticiTanimli: true,
            istekTarih: damga
        };
        if (snf) {
            var pr = snf.split('|||');
            kayit.onerilenLId = pr[0];
            kayit.onerilenCId = pr[1];
            kayit.onerilenAd = snfAd || '';
            kayit.onerenOgrenci = false;
        }
        if (onay && snf) { kayit.yoneticiOnay = true; kayit.yoneticiOnayTarih = damga; }   /* öğretmen adına onay (05.11.2026) */
        return db2.collection('ogrenciBaglari')
                  .doc(taBagKimlik(uid, ogt.uid)).set(kayit, { merge: true });
    });

    Promise.all(isler).then(function () {
        _abUyar(uidler.length + ' öğrenci "' + ogt.ad + '" öğretmenine tanımlandı. ' +
                (onay && snf ? 'Öğretmen siteye girince öğrenciler ' + snfAd + ' sınıfına kendiliğinden eklenir.'
                             : 'Öğretmen kendi panelindeki zilden onaylayacak.'));
        delete _abOnbellek.bag;                               /* öğrenci listesi taze bağları görsün */
        adminBaglamaYukle(true);
    }).catch(function (e) {
        _abUyar('Tanımlama başarısız: ' + ((e && (e.code || e.message)) || e) +
                '\n(Firestore kuralları güncel mi? ogrenciBaglari için yöneticiye create izni gerekiyor.)');
    });
}

/* Seçili öğrencilerin bağını tamamen siler — öğrenci yeniden kod girebilir. */
function adminBagiKaldir() {
    var uidler = _abSecilenler();
    if (!uidler.length) { _abUyar('Önce listeden en az bir öğrenci seç.'); return; }
    _abSor(uidler.length + ' öğrencinin öğretmen bağı kaldırılsın mı?\n' +
           'Öğrencinin notları silinmez; yalnız bağ kaydı kalkar ve öğrenci yeniden kod girebilir.',
    function () {
        var db2 = firebase.firestore();
        /* Ogrencinin BUTUN baglari kaldirilir (birden cok ogretmeni olabilir);
           eski tek kimlikli kayit da silinir. */
        Promise.all(uidler.map(function (uid) {
            return db2.collection('ogrenciBaglari').where('uid', '==', uid).get()
                .then(function (snap) {
                    var sil = [];
                    snap.forEach(function (doc) { sil.push(doc.ref.delete()); });
                    sil.push(db2.collection('ogrenciBaglari').doc(uid).delete().catch(function () { }));
                    return Promise.all(sil);
                });
        })).then(function () {
            _abUyar(uidler.length + ' öğrencinin bağı kaldırıldı.');
            adminBaglamaYukle(true);
        }).catch(function (e) {
            _abUyar('Kaldırılamadı: ' + ((e && (e.code || e.message)) || e));
        });
    });
}
window.adminBagiKaldir = adminBagiKaldir;

/* Sitenin kendi pencereleri varsa onlar, yoksa tarayıcınınki. */
function _abUyar(m) {
    if (typeof showCustomAlert === 'function') return showCustomAlert(m);
    alert(m);
}
function _abSor(m, evet) {
    if (typeof showCustomConfirm === 'function') {
        var r = showCustomConfirm(m);
        if (r && r.then) { r.then(function (o) { if (o) evet(); }); return; }
        if (r) evet();
        return;
    }
    if (confirm(m)) evet();
}

/* ==========================================================================
   ÖĞRETMEN OLABİLECEK ÖĞRENCİLER (02.11.2026) — yönetici: öğretmenler öğrenci hesabıyla siteyi
   ücretsiz kullanmasın; panelde «öğretmen olabilir» listesi, tek tuşla öğretmen hesabına çevir.
   · Bölüm açılınca okunur (10 dk önbellek): kullanicilar (Kayıtlı Öğrenciler listesiyle ortak) ve
     ogrenciBaglari.
   · İşaretler (puan): tahtada süre 3 · mesleği öğretmen/hoca/eğitimci… 3 · e-posta meb.gov.tr /
     meb.k12.tr ya da adında öğretmen/hoca 2 · ankette «yetişkin» 1 · hiçbir öğretmene bağlı değil 1 ·
     sitede 3 saatten çok ya da 8 gün ve üstü 1. Puanı 2 ve üstü listelenir, en olası üstte.
   · «Öğretmen yap»: KidefErisim.onayla (rol teacher + onaylı + hoş geldin mesajı), ogrencidenCevrildi
     zamanı; öğretmen sayacı tazelenir. «Öğrenci»: inceleme.karar 'ogrenci' yazılır, kart alttaki
     «Öğrenci dediklerin» kümesine iner (oradan da öğretmen yapılabilir).
   ========================================================================== */
var _asp = { L: null, ogr: {}, ogt: {} };
var ASP_MESLEK = /öğretmen|ogretmen|hoca|eğitimci|egitimci|teacher|akademisyen|öğretim görevlisi|ogretim gorevlisi|müdür|mudur|idareci/;
function _aspStil() {
    if (document.getElementById('asp-stil')) return;
    var st = document.createElement('style');
    st.id = 'asp-stil';
    st.textContent = [
        '#admin-supheli .asp-ust{display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;',
        '  margin:0 0 10px; font-size:.88rem; color:#5B6B7F; font-weight:800;}',
        '#admin-supheli .asp-kart{display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap;',
        '  padding:12px 14px; margin:0 0 10px; border-radius:14px; background:#fff; border:1px solid #E6ECF3;',
        '  box-shadow:0 2px 8px rgba(15,42,67,.05);}',
        '#admin-supheli .asp-sol{flex:1 1 260px; min-width:0;}',
        '#admin-supheli .asp-ad{font-weight:800; color:#2c3e50; font-size:1rem;}',
        '#admin-supheli .asp-alt{font-size:.8rem; color:#8A94A3; margin-top:2px; overflow-wrap:anywhere;}',
        '#admin-supheli .asp-cipler{display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;}',
        '#admin-supheli .asp-cip{font-size:.78rem; font-weight:700; padding:3px 9px; border-radius:999px;',
        '  background:#F4F7FB; color:#4A5A6B; border:1px solid #E3E9F1; overflow-wrap:anywhere;}',
        '#admin-supheli .asp-cip.g3{background:#FDEDEC; color:#B03A2E; border-color:#F5C6C1;}',
        '#admin-supheli .asp-cip.g2{background:#FFF4E6; color:#B9690F; border-color:#F8DDB8;}',
        '#admin-supheli .asp-tus{display:flex; gap:8px; flex-wrap:wrap; align-items:center;}',
        '#admin-supheli .asp-tus button{border:0; border-radius:10px; padding:8px 14px; font-weight:800; font-size:.86rem; cursor:pointer;}',
        '#admin-supheli .asp-tus .asp-ogt{background:#16A085; color:#fff;}',
        '#admin-supheli .asp-tus .asp-ogr{background:#F1F5F9; color:#2C3E50;}',
        '#admin-supheli .asp-bos{color:#7f8c8d; font-size:.9rem; margin:0;}',
        '#admin-supheli details.asp-gizli{margin-top:14px;}',
        '#admin-supheli details.asp-gizli > summary{cursor:pointer; font-weight:800; color:#5B6B7F; font-size:.9rem; margin-bottom:8px;}',
        '#admin-supheli-badge .asp-rozet{background:#E67E22; color:#fff; border-radius:12px; padding:1px 9px; font-size:.75rem; margin-left:8px;}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
}
function _aspSure(sn) {
    sn = Math.round(+sn || 0);
    if (sn < 3600) return Math.max(1, Math.round(sn / 60)) + ' dk';
    var s = Math.floor(sn / 3600), d = Math.round((sn % 3600) / 60);
    return s + ' sa' + (d ? ' ' + d + ' dk' : '');
}
/* bagli: true / false / null (bağlar okunamadı: o işaret konmaz) */
function _aspIsaretler(v, bagli) {
    var I = [], kul = v.kullanim || {}, alan = kul.alan || {};
    /* ÖĞRETMEN HESABINA GEÇİŞ İSTEĞİ (11.12.2026) — öğretmenler: "öğretmen olarak kayıt yaptığımız halde bilgilerde
       öğrenci görülüyor". Öğrenci hesabı profilinden istek gönderir (hesap/ogretmengecis.js → ogretmenIstek); en üste çıkar. */
    var ist = v.ogretmenIstek;
    if (ist && ist.t) I.push({ p: 6, ik: 'ogretmen', y: 'Öğretmen hesabı istedi' + (ist.not ? ': ' + String(ist.not).slice(0, 80) : ''), istek: _khtMs(ist.t) || 1 });
    var tahta = _tahtaSn(alan);          /* KUMANDA AYRI (04.12.2026): tahtanın iki yanı; canlı ders ayrı */
    if (tahta >= 60) I.push({ p: 3, ik: 'tahta', y: 'Tahtada ' + _aspSure(tahta) });
    var meslek = String(v.meslek || '').trim();
    if (meslek && ASP_MESLEK.test(meslek.toLocaleLowerCase('tr'))) I.push({ p: 3, ik: 'canta', y: meslek });
    var ep = String(v.email || '').toLowerCase(), m = ep.split('@')[0].match(/ogretmen|öğretmen|hoca|teacher/);
    if (/@meb\.(gov|k12)\.tr$/.test(ep)) I.push({ p: 2, ik: 'mektup', y: ep.split('@')[1] });
    else if (m) I.push({ p: 2, ik: 'mektup', y: 'e-postada «' + m[0] + '»' });
    if (v.anket && v.anket.sinif === 'yetiskin') I.push({ p: 1, ik: 'anket', y: 'Ankette: yetişkin' });
    if (bagli === false) I.push({ p: 1, ik: 'bag', y: 'Öğretmene bağlı değil' });
    var top = +kul.toplamSn || 0, gun = kul.gun ? Object.keys(kul.gun).length : 0;
    if (top >= 3 * 3600 || gun >= 8) I.push({ p: 1, ik: 'saat', y: 'Sitede ' + _aspSure(top) + (gun ? ' · ' + gun + ' gün' : '') });
    return I;
}
function _aspBaglar(snap) {
    if (!snap) return null;
    var B = {};
    snap.forEach(function (d) {
        var v = d.data() || {};
        if (v.durum !== 'onayli') return;
        var u = v.uid || String(d.id).split('__')[0];
        if (u) B[u] = true;
    });
    return B;
}
/* HESAP KORUMA (04.12.2026) — yönetici: "bazı öğretmenler ikinci bi hesapla öğrenci hesabı açıyor …" (seçim: yönetici listesini
   güçlendir). Yeni işaretler (hesap/koruma.js yazar): öğretmen hesabıyla aynı cihazda (öğrencinin cihazOgt'si ya da öğretmenin
   cihazOgr'si, son 90 gün) 3 · bağı aynı cihazdan onaylandı (bağda ky) 3 · adı bir öğretmenle aynı 2 (kendi öğretmeniyse 3) ·
   e-postası bir öğretmeninkine benziyor 2 (kendi öğretmeniyse 3). Tahta süresine kumanda da sayılır (canlı ders sayılmaz).
   Kartta «Engelle» (hesap/koruma.js › KidefEngel; adayları bu işaretlerdeki öğretmenler). */
function _aspBagDetay(snap) {
    if (!snap) return null;
    var D = {};
    snap.forEach(function (d) {
        var v = d.data() || {};
        if (v.durum !== 'onayli') return;
        var u = v.uid || String(d.id).split('__')[0];
        if (u) (D[u] = D[u] || []).push({ ogt: String(v.ogretmenUid || ''), ky: !!v.ky });
    });
    return D;
}
function _aspOgretmenler(snap) {
    var T = {};
    snap.forEach(function (d) { var v = d.data() || {}; if (v.role === 'teacher') T[d.id] = v; });
    return T;
}
function _aspAdNorm(s) {
    var H = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
    s = String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, function (c) { return H[c] || c; })
        .replace(/[^a-z0-9]+/g, ' ').trim();
    return s === 'belirtilmedi' ? '' : s;
}
function _aspEpNorm(s) { return String(s || '').toLowerCase().split('@')[0].replace(/[^a-z0-9]/g, ''); }
function _aspKoruma(v, uid, BD, T) {
    var I = [], SINIR = Date.now() - 90 * 86400000, bag = (BD && BD[uid]) || [], kendi = {};
    var ad = function (u) { var t = T[u]; return t ? ((t.name && t.name !== 'Belirtilmedi') ? t.name : (t.email || 'bir öğretmen')) : 'bir öğretmen'; };
    var adlar = function (L) { return L.slice(0, 2).map(ad).join(', ') + (L.length > 2 ? ' +' + (L.length - 2) : ''); };
    var C = {}, co = (v.cihazOgt && typeof v.cihazOgt === 'object') ? v.cihazOgt : {};
    Object.keys(co).forEach(function (u) { if (+co[u] > SINIR) C[u] = 1; });
    Object.keys(T).forEach(function (u) { var cr = T[u].cihazOgr; if (cr && +cr[uid] > SINIR) C[u] = 1; });
    var cu = Object.keys(C);
    if (cu.length) I.push({ p: 3, y: 'Öğretmen hesabıyla aynı cihazda: ' + adlar(cu), ogt: cu });
    var ky = bag.filter(function (b) { return b.ky && b.ogt; }).map(function (b) { return b.ogt; });
    if (ky.length) I.push({ p: 3, y: 'Bağı aynı cihazdan onaylandı: ' + adlar(ky), ogt: ky });
    bag.forEach(function (b) { if (b.ogt) kendi[b.ogt] = 1; });
    var n = _aspAdNorm(v.name), ep = _aspEpNorm(v.email), adB = '', epB = '';
    Object.keys(T).forEach(function (u) {
        var t = T[u], te = _aspEpNorm(t.email);
        if (n.length >= 5 && _aspAdNorm(t.name) === n && (!adB || kendi[u])) adB = u;
        if (ep.length >= 5 && te.length >= 5 && (ep === te || ep.indexOf(te) >= 0 || te.indexOf(ep) >= 0) && (!epB || kendi[u])) epB = u;
    });
    if (adB) I.push({ p: kendi[adB] ? 3 : 2, y: 'Adı bir öğretmenle aynı: ' + ad(adB) + (kendi[adB] ? ' (kendi öğretmeni)' : ''), ogt: [adB] });
    if (epB && epB !== adB) I.push({ p: kendi[epB] ? 3 : 2, y: 'E-postası bir öğretmeninkine benziyor: ' + ad(epB) + (kendi[epB] ? ' (kendi öğretmeni)' : ''), ogt: [epB] });
    else if (epB) I.push({ p: 1, y: 'E-postası da benziyor', ogt: [] });
    return I;
}
function adminSupheliYukle(zorla) {
    var kap = document.getElementById('admin-supheli');
    if (!kap) return;
    _aspStil();
    if (typeof firebase === 'undefined' || typeof isFirebaseReady === 'undefined' || !isFirebaseReady) {
        kap.innerHTML = '<p class="asp-bos">Bu bölüm çevrimdışıyken kullanılamaz.</p>';
        return;
    }
    kap.innerHTML = '<p class="asp-bos">Yükleniyor…</p>';
    var D = firebase.firestore();
    Promise.all([
        _abSnap('ogrenci', function () { return D.collection('kullanicilar').get(); }, !zorla),
        _abSnap('bag', function () { return D.collection('ogrenciBaglari').get(); }, !zorla).then(null, function () { return null; })
    ]).then(function (r) {
        var B = _aspBaglar(r[1]), L = [];
        var BD = _aspBagDetay(r[1]), T = _aspOgretmenler(r[0]);            /* HESAP KORUMA (04.12.2026) */
        r[0].forEach(function (d) {
            var v = d.data() || {};
            if ((v.role && v.role !== 'student') || _asp.ogt[d.id]) return;      /* öğretmen, yönetici, az önce çevrilen */
            var I = _aspIsaretler(v, B ? !!B[d.id] : null).concat(_aspKoruma(v, d.id, BD, T));
            var p = I.reduce(function (s, x) { return s + x.p; }, 0);
            if (p < 2) return;
            var kal = (v.kullanim || {}).alan || {}, adaylar = [];
            I.forEach(function (i) { (i.ogt || []).forEach(function (u) { if (u && adaylar.indexOf(u) < 0) adaylar.push(u); }); });
            L.push({ uid: d.id, ad: (v.name && v.name !== 'Belirtilmedi') ? v.name : (v.email || d.id), email: v.email || '',
                     kayit: _aogKayitMs(v), I: I, p: p, tahta: _tahtaSn(kal),
                     top: +(v.kullanim || {}).toplamSn || 0, engel: v.engel || null, adaylar: adaylar,
                     ogrenci: !!(_asp.ogr[d.id] || (v.inceleme && v.inceleme.karar === 'ogrenci' &&
                                 /* istek, «öğrenci» kararından sonra geldiyse yeniden açık listeye çıkar */
                                 !(v.ogretmenIstek && _khtMs(v.ogretmenIstek.t) > _khtMs(v.inceleme.t)))) });
        });
        L.sort(function (a, b) {
            return (b.p - a.p) || (b.tahta - a.tahta) || (b.top - a.top) || String(a.ad).localeCompare(String(b.ad), 'tr');
        });
        _asp.L = L;
        _aspCiz();
    }, function (e) {
        kap.innerHTML = '<p style="color:#EF5350;">Liste alınamadı: ' + _fbEsc((e && (e.code || e.message)) || e) + '</p>';
    });
}
function _aspKart(x) {
    var s = function (p) { return p >= 3 ? ' g3' : (p >= 2 ? ' g2' : ''); };
    return '<div class="asp-kart" data-asp-uid="' + _fbEsc(x.uid) + '">' +
        '<div class="asp-sol"><div class="asp-ad">' + _fbEsc(x.ad) + (window.KidefEngel ? KidefEngel.rozetHtml(x.uid, x.engel) : '') + '</div>' +
          '<div class="asp-alt">' + _fbEsc(x.email) + (x.kayit ? ' · kayıt ' + _aogGun(x.kayit) : '') + '</div>' +
          '<div class="asp-cipler">' + x.I.map(function (i) { return '<span class="asp-cip' + s(i.p) + '">' + (i.ik ? _aik(i.ik) : '') + _fbEsc(i.y) + '</span>'; }).join('') + '</div>' +
        '</div>' +
        '<div class="asp-tus"><button type="button" class="asp-ogt" data-asp="ogt">Öğretmen yap</button>' +
          (x.ogrenci ? '' : '<button type="button" class="asp-ogr" data-asp="ogr">Öğrenci</button>') +
          (window.KidefEngel ? KidefEngel.tusHtml(x.uid, x.engel, 'asp-eng', { ad: x.ad, email: x.email, rol: 'student', ogtler: x.adaylar }) : '') +
          '</div>' +                                                       /* HESAP ENGELİ (04.12.2026) */
      '</div>';
}
function _aspCiz() {
    var kap = document.getElementById('admin-supheli');
    if (!kap || !_asp.L) return;
    var acik = _asp.L.filter(function (x) { return !x.ogrenci; }), gizli = _asp.L.filter(function (x) { return x.ogrenci; });
    var rz = document.getElementById('admin-supheli-badge');
    if (rz) rz.innerHTML = acik.length ? '<span class="asp-rozet">' + acik.length + '</span>' : '';
    kap.innerHTML =
        '<div class="asp-ust"><span>' + (acik.length ? acik.length + ' hesap · en olası üstte' +
          (function () { var n = acik.filter(function (x) { return x.I.some(function (i) { return i.istek; }); }).length;
                         return n ? ' · ' + n + ' geçiş isteği' : ''; })() : 'Öğretmen gibi görünen öğrenci hesabı yok') + '</span>' +
          '<button type="button" class="btn" data-asp="yenile" style="font-size:.85rem;">' + _aik('yenile') + 'Yenile</button></div>' +
        acik.map(_aspKart).join('') +
        (gizli.length ? '<details class="asp-gizli"><summary>Öğrenci dediklerin (' + gizli.length + ')</summary>' +
                        gizli.map(_aspKart).join('') + '</details>' : '');
    kap.onclick = function (e) {
        var t = e.target && e.target.closest ? e.target.closest('[data-asp]') : null;
        if (!t || !kap.contains(t)) return;
        var is = t.getAttribute('data-asp'), kart = t.closest('[data-asp-uid]'), uid = kart && kart.getAttribute('data-asp-uid');
        if (is === 'yenile') adminSupheliYukle(true);
        else if (is === 'ogt' && uid) adminSupheliOgretmen(uid);
        else if (is === 'ogr' && uid) adminSupheliOgrenci(uid);
    };
}
function _aspBul(uid) { return (_asp.L || []).filter(function (x) { return x.uid === uid; })[0] || null; }
function adminSupheliOgretmen(uid) {
    var x = _aspBul(uid);
    if (!x) return;
    _abSor('«' + x.ad + '» öğretmen hesabına çevrilsin mi? Hesap öğretmen olur; deneme hakları ve destek düzeni ona da ' +
           'işler, hoş geldin mesajı gider.', function () {
        var E = window.KidefErisim, D = firebase.firestore();
        var is = (E && E.onayla) ? E.onayla(uid, { ad: x.ad, email: x.email })
                                 : D.collection('kullanicilar').doc(uid).update({ role: 'teacher', ogretmenOnay: 'onayli' });
        is.then(function () {
            D.collection('kullanicilar').doc(uid).update({ ogrencidenCevrildi: firebase.firestore.FieldValue.serverTimestamp() })
                .catch(function () { });
            _asp.ogt[uid] = 1;
            _asp.L = _asp.L.filter(function (y) { return y.uid !== uid; });
            delete _abOnbellek.ogrenci; delete _abOnbellek.ogretmen;
            if (typeof _ogsTazele === 'function') _ogsTazele(true);           /* öğretmen sayacı */
            _aspCiz();
            _abUyar('«' + x.ad + '» artık öğretmen hesabı.');
        }, function (e) {
            _abUyar('Çevrilemedi: ' + ((e && (e.code || e.message)) || e));
        });
    });
}
function adminSupheliOgrenci(uid) {
    var x = _aspBul(uid);
    if (!x) return;
    firebase.firestore().collection('kullanicilar').doc(uid)
        .update({ inceleme: { karar: 'ogrenci', t: firebase.firestore.FieldValue.serverTimestamp() } })
        .then(function () { _asp.ogr[uid] = 1; x.ogrenci = true; _aspCiz(); },
              function (e) { _abUyar('Kaydedilemedi: ' + ((e && (e.code || e.message)) || e)); });
}
window.adminSupheliYukle = adminSupheliYukle;

/* ==== KİTAP HATA BİLDİRİMLERİ — BAŞLANGIÇ (20.11.2026) ==== */
/* ==========================================
   KİTAP HATA BİLDİRİMLERİ                                   20.11.2026
   Yönetici: "flipbooklarda bi hata olan sayfada öğretmen geri bildirim
   gönderebilmeli, bunlara yönetici ulaşıp bakabilmeli."
   Öğretmen flipbook'ta «Hata bildir»e basınca kayıt «mesajlar» koleksiyonuna
   gider (tur:'kitapHata', durum:'yeni'; kitap/sayfa/ünite/tür/açıklama/adres).
   Burada: kitaba, duruma ve metne göre süzülür, «Sayfayı aç» kitabı o sayfada
   açar, durum Yeni → İnceleniyor → Çözüldü ilerletilir, öğretmene cevap
   yazılır (cevap öğretmenin Mesajlar kutusuna düşer; ✉ noktası yanar).
   OKUMA AZALT: bölüm açılınca bir kez okunur (en çok 500 kayıt, tek eşitlik
   süzgeci — dizin gerekmez, sıralama istemcide), 10 dk önbellek; «Yenile» tazeler.
   Yenileme sorgusu yok; durum/cevap değişikliği yalnız o belgeye yazar.
   Okunmamış bildirimler açılışta «okundu» işaretlenir (✉ noktası söner) —
   eski «Gelen Öneriler / Mesajlar» listesiyle aynı davranış; iş akışı
   «durum» alanında ayrı tutulur, yani okunmuş sayılması «Yeni»yi silmez.
   ========================================== */
var _kht = { yuk: false, yukleniyor: false, liste: [], zaman: 0, sinir: false,
             suz: { durum: 'yeni', kitap: '', ara: '', sira: 'yeni' }, ac: {}, zk: 0 };
var _KHT_DURUM = { yeni: 'Yeni', inceleniyor: 'İnceleniyor', cozuldu: 'Çözüldü' };
var _KHT_TUR = { yazim: 'Yazım / hareke', anlam: 'Çeviri / anlam', cevap: 'Cevap anahtarı',
                 medya: 'Ses / video / etkinlik', gorunum: 'Sayfa görünümü', diger: 'Diğer' };
var _KHT_SINIR = 500, _KHT_SURE = 600000;

function _khtEsc(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function _khtMs(t) {
    try {
        if (!t) return 0;
        if (typeof t.toMillis === 'function') return t.toMillis() || 0;
        if (typeof t.toDate === 'function') return t.toDate().getTime() || 0;
        if (typeof t.seconds === 'number') return t.seconds * 1000;
        if (typeof t === 'number') return t;
    } catch (e) { }
    return 0;
}
function _khtSira(m) { return _khtMs(m.createdAt) || Date.now(); }   /* sunucu saati henüz gelmemiş kayıt = en yeni */
function _khtTarih(ms) {
    if (!ms) return 'şimdi';
    try { return new Date(ms).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
}
function _khtUyar(m) {
    if (typeof showCustomAlert === 'function') showCustomAlert(m);
    else if (window.console) console.warn(m);
}
function _khtHata(e) { return (e && (e.code || e.message)) || e || 'bilinmeyen hata'; }
function _khtBul(id) {
    for (var i = 0; i < _kht.liste.length; i++) if (_kht.liste[i]._id === id) return _kht.liste[i];
    return null;
}
function _khtKartBul(id) {
    var l = document.querySelectorAll('#admin-kitaphata .kht-kart');
    for (var i = 0; i < l.length; i++) if (l[i].getAttribute('data-id') === id) return l[i];
    return null;
}
function _khtAciklama(m) {
    if (m.aciklama != null && m.aciklama !== '') return String(m.aciklama);
    var p = String(m.text || '').split('\n\n');
    return p.length > 1 ? p.slice(1).join('\n\n') : String(m.text || '');
}

function _khtStil() {
    if (document.getElementById('kht-stil')) return;
    var st = document.createElement('style');
    st.id = 'kht-stil';
    st.textContent = [
        '#admin-kitaphata .kht-bar{display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px; margin-bottom:10px;}',
        '#admin-kitaphata .kht-chip{display:inline-flex; align-items:center; gap:6px; min-height:38px; padding:0 14px; border:1.5px solid #E1E8F0; border-radius:99px; background:#fff; color:#34495e; font:inherit; font-size:.9rem; font-weight:700; cursor:pointer;}',
        '#admin-kitaphata .kht-chip i{font-style:normal; min-width:20px; padding:1px 6px; border-radius:10px; background:#EEF2F7; color:#5B6471; font-size:.78rem; text-align:center;}',
        '#admin-kitaphata .kht-chip.on{border-color:#16A085; background:rgba(22,160,133,.12); color:#0E7C66;}',
        '#admin-kitaphata .kht-chip.on i{background:#16A085; color:#fff;}',
        '#admin-kitaphata .kht-sec, #admin-kitaphata .kht-ara{min-height:38px; padding:0 12px; border:1.5px solid #E1E8F0; border-radius:10px; background:#fff; color:#2c3e50; font:inherit; font-size:.9rem; max-width:100%;}',
        '#admin-kitaphata .kht-ara{flex:1 1 180px; min-width:150px;}',
        '#admin-kitaphata .kht-not{margin:2px 0 10px; font-size:.8rem; color:#8A93A0;}',
        '#admin-kitaphata .kht-grup{margin:16px 0 8px; font-size:.95rem; font-weight:800; color:#1f5f99;}',
        '#admin-kitaphata .kht-grup span{font-weight:700; color:#8A93A0; font-size:.8rem;}',
        '#admin-kitaphata .kht-kart{position:relative; margin-bottom:12px; padding:12px 14px 12px 18px; border:1px solid #E9EEF5; border-radius:12px; background:#fff; overflow:hidden;}',
        '#admin-kitaphata .kht-kart::before{content:""; position:absolute; left:0; top:0; bottom:0; width:5px; background:#E11D48;}',
        '#admin-kitaphata .kht-kart.kht-d-inceleniyor::before{background:#D97706;}',
        '#admin-kitaphata .kht-kart.kht-d-cozuldu::before{background:#16A085;}',
        '#admin-kitaphata .kht-kart.kht-d-cozuldu{background:#FAFCFB;}',
        '#admin-kitaphata .kht-ust{display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 10px; margin-bottom:4px;}',
        '#admin-kitaphata .kht-kitap{font-size:1rem; color:#1f2d3d;}',
        '#admin-kitaphata .kht-sayfa{padding:1px 10px; border-radius:99px; background:rgba(22,160,133,.12); color:#0E7C66; font-weight:800; font-size:.85rem;}',
        '#admin-kitaphata .kht-tarih{margin-left:auto; font-size:.8rem; color:#8A93A0;}',
        '#admin-kitaphata .kht-alt{font-size:.84rem; color:#6C7794; margin-bottom:6px;}',
        '#admin-kitaphata .kht-metin{white-space:pre-wrap; overflow-wrap:anywhere; padding:9px 11px; border-radius:9px; background:#F7F9FC; color:#2c3e50; font-size:.92rem; line-height:1.5;}',
        '#admin-kitaphata .kht-kim{margin-top:7px; font-size:.82rem; color:#6C7794; overflow-wrap:anywhere;}',
        '#admin-kitaphata .kht-kim em{font-style:normal; margin-left:6px; padding:1px 8px; border-radius:99px; background:#E8F6F1; color:#0E7C66; font-weight:700; font-size:.76rem;}',
        '#admin-kitaphata .kht-islem{display:flex; flex-wrap:wrap; align-items:center; gap:8px 10px; margin-top:10px;}',
        '#admin-kitaphata .kht-link{display:inline-flex; align-items:center; min-height:38px; padding:0 14px; border-radius:10px; background:#1f5f99; color:#fff; font-weight:700; font-size:.88rem; text-decoration:none;}',
        '#admin-kitaphata .kht-link:hover{filter:brightness(1.08);}',
        '#admin-kitaphata .kht-segs{display:inline-flex; border:1.5px solid #E1E8F0; border-radius:10px; overflow:hidden;}',
        '#admin-kitaphata .kht-seg{min-height:36px; padding:0 12px; border:0; border-right:1px solid #E1E8F0; background:#fff; color:#5B6471; font:inherit; font-size:.84rem; font-weight:700; cursor:pointer;}',
        '#admin-kitaphata .kht-seg:last-child{border-right:0;}',
        '#admin-kitaphata .kht-seg.on.kht-yeni{background:#E11D48; color:#fff;}',
        '#admin-kitaphata .kht-seg.on.kht-inceleniyor{background:#D97706; color:#fff;}',
        '#admin-kitaphata .kht-seg.on.kht-cozuldu{background:#16A085; color:#fff;}',
        '#admin-kitaphata .kht-btn{min-height:38px; padding:0 14px; border:1.5px solid #E1E8F0; border-radius:10px; background:#fff; color:#2c3e50; font:inherit; font-size:.88rem; font-weight:700; cursor:pointer;}',
        '#admin-kitaphata .kht-btn:hover{border-color:#16A085;}',
        '#admin-kitaphata .kht-btn:disabled{opacity:.6; cursor:default;}',
        '#admin-kitaphata .kht-yanit{margin-top:10px;}',
        '#admin-kitaphata .kht-yanit[hidden]{display:none;}',
        '#admin-kitaphata .kht-ta{display:block; width:100%; min-height:74px; margin-bottom:8px; padding:9px 11px; border:1.5px solid #E1E8F0; border-radius:10px; font:inherit; font-size:.92rem; resize:vertical; box-sizing:border-box;}',
        '#admin-kitaphata .kht-bos{padding:22px 10px; text-align:center; color:#8A93A0;}',
        '#admin-kitaphata .kht-hata{color:#EF5350;}',
        '.kht-sayi{display:inline-block; margin-left:6px; min-width:20px; padding:1px 7px; border-radius:11px; background:#E11D48; color:#fff; font-size:.78rem; font-weight:800; text-align:center; vertical-align:middle;}',
        '@media (max-width:560px){#admin-kitaphata .kht-tarih{margin-left:0; flex-basis:100%;} #admin-kitaphata .kht-segs{width:100%;} #admin-kitaphata .kht-seg{flex:1;}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
}

/* ---------- yükleme ---------- */
function kitapHataYukle(zorla) {
    var kap = document.getElementById('admin-kitaphata');
    if (!kap) return;
    if (!_aonYoneticiMi()) { kap.innerHTML = '<p class="kht-bos">Bu bölüm yalnız yönetici içindir.</p>'; return; }
    _khtStil();
    if (!kap.getAttribute('data-kht-bagli')) {                 /* tek sefer: olay yönlendirme */
        kap.setAttribute('data-kht-bagli', '1');
        kap.addEventListener('click', _khtTik);
        kap.addEventListener('change', _khtDegis);
        kap.addEventListener('input', _khtGirdi);
    }
    if (_kht.yuk && !zorla && (Date.now() - _kht.zaman) < _KHT_SURE) { _khtCiz(); return; }
    if (_kht.yukleniyor) return;
    _kht.yukleniyor = true;
    kap.innerHTML = '<p class="kht-bos">Yükleniyor…</p>';
    try {
        firebase.firestore().collection('mesajlar').where('tur', '==', 'kitapHata').limit(_KHT_SINIR).get()
            .then(function (snap) {
                var L = [], okunacak = [];
                snap.forEach(function (d) {
                    var m = d.data() || {};
                    if (m.tur !== 'kitapHata') return;                 /* süzgeç sunucuda; istemcide de güvence */
                    m._id = d.id;
                    L.push(m);
                    if (m.from === 'user' && m.readByAdmin === false) okunacak.push(d.ref);
                });
                L.sort(function (a, b) { return _khtSira(b) - _khtSira(a); });
                _kht.liste = L; _kht.yuk = true; _kht.zaman = Date.now(); _kht.yukleniyor = false;
                _kht.sinir = L.length >= _KHT_SINIR;
                _khtCiz();
                _khtOkundu(okunacak);
            })
            .catch(function (e) {
                _kht.yukleniyor = false;
                var k2 = document.getElementById('admin-kitaphata');
                if (k2) k2.innerHTML = '<p class="kht-hata">Yüklenemedi: ' + _khtEsc(_khtHata(e)) + '</p>' +
                    '<button type="button" class="kht-btn" data-kht="yenile">Tekrar dene</button>';
            });
    } catch (e) {
        _kht.yukleniyor = false;
        kap.innerHTML = '<p class="kht-hata">Firebase hazır değil.</p>';
    }
}
function _khtOkundu(refs) {                                    /* ✉ noktası sönsün (eski liste gibi) */
    if (!refs || !refs.length) return;
    try {
        var D = firebase.firestore();
        for (var i = 0; i < refs.length; i += 400) {
            var b = D.batch();
            refs.slice(i, i + 400).forEach(function (r) { b.update(r, { readByAdmin: true }); });
            b.commit().catch(function () { });
        }
        if (typeof checkUnreadMessages === 'function') setTimeout(checkUnreadMessages, 900);
    } catch (e) { }
}

/* ---------- çizim ---------- */
function _khtSayilar() {
    var s = { yeni: 0, inceleniyor: 0, cozuldu: 0 };
    _kht.liste.forEach(function (m) { var d = _KHT_DURUM[m.durum] ? m.durum : 'yeni'; s[d]++; });
    s.hepsi = _kht.liste.length;
    return s;
}
function _khtRozet(s) {
    var r = document.getElementById('admin-kitaphata-badge');
    if (r) r.innerHTML = s.yeni ? '<span class="kht-sayi">' + s.yeni + '</span>' : '';
}
function _khtUstHtml() {
    var S = _kht.suz, say = _khtSayilar(), h = '';
    var kitaplar = {};
    _kht.liste.forEach(function (m) { if (m.kitap) kitaplar[m.kitap] = m.kitapAd || m.kitap; });
    h += '<div class="kht-bar" role="group" aria-label="Duruma göre">';
    [['yeni', 'Yeni'], ['inceleniyor', 'İnceleniyor'], ['cozuldu', 'Çözüldü'], ['hepsi', 'Hepsi']].forEach(function (x) {
        h += '<button type="button" class="kht-chip' + (S.durum === x[0] ? ' on' : '') + '" data-kht="suz" data-d="' + x[0] + '" aria-pressed="' + (S.durum === x[0]) + '">' +
             x[1] + ' <i>' + say[x[0]] + '</i></button>';
    });
    h += '</div><div class="kht-bar">';
    h += '<select class="kht-sec" id="kht-kitap" aria-label="Kitap"><option value="">Tüm kitaplar</option>';
    Object.keys(kitaplar).sort(function (a, b) { return String(kitaplar[a]).localeCompare(String(kitaplar[b]), 'tr'); }).forEach(function (k) {
        h += '<option value="' + _khtEsc(k) + '"' + (S.kitap === k ? ' selected' : '') + '>' + _khtEsc(kitaplar[k]) + '</option>';
    });
    h += '</select>';
    h += '<select class="kht-sec" id="kht-sira" aria-label="Sıralama"><option value="yeni"' + (S.sira === 'yeni' ? ' selected' : '') + '>En yeni önce</option>' +
         '<option value="kitap"' + (S.sira === 'kitap' ? ' selected' : '') + '>Kitap ve sayfaya göre</option></select>';
    h += '<input type="search" class="kht-ara" id="kht-ara" placeholder="Ara: sayfa, öğretmen, açıklama…" value="' + _khtEsc(S.ara) + '" aria-label="Ara" autocomplete="off">';
    h += '<button type="button" class="btn" data-kht="yenile" style="font-size:0.9rem;">Yenile</button>';
    h += '</div>';
    return h;
}
function _khtKartHtml(m) {
    var d = _KHT_DURUM[m.durum] ? m.durum : 'yeni';
    var adres = (typeof m.adres === 'string' && /^\/kitap\/[\w.~%\/-]+(\?s=\d{1,4})?$/.test(m.adres)) ? (location.origin + m.adres) : '';
    var seg = '';
    ['yeni', 'inceleniyor', 'cozuldu'].forEach(function (k) {
        seg += '<button type="button" class="kht-seg kht-' + k + (k === d ? ' on' : '') + '" data-kht="durum" data-d="' + k + '" aria-pressed="' + (k === d) + '">' + _KHT_DURUM[k] + '</button>';
    });
    var ust = [m.unite, m.ders].filter(Boolean).join(' · ');
    var h = '<article class="kht-kart kht-d-' + d + '" data-id="' + _khtEsc(m._id) + '">';
    /* DİKKAT: <header> DEĞİL — sitenin genel «header» kuralı (turuncu şerit, sticky) kartın üst satırına bulaşır */
    h += '<div class="kht-ust"><b class="kht-kitap">' + _khtEsc(m.kitapAd || m.kitap || 'Kitap') + '</b>' +
         '<span class="kht-sayfa">Sayfa ' + _khtEsc(m.sayfa || '—') + '</span>' +
         '<span class="kht-tarih">' + _khtEsc(_khtTarih(_khtMs(m.createdAt))) + '</span></div>';
    h += '<div class="kht-alt">' + (ust ? 'Ünite: ' + _khtEsc(ust) + ' · ' : '') + 'Tür: ' + _khtEsc(_KHT_TUR[m.hataTuru] || 'Diğer') + '</div>';
    h += '<div class="kht-metin">' + _khtEsc(_khtAciklama(m)) + '</div>';
    h += '<div class="kht-kim">Gönderen: <b>' + _khtEsc(m.ad || 'Öğretmen') + '</b>' + (m.email ? ' · ' + _khtEsc(m.email) : '') +
         (m.yanitlandi ? '<em>Yanıtlandı</em>' : '') + '</div>';
    h += '<div class="kht-islem">' + (adres ? '<a class="kht-link" href="' + _khtEsc(adres) + '" target="_blank" rel="noopener">Sayfayı aç</a>' : '') +
         '<span class="kht-segs" role="group" aria-label="Durum">' + seg + '</span>' +
         (m.uid ? '<button type="button" class="kht-btn" data-kht="yanit">Yanıtla</button>' : '') + '</div>';
    h += '<div class="kht-yanit"' + (_kht.ac[m._id] ? '' : ' hidden') + '><textarea class="kht-ta" rows="3" maxlength="1000" placeholder="Öğretmene cevabın (Mesajlar kutusuna düşer)…"></textarea>' +
         '<button type="button" class="kht-btn" data-kht="gonder">Cevabı gönder</button></div>';
    return h + '</article>';
}
function _khtSuzulmus() {
    var S = _kht.suz, ara = String(S.ara || '').toLowerCase().trim();
    var L = _kht.liste.filter(function (m) {
        var d = _KHT_DURUM[m.durum] ? m.durum : 'yeni';
        if (S.durum !== 'hepsi' && d !== S.durum) return false;
        if (S.kitap && m.kitap !== S.kitap) return false;
        if (ara) {
            var s = [m.kitapAd, m.kitap, m.sayfa, m.unite, m.ders, m.ad, m.email, _khtAciklama(m), _KHT_TUR[m.hataTuru]].join(' ').toLowerCase();
            if (s.indexOf(ara) < 0) return false;
        }
        return true;
    });
    if (S.sira === 'kitap') {
        L.sort(function (a, b) {
            var k = String(a.kitapAd || a.kitap || '').localeCompare(String(b.kitapAd || b.kitap || ''), 'tr');
            if (k) return k;
            var p = (a.sayfaNo || 0) - (b.sayfaNo || 0);
            if (p) return p;
            return _khtSira(b) - _khtSira(a);
        });
    }
    return L;
}
function _khtListeCiz() {
    var kap = document.getElementById('kht-liste');
    if (!kap) return;
    var L = _khtSuzulmus(), h = '', son = null;
    if (!L.length) {
        kap.innerHTML = '<p class="kht-bos">' + (_kht.liste.length ? 'Bu süzgece uyan bildirim yok.' : 'Henüz kitap hata bildirimi yok.') + '</p>';
        return;
    }
    L.forEach(function (m) {
        if (_kht.suz.sira === 'kitap') {
            var k = m.kitapAd || m.kitap || 'Kitap';
            if (k !== son) {
                son = k;
                var n = L.filter(function (x) { return (x.kitapAd || x.kitap || 'Kitap') === k; }).length;
                h += '<h4 class="kht-grup">' + _khtEsc(k) + ' <span>' + n + ' bildirim</span></h4>';
            }
        }
        h += _khtKartHtml(m);
    });
    kap.innerHTML = h;
}
function _khtCiz() {
    var kap = document.getElementById('admin-kitaphata');
    if (!kap) return;
    _khtRozet(_khtSayilar());
    kap.innerHTML = '<div id="kht-ust">' + _khtUstHtml() + '</div>' +
        '<div class="kht-not">Son okuma: ' + _khtEsc(_khtTarih(_kht.zaman)) + (_kht.sinir ? ' · en çok ' + _KHT_SINIR + ' kayıt okunur' : '') +
        ' · Bölüm her açılışta yeniden okumaz (10 dk), «Yenile» tazeler.</div>' +
        '<div id="kht-liste"></div>';
    _khtListeCiz();
}
function _khtUstYenile() {                                     /* sayılar değişti: yalnız üst çubuk */
    var u = document.getElementById('kht-ust');
    if (u) u.innerHTML = _khtUstHtml();
    _khtRozet(_khtSayilar());
}
function _khtKartYenile(id) {
    var el = _khtKartBul(id), m = _khtBul(id);
    if (!el || !m) return;
    var t = document.createElement('div');
    t.innerHTML = _khtKartHtml(m);
    if (t.firstChild) el.parentNode.replaceChild(t.firstChild, el);
}

/* ---------- olaylar (yönlendirme) ---------- */
function _khtTik(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-kht]') : null;
    if (!t) return;
    var ey = t.getAttribute('data-kht'), kart = t.closest ? t.closest('.kht-kart') : null;
    var id = kart ? kart.getAttribute('data-id') : '';
    if (ey === 'suz') { _kht.suz.durum = t.getAttribute('data-d'); _khtUstYenile(); _khtListeCiz(); }
    else if (ey === 'durum') kitapHataDurum(id, t.getAttribute('data-d'));
    else if (ey === 'yanit') {
        _kht.ac[id] = !_kht.ac[id];
        var y = kart.querySelector('.kht-yanit');
        if (y) { y.hidden = !_kht.ac[id]; if (_kht.ac[id]) { var ta = y.querySelector('.kht-ta'); if (ta) ta.focus(); } }
    }
    else if (ey === 'gonder') kitapHataYanit(id);
    else if (ey === 'yenile') kitapHataYukle(true);
}
function _khtDegis(e) {
    var t = e.target;
    if (!t) return;
    if (t.id === 'kht-kitap') { _kht.suz.kitap = t.value; _khtListeCiz(); }
    else if (t.id === 'kht-sira') { _kht.suz.sira = t.value; _khtListeCiz(); }
}
function _khtGirdi(e) {
    var t = e.target;
    if (!t || t.id !== 'kht-ara') return;
    _kht.suz.ara = t.value;
    clearTimeout(_kht.zk);
    _kht.zk = setTimeout(_khtListeCiz, 180);
}

/* ---------- durum ve cevap ---------- */
function kitapHataDurum(id, yeni) {
    if (!_aonYoneticiMi()) return;
    var m = _khtBul(id);
    if (!m || !_KHT_DURUM[yeni]) return;
    var eski = _KHT_DURUM[m.durum] ? m.durum : 'yeni';
    if (eski === yeni) return;
    m.durum = yeni;                                            /* iyimser: kart yerinde değişir, süzgeçten sonraki çizimde çıkar */
    _khtKartYenile(id); _khtUstYenile();
    firebase.firestore().collection('mesajlar').doc(id)
        .update({ durum: yeni, durumT: firebase.firestore.FieldValue.serverTimestamp() })
        .catch(function (e) {
            m.durum = eski;
            _khtKartYenile(id); _khtUstYenile();
            _khtUyar('Durum kaydedilemedi: ' + _khtHata(e));
        });
}
function kitapHataYanit(id) {
    if (!_aonYoneticiMi()) return;
    var m = _khtBul(id), kart = _khtKartBul(id);
    if (!m || !kart) return;
    var ta = kart.querySelector('.kht-ta'), dg = kart.querySelector('[data-kht="gonder"]');
    var t = String((ta && ta.value) || '').trim();
    if (t.length < 2) { if (ta) ta.focus(); return; }
    if (!m.uid) { _khtUyar('Bu bildirimde öğretmen kimliği yok; cevap gönderilemez.'); return; }
    if (dg) { dg.disabled = true; dg.textContent = 'Gönderiliyor…'; }
    var D = firebase.firestore(), ts = firebase.firestore.FieldValue.serverTimestamp();
    var baslik = 'Hata bildirimin hakkında (' + (m.kitapAd || m.kitap || 'kitap') + ', sayfa ' + (m.sayfa || '—') + '):\n';
    D.collection('mesajlar').add({
        uid: m.uid, email: m.email || '', ad: m.ad || 'Öğretmen',
        from: 'admin', kategori: 'Cevap', text: baslik + t,
        createdAt: ts, readByAdmin: true, readByUser: false
    }).then(function () {
        m.yanitlandi = true; _kht.ac[id] = false;
        D.collection('mesajlar').doc(id).update({ yanitlandi: true, yanitT: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () { });
        _khtKartYenile(id);
    }).catch(function (e) {
        if (dg) { dg.disabled = false; dg.textContent = 'Cevabı gönder'; }
        _khtUyar('Cevap gönderilemedi: ' + _khtHata(e));
    });
}
window.kitapHataYukle = kitapHataYukle;
window.kitapHataDurum = kitapHataDurum;
window.kitapHataYanit = kitapHataYanit;
/* ==== KİTAP HATA BİLDİRİMLERİ — SON ==== */
