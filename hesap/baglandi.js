/* =====================================================================
   KİDEF · ÖĞRETMENE BAĞLANDIN ANİMASYONU               (hesap/baglandi.js)
   ---------------------------------------------------------------------
   Geylani (27.12.2026): "öğretmene bağlayınca güzel bi animasyon çıksın
   merkezde".
   Öğretmen öğrencinin isteğini onaylayınca ekranın ortasında: öğrenci ve
   öğretmen iki yandan gelir, aralarındaki zincir halkaları kenetlenir,
   ışık halkası ve renkli parçalar saçılır; altında öğretmenin adı ve sınıf.
   ~5 sn sonra kendiliğinden kapanır; dokununca ya da Esc ile hemen kapanır.
   Ne zaman çıkacağına hesap/ogrencihesap.js karar verir (OH.baglariDinle).
     KidefBaglandi.goster({ ogretmen, sinif })
   Yazılar yansızdır: hangi aracın açıldığı söylenmez, çünkü bağlı öğrencinin
   sınırı ayrıca hesaplanır (hesap/koruma.js).
   Kasmasın diye yalnız transform ve opacity oynar.
   ===================================================================== */
(function () {
    'use strict';
    if (window.KidefBaglandi) return;

    var SURE = 5200, RENK = ['#F39C12', '#EF5350', '#16A085', '#3498DB', '#FFC107', '#8E5BD0'];
    var acik = null, sira = [];

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function stil() {
        if (document.getElementById('kbStil')) return;
        var s = document.createElement('style');
        s.id = 'kbStil';
        s.textContent = [
            '.kb-perde{position:fixed;inset:0;z-index:2147482500;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;',
            ' background:rgba(15,42,67,.5);cursor:pointer;animation:kbGel .25s ease-out both;transition:opacity .3s ease}',
            '.kb-perde.kb-git{opacity:0}',
            ".kb-kart{position:relative;width:min(420px,100%);max-height:100%;box-sizing:border-box;padding:26px 22px 24px;border-radius:28px;background:#FFFDF8;text-align:center;color:#2C3E50;",
            " font-family:'Arakom','Marhey',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;box-shadow:0 30px 80px rgba(15,23,42,.35);",
            ' animation:kbKart .5s cubic-bezier(.2,1.3,.4,1) both}',
            '.kb-sahne{position:relative;width:280px;height:132px;margin:0 auto 14px}',
            '.kb-sahne>*{position:absolute}',
            '.kb-kisi{top:22px;width:88px;height:88px}',
            '.kb-kisi svg,.kb-halka svg{display:block;width:100%;height:100%}',
            '.kb-ogr{left:14px;animation:kbSol .8s .25s cubic-bezier(.2,.9,.3,1.15) both}',
            '.kb-ogt{right:14px;animation:kbSag .8s .25s cubic-bezier(.2,.9,.3,1.15) both}',
            '.kb-halka{top:44px;width:44px;height:44px}',
            '.kb-h1{left:106px;animation:kbH1 .55s .95s cubic-bezier(.3,1.5,.5,1) both}',
            '.kb-h2{left:130px;animation:kbH2 .55s .95s cubic-bezier(.3,1.5,.5,1) both}',
            '.kb-isik{left:80px;top:6px;width:120px;height:120px;border-radius:50%;box-sizing:border-box;border:5px solid #FFC107;opacity:0;animation:kbIsik .9s 1.35s ease-out both}',
            '.kb-isik.iki{border-color:#16A085;animation-delay:1.55s}',
            '.kb-parca{left:136px;top:62px;width:9px;height:9px;opacity:0;animation:kbParca 1.3s 1.38s cubic-bezier(.15,.7,.4,1) both}',
            '.kb-kart h3{margin:0 0 6px;font-size:1.5rem;line-height:1.25;color:#D84315;animation:kbYazi .45s 1.5s ease-out both}',
            '.kb-kart p{margin:0;font-size:1.08rem;line-height:1.5;overflow-wrap:anywhere;animation:kbYazi .45s 1.65s ease-out both}',
            '.kb-kart .kb-sinif{display:inline-block;margin-top:10px;padding:5px 16px;border-radius:14px;background:#E3F5F0;color:#0E7C66;font-weight:700;animation:kbYazi .45s 1.8s ease-out both}',
            '@keyframes kbGel{from{opacity:0}}',
            '@keyframes kbKart{from{opacity:0;transform:scale(.82)}}',
            '@keyframes kbSol{from{opacity:0;transform:translateX(-90px) rotate(-14deg)}}',
            '@keyframes kbSag{from{opacity:0;transform:translateX(90px) rotate(14deg)}}',
            '@keyframes kbH1{from{opacity:0;transform:translateX(-26px) scale(.5)}}',
            '@keyframes kbH2{from{opacity:0;transform:translateX(26px) scale(.5)}}',
            '@keyframes kbIsik{0%{opacity:.9;transform:scale(.25)}100%{opacity:0;transform:scale(1.7)}}',
            '@keyframes kbParca{0%{opacity:1;transform:none}70%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--d))}}',
            '@keyframes kbYazi{from{opacity:0;transform:translateY(12px)}}',
            '@media (max-height:360px){.kb-kart{padding:12px 18px}.kb-sahne{margin-bottom:2px}}',
            '@media (prefers-reduced-motion:reduce){.kb-perde,.kb-perde *{animation:none!important}}'
        ].join('');
        (document.head || document.documentElement).appendChild(s);
    }
    var OGR = '<svg viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="42" fill="#FFF1D6" stroke="#F39C12" stroke-width="4"/>' +
        '<path d="M18 76c2-15 12-23 26-23s24 8 26 23a42 42 0 0 1-52 0z" fill="#F39C12"/><circle cx="44" cy="36" r="15" fill="#FFD9B0"/>' +
        '<path d="M28 34c0-11 7-17 16-17s16 6 16 17c-5-1-9-4-11-8-4 5-12 8-21 8z" fill="#5D4037"/>' +
        '<path d="M31 56v17M57 56v17" stroke="#D84315" stroke-width="5" stroke-linecap="round"/></svg>';
    var OGT = '<svg viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="42" fill="#DDF4EE" stroke="#16A085" stroke-width="4"/>' +
        '<path d="M18 76c2-15 12-23 26-23s24 8 26 23a42 42 0 0 1-52 0z" fill="#16A085"/><circle cx="44" cy="37" r="14" fill="#FFD9B0"/>' +
        '<path d="M44 12 18 23l26 11 26-11z" fill="#21405F"/><path d="M31 28v6c7 4 19 4 26 0v-6l-13 6z" fill="#2F5A82"/>' +
        '<path d="M66 25v12" stroke="#FFC107" stroke-width="3" stroke-linecap="round"/><circle cx="66" cy="39" r="3.4" fill="#FFC107"/>' +
        '<path d="M29 63c6-2 11-1 15 2 4-3 9-4 15-2v13c-6-2-11-1-15 2-4-3-9-4-15-2z" fill="#fff"/><path d="M44 65v13" stroke="#16A085" stroke-width="2"/></svg>';
    function halka(r) {
        return '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="5" y="12" width="34" height="20" rx="10" fill="none" stroke="' + r + '" stroke-width="7"/></svg>';
    }
    function parcalar() {
        var h = '';
        for (var i = 0; i < 22; i++) {
            var a = i / 22 * Math.PI * 2, u = 95 + (i % 4) * 26;
            h += '<i class="kb-parca" style="background:' + RENK[i % RENK.length] + ';border-radius:' + (i % 3 ? '2px' : '50%') +
                 ';--x:' + Math.round(Math.cos(a) * u) + 'px;--y:' + Math.round(Math.sin(a) * u * .8) + 'px;--d:' + (i % 2 ? 300 : -260) + 'deg"></i>';
        }
        return h;
    }
    function kapat() {
        var p = acik;
        if (!p) return;
        clearTimeout(p._z);
        document.removeEventListener('keydown', tus, true);
        p.classList.add('kb-git');
        setTimeout(function () { p.remove(); acik = null; sonraki(); }, 320);
    }
    function tus(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(); } }

    /* açılış ekranı kalkmadan ya da sayfa arkadayken oynarsa kimse görmez: beklenir */
    function hazir() {
        var a = document.getElementById('acilis');
        return document.visibilityState !== 'hidden' && !(a && !a.classList.contains('ac-bitti'));
    }
    var _bekle = 0;
    function sonraki() {
        if (acik || !sira.length || _bekle) return;
        if (!hazir()) { _bekle = setTimeout(function () { _bekle = 0; sonraki(); }, 400); return; }
        var o = sira.shift(), p = document.createElement('div');
        stil();
        p.className = 'kb-perde';
        p.setAttribute('role', 'status');
        p.innerHTML = '<div class="kb-kart"><div class="kb-sahne">' +
            '<span class="kb-isik"></span><span class="kb-isik iki"></span>' +
            '<span class="kb-kisi kb-ogr">' + OGR + '</span><span class="kb-kisi kb-ogt">' + OGT + '</span>' +
            '<span class="kb-halka kb-h1">' + halka('#F39C12') + '</span><span class="kb-halka kb-h2">' + halka('#16A085') + '</span>' +
            parcalar() + '</div><h3>Öğretmenine bağlandın!</h3>' +
            (o.ogretmen ? '<p>Öğretmenin: <b>' + esc(o.ogretmen) + '</b></p>' : '') +
            (o.sinif ? '<span class="kb-sinif">' + esc(o.sinif) + '</span>' : '') + '</div>';
        acik = p;
        document.body.appendChild(p);
        p.addEventListener('click', kapat);
        document.addEventListener('keydown', tus, true);
        p._z = setTimeout(kapat, SURE);
    }
    window.KidefBaglandi = { goster: function (o) { sira.push(o || {}); sonraki(); }, kapat: kapat };
})();
