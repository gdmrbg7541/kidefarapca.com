/* ==========================================================================
   ÖĞRETMEN HESABINA GEÇİŞ İSTEĞİ — hesap/ogretmengecis.js          (11.12.2026)
   --------------------------------------------------------------------------
   Yorum: "Öğretmen olarak kayıt yaptığımız halde bilgilerde öğrenci görülüyor
   ve başka sınıfın kitabını açamıyoruz". Bu hesaplar ÖĞRENCİ rolüyle açılmış
   (kayıtta Öğrenci seçili kalmış ya da eski/başka bir formdan kaydolunmuş);
   öğrenci hesabı yalnız kendi sınıfının kitabını açar, profilde «Öğrenci»
   yazar. Rolü kullanıcı kendisi değiştiremez (Firestore kuralı: kendi
   belgesinde role ve ogretmenOnay alanlarına dokunamaz) — bu doğru, yoksa
   herkes kendini öğretmen yapardı.

   Bu dosya öğretmene kısa bir yol açar:
     · Profilde «Öğrenci» etiketinin yanında «Öğretmen misin?» düğmesi.
     · Mesleği öğretmenlik gibi olan (ya da e-postası meb.gov.tr / meb.k12.tr)
       öğrenci hesabına ana sayfada bir kez küçük bir kart.
     · Adres index.html#ogretmen-gecis ise pencere kendiliğinden açılır.
   Pencerede «İstek gönder» → kendi belgesine ogretmenIstek {t, not, meslek}
   yazılır (kural buna izin veriyor; rol değişmez). Yönetici panelindeki
   «Öğretmen olabilecek öğrenciler» listesinde en üste «Öğretmen hesabı
   istedi» işaretiyle çıkar (hesap/teacher-admin.js); «Öğretmen yap» tek
   tuşla çevirir. Pencere ayrıca hazır mesajlı WhatsApp bağlantısı verir.
   Sitenin başka hiçbir fonksiyonunu sarmaz, yalnız okur.
   ========================================================================== */
(function () {
    'use strict';
    if (window.KidefOgtGecis) return;
    var G = window.KidefOgtGecis = {};

    var PID = 'oggPencere', KID = 'oggKart', SORDU = 'kidef_ogg_sordu_';

    function esc(t) {
        return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function kullanici() {
        try { var u = firebase.auth().currentUser; return (u && !u.isAnonymous) ? u : null; } catch (e) { return null; }
    }
    function rol() {
        try { return (typeof appState !== 'undefined' && appState) ? appState.userRole : ''; } catch (e) { return ''; }
    }
    function belge() {
        var E = window.KidefErisim, u = kullanici();
        return (E && E._belge && u && E._uid === u.uid) ? E._belge : null;
    }
    function ogrenciMi() {
        var u = kullanici(), b = belge();
        if (!u || rol() !== 'student') return false;
        if (b && b.role && b.role !== 'student') return false;
        return true;
    }
    function istekMs(b) {
        var t = b && b.ogretmenIstek && b.ogretmenIstek.t;
        try {
            if (!t) return 0;
            if (typeof t.toMillis === 'function') return t.toMillis();
            if (typeof t.seconds === 'number') return t.seconds * 1000;
            if (typeof t === 'number') return t;
        } catch (e) { }
        return 0;
    }
    function yerelAl(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function yerelYaz(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }

    /* çizgi simgeler */
    var IK = {
        ogt: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
             '<rect x="9" y="3.4" width="12" height="8.6" rx="1.4"/><path d="M12.4 6.6h5.2M12.4 9h3.2"/><circle cx="5.8" cy="9.6" r="2.3"/>' +
             '<path d="M2.2 20.6v-3.4a3.6 3.6 0 0 1 3.6-3.6h.6a3.6 3.6 0 0 1 3.6 3.6v3.4M10 15.4l3.4-2.2"/></svg>',
        kapat: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
        tik: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
        wp: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M4.2 19.8 5.4 16A8 8 0 1 1 8.4 18.8Z"/><path d="M9.2 8.6c.2 2.8 2.6 5.4 5.4 5.8l1.2-1.4-2-1-1 .8c-1-.4-1.8-1.2-2.2-2.2l.8-1-1-2Z"/></svg>'
    };

    function stil() {
        if (document.getElementById('ogg-stil')) return;
        var st = document.createElement('style');
        st.id = 'ogg-stil';
        st.textContent = [
            '#' + PID + '{position:fixed; inset:0; z-index:2147482500; display:flex; align-items:center; justify-content:center;',
            '  padding:16px; background:rgba(15,30,45,.55); font-family:Arakom, inherit;}',
            '#' + PID + ' .ogg-kutu{position:relative; width:min(460px,100%); max-height:calc(100dvh - 32px); overflow:auto;',
            '  background:#fff; border-radius:20px; padding:22px 20px 18px; box-shadow:0 20px 60px rgba(0,0,0,.3); color:#2C3E50;}',
            '#' + PID + ' .ogg-x{position:absolute; top:10px; right:10px; width:40px; height:40px; border:0; border-radius:12px;',
            '  background:#F2F5F9; color:#5B6B7F; display:flex; align-items:center; justify-content:center; cursor:pointer;}',
            '#' + PID + ' h3{margin:0 44px 8px 0; font-size:1.2rem; color:#0E7C66; display:flex; align-items:center; gap:8px;}',
            '#' + PID + ' p{margin:0 0 10px; font-size:.95rem; line-height:1.55;}',
            '#' + PID + ' label{display:block; font-weight:700; font-size:.9rem; margin:10px 0 6px;}',
            '#' + PID + ' textarea{width:100%; box-sizing:border-box; min-height:78px; padding:10px 12px; border-radius:12px;',
            '  border:1.5px solid #DDE5EE; font:inherit; font-size:.95rem; resize:vertical;}',
            '#' + PID + ' textarea:focus{outline:none; border-color:#16A085;}',
            '#' + PID + ' .ogg-hata{min-height:1.2em; color:#C0392B; font-size:.88rem; margin:6px 0 0;}',
            '#' + PID + ' .ogg-tuslar{display:flex; gap:10px; flex-wrap:wrap; margin-top:12px;}',
            '#' + PID + ' .ogg-tuslar button,#' + PID + ' .ogg-tuslar a{flex:1 1 160px; min-height:48px; display:inline-flex; align-items:center;',
            '  justify-content:center; gap:8px; border-radius:14px; border:0; font:inherit; font-weight:800; font-size:.98rem;',
            '  cursor:pointer; text-decoration:none; padding:10px 14px;}',
            '#' + PID + ' .ogg-ana{background:#16A085; color:#fff;}',
            '#' + PID + ' .ogg-ana[disabled]{opacity:.6; cursor:default;}',
            '#' + PID + ' .ogg-ikinci{background:#F2F5F9; color:#2C3E50;}',
            '#' + PID + ' .ogg-wp{background:#E8F8EE; color:#1E7D45;}',
            '#' + PID + ' .ogg-tamam{display:flex; gap:10px; align-items:flex-start; padding:12px 14px; border-radius:14px;',
            '  background:#E7F6F2; color:#0E5E4E; font-size:.95rem; line-height:1.5; margin:4px 0 2px;}',
            '#' + PID + ' .ogg-tamam svg{flex:0 0 auto; margin-top:1px;}',
            '.ogg-pgtus{display:inline-flex; align-items:center; gap:6px; padding:4px 12px 4px 9px; border-radius:999px;',
            '  border:1.5px dashed rgba(255,255,255,.85); background:rgba(255,255,255,.14); color:#fff; font:inherit;',
            '  font-weight:800; font-size:.8rem; cursor:pointer; min-height:30px;}',
            '.ogg-pgtus:hover{background:rgba(255,255,255,.26);}',
            '.ogg-pgtus svg{width:16px; height:16px;}',
            '#' + KID + '{box-sizing:border-box; position:fixed; left:50%; bottom:18px; transform:translateX(-50%); z-index:2147482000;',
            '  width:min(520px,calc(100vw - 24px)); background:#fff; border-radius:18px; padding:14px 16px;',
            '  box-shadow:0 14px 40px rgba(15,42,67,.25); border:1.5px solid #CDEBE3; font-family:Arakom, inherit; color:#2C3E50;}',
            '#' + KID + ' .ogg-ks{display:flex; gap:10px; align-items:flex-start; font-size:.95rem; line-height:1.5;}',
            '#' + KID + ' .ogg-ks svg{flex:0 0 auto; color:#0E7C66; margin-top:2px;}',
            '#' + KID + ' .ogg-tuslar{display:flex; gap:8px; flex-wrap:wrap; margin-top:10px;}',
            '#' + KID + ' button{flex:1 1 150px; min-height:44px; border-radius:12px; border:0; font:inherit; font-weight:800;',
            '  font-size:.92rem; cursor:pointer;}',
            '#' + KID + ' .ogg-ana{background:#16A085; color:#fff;} #' + KID + ' .ogg-ikinci{background:#F2F5F9; color:#2C3E50;}'
        ].join('\n');
        (document.head || document.documentElement).appendChild(st);
    }

    function wpBag(u, not) {
        var E = window.KidefErisim, no = E && E.wpNumara;
        if (!no) return '';
        var b = belge() || {};
        var ad = (b.name && b.name !== 'Belirtilmedi') ? b.name : '';
        var m = 'Merhaba, kidefarapca.com hesabım öğrenci olarak açılmış; öğretmenim, öğretmen hesabına geçmek istiyorum.' +
            (ad ? '\nAd: ' + ad : '') + (u && u.email ? '\nE-posta: ' + u.email : '') + (not ? '\nGörev yeri / branş: ' + not : '');
        return 'https://wa.me/' + no + '?text=' + encodeURIComponent(m);
    }

    function kapat() {
        var p = document.getElementById(PID);
        if (p && p.parentNode) p.parentNode.removeChild(p);
        document.removeEventListener('keydown', esck, true);
    }
    function esck(e) { if (e.key === 'Escape') kapat(); }

    function tamamCiz(p, u, not, eski) {
        var kutu = p.querySelector('.ogg-kutu');
        var wp = wpBag(u, not);
        var tarih = '';
        if (eski) { try { tarih = new Date(eski).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); } catch (e) { } }
        kutu.innerHTML =
            '<button type="button" class="ogg-x" aria-label="Kapat">' + IK.kapat + '</button>' +
            '<h3>' + IK.ogt + 'Öğretmen hesabına geçiş</h3>' +
            '<div class="ogg-tamam">' + IK.tik + '<span>' + (eski
                ? 'İsteğin ' + esc(tarih) + ' tarihinde yöneticiye iletildi.'
                : 'İsteğin yöneticiye iletildi.') +
            ' Onaylanınca hesabın öğretmen hesabı olur; sayfayı yenilediğinde bütün sınıfların kitapları açılır.</span></div>' +
            '<p style="margin-top:10px;">Hızlanması için yöneticiye WhatsApp\'tan da yazabilirsin.</p>' +
            '<div class="ogg-tuslar">' +
            (wp ? '<a class="ogg-wp" href="' + esc(wp) + '" target="_blank" rel="noopener">' + IK.wp + 'WhatsApp\'tan yaz</a>' : '') +
            '<button type="button" class="ogg-ikinci" data-ogg="kapat">Tamam</button></div>';
    }

    G.ac = function () {
        var u = kullanici();
        if (!u) return;
        stil();
        kapat();
        var b = belge() || {};
        var p = document.createElement('div');
        p.id = PID;
        p.setAttribute('role', 'dialog');
        p.setAttribute('aria-modal', 'true');
        p.innerHTML = '<div class="ogg-kutu"></div>';
        document.body.appendChild(p);
        p.addEventListener('click', function (e) {
            if (e.target === p) { kapat(); return; }
            var t = e.target.closest ? e.target.closest('.ogg-x,[data-ogg]') : null;
            if (!t) return;
            var is = t.getAttribute('data-ogg');
            if (t.classList.contains('ogg-x') || is === 'kapat') kapat();
            else if (is === 'gonder') gonder(p, u);
        });
        document.addEventListener('keydown', esck, true);

        var eski = istekMs(b);
        if (eski) { tamamCiz(p, u, (b.ogretmenIstek && b.ogretmenIstek.not) || '', eski); return; }
        p.querySelector('.ogg-kutu').innerHTML =
            '<button type="button" class="ogg-x" aria-label="Kapat">' + IK.kapat + '</button>' +
            '<h3>' + IK.ogt + 'Öğretmen misin?</h3>' +
            '<p>Bu hesap <b>öğrenci hesabı</b> olarak açılmış. Öğrenci hesabında yalnız kendi sınıfının kitabı açılır ve ' +
            'öğretmen araçları görünmez.</p>' +
            '<p>Öğretmensen buradan istek gönder; yönetici onaylayınca hesabın <b>öğretmen hesabı</b> olur. ' +
            'Yeni hesap açmana gerek yok, verilerin yerinde kalır.</p>' +
            '<label for="oggNot">Nerede görev yapıyorsun, branşın ne?</label>' +
            '<textarea id="oggNot" maxlength="300" placeholder="Örn: Arapça öğretmeni, … İmam Hatip Ortaokulu"></textarea>' +
            '<div class="ogg-hata" aria-live="polite"></div>' +
            '<div class="ogg-tuslar"><button type="button" class="ogg-ana" data-ogg="gonder">' + IK.ogt + 'İstek gönder</button>' +
            '<button type="button" class="ogg-ikinci" data-ogg="kapat">Vazgeç</button></div>';
        try { p.querySelector('#oggNot').focus(); } catch (e) { }
    };

    function gonder(p, u) {
        var ta = p.querySelector('#oggNot'), he = p.querySelector('.ogg-hata'), tus = p.querySelector('[data-ogg="gonder"]');
        var not = String((ta && ta.value) || '').replace(/\s+/g, ' ').trim().slice(0, 300);
        if (not.length < 3) { if (he) he.textContent = 'Kısaca görev yerini ya da branşını yaz.'; if (ta) ta.focus(); return; }
        if (he) he.textContent = '';
        if (tus) { tus.disabled = true; tus.textContent = 'Gönderiliyor…'; }
        var meslek = '';
        try { meslek = (appState && appState.currentUserMeslek) || ''; } catch (e) { }
        var veri = {
            ogretmenIstek: {
                t: firebase.firestore.FieldValue.serverTimestamp(),
                not: not, meslek: String(meslek || '').slice(0, 80)
            }
        };
        firebase.firestore().collection('kullanicilar').doc(u.uid).update(veri).then(function () {
            var b = belge();
            if (b) b.ogretmenIstek = { t: Date.now(), not: not };
            yerelYaz(SORDU + u.uid, String(Date.now()));
            kartKapat();
            tamamCiz(p, u, not, 0);
        }, function (e) {
            if (tus) { tus.disabled = false; tus.innerHTML = IK.ogt + 'İstek gönder'; }
            if (he) he.textContent = 'Gönderilemedi (' + ((e && (e.code || e.message)) || e) + '). İnternetini denetleyip tekrar dene ' +
                'ya da yöneticiye WhatsApp\'tan yaz.';
        });
    }

    /* ---------------- profil: «Öğrenci» etiketinin yanına düğme ---------------- */
    function profilTus() {
        var h = document.getElementById('pgHero');
        if (!h) return;
        var et = h.querySelector('.pg-etiket'), var_ = h.querySelector('.ogg-pgtus');
        var olmali = /\bpg-r-student\b/.test(h.className) && ogrenciMi();
        if (!olmali) { if (var_ && var_.parentNode) var_.parentNode.removeChild(var_); return; }
        if (var_ || !et) return;
        stil();
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ogg-pgtus';
        b.innerHTML = IK.ogt + (istekMs(belge()) ? 'Öğretmen isteği gönderildi' : 'Öğretmen misin?');
        b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); G.ac(); });
        et.appendChild(b);
    }

    /* ---------------- ana sayfa: mesleği öğretmenlik gibi olan öğrenciye bir kez ---------------- */
    function kartKapat() { var k = document.getElementById(KID); if (k && k.parentNode) k.parentNode.removeChild(k); }
    function ogretmenGibi(b, u) {
        var m = String((b && (b.meslek || b.profession)) || '');
        try { if (!m && appState) m = appState.currentUserMeslek || ''; } catch (e) { }
        var K = window.KidefKayit;
        if (m && K && K.ogretmenMeslegi && K.ogretmenMeslegi(m)) return true;
        if (/öğretmen|ogretmen|eğitmen|egitmen|hoca/i.test(m)) return true;
        return /@meb\.(gov|k12)\.tr$/i.test(String((u && u.email) || ''));
    }
    function kartBak() {
        var u = kullanici(), b = belge();
        if (!u || !b || !ogrenciMi() || document.getElementById(KID) || document.getElementById(PID)) return;
        if (yerelAl(SORDU + u.uid)) return;
        if (istekMs(b)) return;
        if (b.inceleme && b.inceleme.karar === 'ogrenci') return;      /* yönetici «öğrenci» demiş */
        if (!ogretmenGibi(b, u)) return;
        if (window.name === 'kidefTahta') return;                       /* tahtada değil */
        stil();
        var k = document.createElement('div');
        k.id = KID;
        k.setAttribute('role', 'status');
        k.innerHTML = '<div class="ogg-ks">' + IK.ogt + '<span><b>Öğretmen misin?</b> Hesabın öğrenci hesabı olarak açılmış; ' +
            'bu yüzden yalnız bir sınıfın kitabı açılıyor. Öğretmen hesabına geçmek için istek gönderebilirsin.</span></div>' +
            '<div class="ogg-tuslar"><button type="button" class="ogg-ana" data-ogg="ac">Öğretmen hesabına geç</button>' +
            '<button type="button" class="ogg-ikinci" data-ogg="ogr">Öğrenciyim</button></div>';
        k.addEventListener('click', function (e) {
            var t = e.target.closest ? e.target.closest('[data-ogg]') : null;
            if (!t) return;
            var is = t.getAttribute('data-ogg');
            if (is === 'ogr') { yerelYaz(SORDU + u.uid, 'ogr'); kartKapat(); }
            else if (is === 'ac') { kartKapat(); G.ac(); }
        });
        document.body.appendChild(k);
    }

    function hashBak() {
        if (location.hash !== '#ogretmen-gecis') return false;
        if (!ogrenciMi()) return false;
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
        G.ac();
        return true;
    }

    /* hafif yoklama: profil yeniden çizilince düğme geri gelsin; oturum geç oturunca kart/adres bakılsın */
    var sayac = 0, bekleyenHash = location.hash === '#ogretmen-gecis';
    function tur() {
        sayac++;
        try { profilTus(); } catch (e) { }
        if (bekleyenHash) { try { if (hashBak()) bekleyenHash = false; } catch (e) { } }
        if (sayac === 6 || sayac % 30 === 0) { try { kartBak(); } catch (e) { } }   /* açılıştan ~6 sn sonra, sonra arada */
    }
    function basla() {
        tur();
        setInterval(tur, 1000);
        window.addEventListener('hashchange', function () { bekleyenHash = location.hash === '#ogretmen-gecis'; tur(); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
