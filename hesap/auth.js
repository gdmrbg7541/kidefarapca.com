/* ==========================================
   3. FIREBASE & AUTH (GİRİŞ/KAYIT)
   ========================================== */
const firebaseConfig = {
    apiKey: "AIzaSyBGIQPJ_Bjm5I3-QmrrGpLR5MqmG3S5F8w",
    authDomain: "kidefarapca-98f9c.firebaseapp.com",
    projectId: "kidefarapca-98f9c",
    storageBucket: "kidefarapca-98f9c.firebasestorage.app",
    messagingSenderId: "503317118211",
    appId: "1:503317118211:web:a9c8cf15b854597e0b3d36",
    measurementId: "G-HYY6T2EDKY"
};

let isFirebaseReady = true;
let db = null;
let isRegistering = false; // kayit sirasinda onAuthStateChanged yaris kosulunu onler

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
db = firebase.firestore();

(function loadAppData() {
    // Versiyon kontrolü: Eğer paketler güncellenmişse eskisini silip yeni paketleri yükle
    const PACKAGE_VERSION = "vArapca-1.1";
    if (localStorage.getItem('packageVersion') !== PACKAGE_VERSION) {
        localStorage.removeItem('mockOfflinePackages');
        localStorage.removeItem('mockOnlinePackages');
        localStorage.setItem('packageVersion', PACKAGE_VERSION);
    }

    // Öğretmen verilerini sıfırlama (Sadece Geylani hoca ve Farketmez kalsın diye)
    const TEACHER_VERSION = "vTeacher-1.2";
    if (localStorage.getItem('teacherVersion') !== TEACHER_VERSION) {
        localStorage.removeItem('mockTeachers');
        localStorage.removeItem('mockSchedules');
        localStorage.setItem('teacherVersion', TEACHER_VERSION);
    }

    /* ÖĞRETMEN NOTLARI KENDİ KAYDINDA (08.12.2026): öğretmen başvuruları, hatırlatıcılar ve öğrenci notları artık bu
       cihazda saklanmaz — ortak cihazda (sınıf tahtası) sonraki kullanıcı görebiliyordu; eski kopyalar silinir. Notlar ve
       hatırlatıcılar girişte öğretmenin kendi kaydından gelir (aşağıda ozelDersYukle). */
    try { ['mockTeacherApps', 'mockTeacherAlarms', 'mockStudentProgress'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { }
})();

function saveTeachers() {
    /* 08.12.2026: ortak global/appState belgesi artık BÜTÜNÜYLE yazılmaz (sonra kaydeden, öbür cihazın / öğretmenin
       notlarını siliyordu; belge giriş yapan herkese açıktı). Notlar ve hatırlatıcılar öğretmenin kendi kaydına, yalnız
       değişen girişler yazılır; eski öğretmen başvuruları (yalnız yönetici) global/appState'in yalnız teacherApplications
       alanına. Açıklama aşağıda: ÖĞRETMEN NOTLARI VE HATIRLATICILAR KENDİ KAYDINDA. */
    if (typeof firebase === 'undefined' || !isFirebaseReady) return;
    try { ozelDersKaydet(); } catch (e) { console.warn('Öğretmen notları kaydedilemedi:', e); }
    try { basvurulariKaydet(); } catch (e) { console.warn('Öğretmen başvuruları kaydedilemedi:', e); }
}

/* ======================================================================
   ÖĞRETMEN NOTLARI VE HATIRLATICILAR KENDİ KAYDINDA (08.12.2026)
   ----------------------------------------------------------------------
   Eskiden öğretmen panelindeki «Öğrenci Gelişim Takibi» notları (studentProgress[öğretmen][öğrenci e-postası] =
   {level, notes}), «Alarm ve Hatırlatıcılar» (teacherAlarms[öğretmen]) ve eski öğretmen başvuruları
   (teacherApplications: e-posta, telefon, özgeçmiş) ortak global/appState belgesindeydi: her sayfa açılışında giriş
   yapan HERKESE (öğrencilere de) iniyordu; her kayıtta belge baştan yazıldığı için iki cihaz ya da iki öğretmen
   birbirinin notunu siliyordu. Artık:
     · notlar ve hatırlatıcılar öğretmenin KENDİ kaydında (Firestore kuralı: yalnız kendisi ve yönetici okur):
         kullanicilar/{uid}.ozelDers = {
           not:   { <öğretmen kimliği>: { <öğrenci e-postası>: { level, notes } } },
           alarm: { <öğretmen kimliği>: { <alarm kimliği>: { id, time, note, isCompleted, isNotified } } },
           tasindi: <zaman> }                    (anahtarlar ozelAnahtar() ile kodlu: içlerinde nokta olmaz)
       Öğretmen kimliği, panelin kullandığı eşleşme: hesap/ogretmen.js'teki listede e-postası olan hesap (hoca1, hoca2 …).
     · saveTeachers() yalnız DEĞİŞEN girişleri yazar (update + alan yolu): iki cihaz birbirinin notunu silmez.
     · eski ortak belgedeki kendi notları ve hatırlatıcıları ilk girişte kendi kaydına KOPYALANIR (ozelDers.tasindi);
       kendi kaydında zaten olan girişin üstüne yazılmaz. Eski belgeden hiçbir şey silinmez.
     · global/appState'i yalnız YÖNETİCİ okur (eski başvurular, girişte bir kez) ve yalnız teacherApplications alanını
       yazar (belge baştan yazılmaz). Öğrenci ve öğretmen bu belgeyi artık okumaz: kural yalnız yöneticiye açılabilir
       (_kaynak/firestore-kurallar-tam-2026-12-08.rules).
     · çıkışta bellekteki notlar, hatırlatıcılar ve başvurular bırakılır.
   ====================================================================== */
var OZEL_DERS = { uid: '', tid: '', yuklendi: false, son: null, bsvSon: null, bsvYuklendi: false };
function ozelAnahtar(s) {
    return encodeURIComponent(String(s)).replace(/[.~*!'()]/g, function (c) { return '%' + c.charCodeAt(0).toString(16).toUpperCase(); });
}
function ozelAnahtarCoz(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
function ozelSahip(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
/* öğretmen panelinin eşleşmesiyle aynı: listede bu e-postayla duran öğretmenin kimliği (yoksa '') */
function ozelOgretmenKimligi(eposta) {
    var l = (typeof appState !== 'undefined' && appState && appState.teachers) || [];
    for (var i = 0; i < l.length; i++) if (eposta && l[i] && l[i].id && l[i].email === eposta) return String(l[i].id);
    return '';
}
function ozelNotTemiz(v) { v = (v && typeof v === 'object') ? v : {}; return { level: String(v.level || ''), notes: String(v.notes || '') }; }
function ozelAlarmTemiz(a) {
    return { id: a.id, time: String(a.time || ''), note: String(a.note || ''), isCompleted: !!a.isCompleted, isNotified: !!a.isNotified };
}
function ozelSirala(l) { l.sort(function (a, b) { return String(a.time).localeCompare(String(b.time)); }); return l; }
/* bellekteki hâlin karşılaştırılabilir kopyası: { not: {kodlu e-posta: json}, alarm: {kodlu kimlik: json} } */
function ozelAnlik(tid) {
    var o = { not: {}, alarm: {} };
    var sp = (appState.studentProgress && appState.studentProgress[tid]) || {};
    for (var e in sp) if (ozelSahip(sp, e)) o.not[ozelAnahtar(e)] = JSON.stringify(ozelNotTemiz(sp[e]));
    var al = (appState.teacherAlarms && appState.teacherAlarms[tid]) || [];
    if (Array.isArray(al)) al.forEach(function (a) { if (a && a.id != null) o.alarm[ozelAnahtar(a.id)] = JSON.stringify(ozelAlarmTemiz(a)); });
    return o;
}
function ozelHalaAyni(uid) { try { var c = firebase.auth().currentUser; return !!(uid && c && c.uid === uid); } catch (e) { return false; } }
/* çıkışta ve her girişin başında: bellekte başka hesabın notu, hatırlatıcısı, başvurusu kalmaz */
function ozelDersSifirla() {
    OZEL_DERS.uid = ''; OZEL_DERS.tid = ''; OZEL_DERS.yuklendi = false; OZEL_DERS.son = null; OZEL_DERS.bsvSon = null; OZEL_DERS.bsvYuklendi = false;
    try {
        var kendi = appState.studentProgress && appState.studentProgress['self'];
        appState.studentProgress = {};
        if (kendi) appState.studentProgress['self'] = kendi;
        appState.teacherAlarms = {};
        appState.teacherApplications = [];
    } catch (e) { }
}
function ozelYenidenCiz() {
    try { if (document.getElementById('teacher-student-progress') && typeof renderStudentProgress === 'function') renderStudentProgress(); } catch (e) { }
    try { if (document.getElementById('teacher-alarms-list') && typeof renderTeacherAlarms === 'function') renderTeacherAlarms(); } catch (e) { }
}
/* girişte (oturumBelgesiniIsle): öğretmenin notları ve hatırlatıcıları kendi kaydından; yönetici eski başvuruları okur */
function ozelDersYukle(user, data, rol) {
    ozelDersSifirla();
    if (!user || user.isAnonymous) return;
    OZEL_DERS.uid = user.uid;
    OZEL_DERS.tid = ozelOgretmenKimligi(user.email || '');
    var oz = (data && data.ozelDers && typeof data.ozelDers === 'object') ? data.ozelDers : {};
    if (OZEL_DERS.tid) {
        var tk = ozelAnahtar(OZEL_DERS.tid), nl = (oz.not && oz.not[tk]) || {}, al = (oz.alarm && oz.alarm[tk]) || {}, sp = {}, liste = [];
        for (var k in nl) if (ozelSahip(nl, k)) sp[ozelAnahtarCoz(k)] = ozelNotTemiz(nl[k]);
        for (var j in al) if (ozelSahip(al, j) && al[j] && typeof al[j] === 'object' && al[j].id != null) liste.push(ozelAlarmTemiz(al[j]));
        appState.studentProgress[OZEL_DERS.tid] = sp;
        appState.teacherAlarms[OZEL_DERS.tid] = ozelSirala(liste);
        OZEL_DERS.son = ozelAnlik(OZEL_DERS.tid);
        OZEL_DERS.yuklendi = true;
    }
    var tasinacak = !!OZEL_DERS.tid && !oz.tasindi;
    if (rol === 'admin' || tasinacak) ozelEskiBelge(user.uid, rol === 'admin', tasinacak);
}
/* eski ortak belge: yönetici her girişte (başvurular); öğretmen kimliği olan hesap, taşınmadıysa bir kez (kendi notları) */
function ozelEskiBelge(uid, yonetici, tasinacak) {
    db.collection('global').doc('appState').get().then(function (doc) {
        if (!ozelHalaAyni(uid) || OZEL_DERS.uid !== uid) return;
        var d = (doc && doc.exists && doc.data()) || {};
        if (yonetici) {
            appState.teacherApplications = Array.isArray(d.teacherApplications) ? d.teacherApplications : [];
            OZEL_DERS.bsvSon = JSON.stringify(appState.teacherApplications);
            OZEL_DERS.bsvYuklendi = true;
            if (appState.teacherApplications.length && document.getElementById('admin-section') && typeof renderAdminPanel === 'function') {
                try { renderAdminPanel(); } catch (e) { }
            }
        }
        if (tasinacak) ozelTasi(uid, d);
    }).catch(function () { /* öğretmen: kural yalnız yöneticiye açıldıysa okunamaz — taşınacak bir şey kalmamıştır */ });
}
/* eski ortak belgedeki KENDİ notları ve hatırlatıcıları → kendi kaydı (kendi kaydında olan girişin üstüne yazılmaz) */
function ozelTasi(uid, d) {
    var tid = OZEL_DERS.tid;
    if (!tid || !OZEL_DERS.yuklendi) return;
    var tk = ozelAnahtar(tid), g = {}, n = 0;
    var esp = (d.studentProgress && typeof d.studentProgress === 'object' && d.studentProgress[tid]) || {};
    var eal = (d.teacherAlarms && typeof d.teacherAlarms === 'object' && d.teacherAlarms[tid]) || [];
    var sp = appState.studentProgress[tid] || (appState.studentProgress[tid] = {});
    var al = appState.teacherAlarms[tid] || (appState.teacherAlarms[tid] = []);
    if (esp && typeof esp === 'object') for (var e in esp) {
        if (!ozelSahip(esp, e) || ozelSahip(sp, e)) continue;
        sp[e] = ozelNotTemiz(esp[e]); g['ozelDers.not.' + tk + '.' + ozelAnahtar(e)] = sp[e]; n++;
    }
    if (Array.isArray(eal)) eal.forEach(function (a) {
        if (!a || typeof a !== 'object' || a.id == null || al.some(function (b) { return String(b.id) === String(a.id); })) return;
        var x = ozelAlarmTemiz(a); al.push(x); g['ozelDers.alarm.' + tk + '.' + ozelAnahtar(a.id)] = x; n++;
    });
    ozelSirala(al);
    g['ozelDers.tasindi'] = firebase.firestore.FieldValue.serverTimestamp();
    var once = OZEL_DERS.son, simdi = ozelAnlik(tid);
    OZEL_DERS.son = simdi;
    db.collection('kullanicilar').doc(uid).update(g).catch(function (e) {
        console.warn('Eski öğretmen notları kendi kaydına taşınamadı:', e && e.code);
        if (OZEL_DERS.son === simdi) OZEL_DERS.son = once;                 /* sonraki kayıt bunları da yazar; sonraki girişte yeniden denenir */
    });
    if (n) ozelYenidenCiz();
}
/* saveTeachers → yalnız değişen notlar / hatırlatıcılar, öğretmenin kendi kaydına */
function ozelDersKaydet() {
    if (!OZEL_DERS.yuklendi || !OZEL_DERS.tid || !OZEL_DERS.son || !ozelHalaAyni(OZEL_DERS.uid)) return;
    var tk = ozelAnahtar(OZEL_DERS.tid), eski = OZEL_DERS.son, yeni = ozelAnlik(OZEL_DERS.tid), g = {}, n = 0, FV = firebase.firestore.FieldValue;
    ['not', 'alarm'].forEach(function (t) {
        var k;
        for (k in yeni[t]) if (ozelSahip(yeni[t], k) && yeni[t][k] !== eski[t][k]) { g['ozelDers.' + t + '.' + tk + '.' + k] = JSON.parse(yeni[t][k]); n++; }
        for (k in eski[t]) if (ozelSahip(eski[t], k) && !ozelSahip(yeni[t], k)) { g['ozelDers.' + t + '.' + tk + '.' + k] = FV.delete(); n++; }
    });
    if (!n) return;
    OZEL_DERS.son = yeni;
    db.collection('kullanicilar').doc(OZEL_DERS.uid).update(g).catch(function (e) {
        console.warn('Öğretmen notları yazılamadı:', e && e.code);
        if (OZEL_DERS.son === yeni) OZEL_DERS.son = eski;                  /* sonraki kayıt yeniden dener */
    });
}
/* saveTeachers → eski öğretmen başvuruları (yalnız yönetici; yalnız teacherApplications alanı, belge baştan yazılmaz) */
function basvurulariKaydet() {
    if (!OZEL_DERS.bsvYuklendi || appState.userRole !== 'admin' || !ozelHalaAyni(OZEL_DERS.uid)) return;
    var j = JSON.stringify(appState.teacherApplications || []);
    if (j === OZEL_DERS.bsvSon) return;
    var once = OZEL_DERS.bsvSon;
    OZEL_DERS.bsvSon = j;
    db.collection('global').doc('appState').set({ teacherApplications: JSON.parse(j) }, { merge: true }).catch(function (e) {
        console.warn('Öğretmen başvuruları yazılamadı:', e && e.code);
        if (OZEL_DERS.bsvSon === j) OZEL_DERS.bsvSon = once;
    });
}

if (typeof firebase !== 'undefined' && isFirebaseReady) {
    /* Oturumun kullanicilar/{uid} belgesini okuyup girişi tamamlar. 26.10.2026:
       onAuthStateChanged'den ayrıldı — var olan hesaba yeniden kayıtta (belge
       zaten varsa) ve «Kaydı tamamla» penceresinden de buradan geçilir. */
    function oturumBelgesiniIsle(user) {
            /* GEÇ GELEN BELGE (03.12.2026): belge okunurken oturum kapandıysa (hesap/oturumguvenlik.js açılışta günü
               geçmiş ya da 40 dk'dan eski oturumu kapatır; başka cihazdan çıkış yaptırılır) sonradan gelen belge girişi
               geri getirmesin — ekranda girişli öğretmen, Firebase'de oturum yok kalıyordu. */
            const halaAyni = () => { try { const c = firebase.auth().currentUser; return !!(c && c.uid === user.uid); } catch (e) { return true; } };
            clearTimeout(OTURUM.z);
            if (OTURUM.uid !== user.uid) { OTURUM.uid = user.uid; OTURUM.den = 0; OTURUM.girdi = ''; oturumBildirimi(null); }
            db.collection('kullanicilar').doc(user.uid).get().then(doc => {
                /* YARIM BELGE (01.01.2027): bağlantı yokken sayfanın kendi yazdığı küçük kayıt (kullanım süresi gibi) tek başına
                   «belge» diye dönüyor; rol alanı olmadığı için öğretmen öğrenci sayılıyordu. Okunamadı sayılır. */
                if (doc.exists && doc.metadata && doc.metadata.fromCache && !(doc.data() || {}).role) throw { code: 'yarim-belge' };
                return doc;
            }).then(doc => {
                if (!halaAyni()) return;
                OTURUM.den = 0;
                oturumBildirimi(null);
                const data = doc.exists ? doc.data() : { role: 'student', packages: [], phone: '', name: '' };
                /* seçilen profil görseli (sistem/profilgorsel.js sonra yüklenir) */
                window._kpgBulut = [user.uid, data.profilGorsel || ''];
                if (window.KidefProfilGorsel) KidefProfilGorsel.bulut(user.uid, data.profilGorsel || '');
                /* KAYDI EKSİK (26.10.2026): hesap var, site kaydı yok (yönetici silmiş ya da
                   kayıt yarım kalmış) → «Kaydını tamamla» penceresi (hesap/kayittamamla.js);
                   yazılan belge yönetici listelerine düşer. */
                if (!doc.exists && !user.isAnonymous && user.email && window.KidefKayitTamamla) {
                    setTimeout(function () { try { KidefKayitTamamla.ac(user); } catch (e) { } }, 600);
                }
                /* Rol tamamen Firestore'dan gelir (ogrenci/ogretmen aninda, yonetici rol ile).
                   ⚠️ ORTAK COZUCU: sistem/rol.js. "role" alani hic yazilmamis eski
                   ogretmen hesaplarinda eskiden 'student'e dusuluyordu; bu yuzden
                   basliktaki rozet ogrenci gorunuyor ve bilgi yarismasi girise
                   yonlendiriyordu. KidefRol ogretmen izlerine de bakar ve eksik
                   "role" alanini kullanicinin KENDI belgesinde onarir. */
                if (window.KidefRol) {
                    selectedRole = KidefRol.rolCoz(data);
                    try {
                        KidefRol.onbellekYaz(user.uid, {
                            rol: selectedRole,
                            ogretmen: (selectedRole === 'teacher' || selectedRole === 'admin'),
                            isim: KidefRol.isimCoz(data, user),
                            iz: data.role ? '' : KidefRol.ogretmenIzi(data),
                            onay: data.ogretmenOnay || ''
                        });
                        if (!user.isAnonymous) KidefRol.onar(user, db, data);
                    } catch (e) { }
                } else {
                    selectedRole = data.role || 'student';
                }
                /* ÖĞRETMEN ONAYI (18.10.2026): onay bekleyen öğretmenin perdesi
                   rolle AYNI ANDA iner — öğretmen arayüzü bir an bile açılmaz
                   (sistem/erisim.js). */
                try { if (window.KidefErisim && KidefErisim.belgeGeldi) KidefErisim.belgeGeldi(user, data); } catch (e) { }
                appState.currentUserGender = data.cinsiyet || '';
                appState.currentUserMeslek = data.meslek || data.profession || '';

                appState.purchasedPackages = data.packages || [];
                // Yönetici onaylı canlı dersler (siparişten tanımlanan) profil takvimine yüklensin
                appState.approvedLessons = Array.isArray(data.dersler) ? data.dersler : [];
                /* öğretmen notları ve hatırlatıcılar kendi kaydından; yönetici eski başvuruları okur (08.12.2026) */
                try { ozelDersYukle(user, doc.exists ? data : {}, selectedRole); } catch (e) { console.warn('Öğretmen notları yüklenemedi:', e); }
                if (!appState.studentProgress["self"]) appState.studentProgress["self"] = {};
                if (user.email) appState.studentProgress["self"][user.email] = data.progress || {};

                const fallbackName = user.isAnonymous && appState.currentUserName && appState.currentUserName !== "Misafir Öğrenci" ? appState.currentUserName : (user.displayName || "Öğrenci");
                const finalName = data.name && data.name !== "Belirtilmedi" ? data.name : fallbackName;

                /* önbellekteki rolle girilmişti, belge sonradan geldi: kişi başka bölüme geçtiyse ana sayfaya atılmaz */
                const sessiz = OTURUM.girdi === selectedRole && appState.userRole === selectedRole && appState.currentView && appState.currentView !== 'home-hub-section';
                OTURUM.girdi = '';
                if (sessiz) {
                    appState.currentUserPhone = data.phone || ""; appState.currentUserName = finalName;
                    grantAdminAllPackages();
                    updateHeaderUI();
                    try { if (window.OH && OH.baslat) OH.baslat(); } catch (e) { }
                } else basariliGiris(user.email || "anonim", data.phone || "", finalName);
            }, err => {
                if (!halaAyni()) return;
                console.error("Firestore okuma hatası:", err);
                /* YÖNETİCİ ÖĞRENCİ SANILIYORDU (09.12.2026) — yönetici: "bazen yönetici olarak siteye girdiğimde ve bi
                   sınıf açtığımda beni öğrenci olarak algılıyor". Belge okunamayınca (açılışta Firestore'un sık verdiği
                   «client is offline» gibi geçici hatalar) rol hiç çözülmeden varsayılan 'student' ile giriş
                   tamamlanıyor, sayfa boyunca öyle kalıyordu. Artık: (1) bu hesabın tarayıcıdaki rol önbelleği varsa
                   o rol kullanılır (sistem/rol.js — yalnız aynı uid için); (2) belge 2, 5 ve 12 sn sonra yeniden
                   okunur, gelince giriş gerçek rolle tazelenir. */
                /* ÖĞRETMEN ÖĞRENCİ SANILIYORDU (01.01.2027) — Geylani: "bazen öğretmen olarak girince öğrenci olarak
                   algılıyor". Bu tarayıcıda rolü hiç bilinmeyen hesap (yeni cihaz, ortak tahta) yine 'student' ile
                   giriyordu; üç deneme de tutmazsa öyle kalıyordu. Artık rol bilinmiyorsa giriş TAMAMLANMAZ, öğrenci
                   varsayılmaz: kısa bir bildirim çıkar, belge gelene kadar yeniden okunur (bağlantı gelince hemen). */
                const _o = (window.KidefRol && KidefRol.onbellekOku) ? KidefRol.onbellekOku(user.uid) : null;
                const _rol = user.isAnonymous ? 'student' : ((_o && _o.rol) || '');
                OTURUM.z = setTimeout(function () { if (halaAyni()) oturumBelgesiniIsle(user); },
                    [500, 1000, 2000, 3000, 5000, 10000][OTURUM.den++] || 30000);
                if (!_rol) {
                    const modal = document.getElementById('login-modal');
                    if (modal) modal.style.display = 'none';
                    /* çıkış yapmadan hesap değiştiyse önceki hesabın ekranı kalmasın */
                    if (appState.currentUser !== "Misafir Öğrenci" && appState.currentUser !== user.email) initAppAsGuest();
                    if (appState.currentUser === "Misafir Öğrenci") appState.userRole = 'guest';
                    if (OTURUM.den > 1) oturumBildirimi(user);
                    return;
                }
                if (OTURUM.girdi) return;                       /* önbellekteki rolle zaten girildi */
                OTURUM.girdi = selectedRole = _rol;
                try { ozelDersSifirla(); } catch (e) { }
                const fallbackName = user.isAnonymous && appState.currentUserName && appState.currentUserName !== "Misafir Öğrenci" ? appState.currentUserName : ((_o && _o.isim) || user.displayName || (_rol === 'student' ? "Öğrenci" : ""));
                basariliGiris(user.email || "anonim", "", fallbackName);
            }).catch(e => { console.error('Giriş ekranı kurulamadı:', e); });
    }
    /* hesabın belgesini okuma durumu: den = üst üste kaç hata, girdi = belge gelmeden önbellekteki hangi rolle girildi */
    var OTURUM = { uid: '', den: 0, girdi: '', z: null };
    function oturumBildirimi(user) {
        var k = document.getElementById('khBekle');
        if (!user) { if (k) k.remove(); return; }
        if (k || !document.body) return;
        k = document.createElement('div');
        k.id = 'khBekle'; k.setAttribute('role', 'status');
        k.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147482000;box-sizing:border-box;width:min(460px,calc(100vw - 24px));display:flex;gap:12px;align-items:center;background:#fff;color:#2C3E50;border:1.5px solid #CDEBE3;border-radius:16px;padding:12px 14px;box-shadow:0 14px 40px rgba(15,42,67,.25);font-family:Arakom,inherit;font-size:.95rem;line-height:1.45';
        k.innerHTML = '<span style="flex:1">Hesap bilgilerin henüz gelmedi, yeniden deneniyor. İnternet bağlantını kontrol et.</span>' +
            '<button type="button" style="flex:0 0 auto;min-height:44px;padding:0 14px;border:0;border-radius:12px;background:#16A085;color:#fff;font:inherit;font-weight:800;cursor:pointer">Yeniden dene</button>';
        k.querySelector('button').onclick = function () { oturumBelgesiniIsle(user); };
        document.body.appendChild(k);
    }
    window.addEventListener('online', function () {
        var u = firebase.auth().currentUser;
        if (u && OTURUM.uid === u.uid && OTURUM.den) oturumBelgesiniIsle(u);
    });
    window.kidefOturumBelgesiniIsle = oturumBelgesiniIsle;
    firebase.auth().onAuthStateChanged((user) => {
        if (user) {
            if (isRegistering) return; // kayit akisi rolu kendisi ayarlar
            /* rol belgeden gelene dek misafir kabuğunun 'student'ı hesabın rolü sanılmasın (01.01.2027) */
            if (!user.isAnonymous && appState.currentUser === "Misafir Öğrenci") appState.userRole = 'guest';
            oturumBelgesiniIsle(user);
        } else {
            clearTimeout(OTURUM.z); OTURUM.uid = ''; oturumBildirimi(null);
            initAppAsGuest();
        }
    });

    /* Sayfa açılışında global/appState artık HERKESE okunmuyor (08.12.2026): içindeki öğretmen notları, hatırlatıcılar
       ve başvurular giriş yapan her kullanıcıya iniyordu. Öğretmen kendi notlarını girişte kendi kaydından alır;
       eski başvuruları yalnız yönetici okur (ozelDersYukle). */

    

} else {
    // Firebase yokken (simülasyon)
    window.addEventListener('DOMContentLoaded', () => {
        const sessionStr = localStorage.getItem('mockSession');
        if (sessionStr) {
            try {
                const session = JSON.parse(sessionStr);
                selectedRole = session.role || 'student';
                basariliGiris(session.email, session.phone, session.name);
            } catch(e) {
                initAppAsGuest();
            }
        } else {
            initAppAsGuest();
        }
    });
}

/* SAYFA YÜKLENİRKEN GİRİŞ (08.12.2026): oturum haberi sayfanın betikleri bitmeden gelebiliyor — yavaş bağlantıda
   sistem/router.js henüz inmemişken misafir açılışı «initApp is not defined» hatası veriyor, açılışın bir kısmı
   (görünüm, paketler) atlanıyordu; girişte de aynı yarış vardı. Belge hâlâ yükleniyorsa iş, bütün betikler (defer
   dahil) çalıştıktan sonraya (DOMContentLoaded) ertelenir; gelen sıra korunur, o anki rol (selectedRole) saklanır. */
function sayfaYukleniyorsaErtele(f, args) {
    if (document.readyState !== 'loading') return false;
    var rol = selectedRole, a = Array.prototype.slice.call(args || []);
    document.addEventListener('DOMContentLoaded', function () { selectedRole = rol; f.apply(null, a); }, { once: true });
    return true;
}

function initAppAsGuest() {
    if (sayfaYukleniyorsaErtele(initAppAsGuest, arguments)) return;
    try { ozelDersSifirla(); } catch (e) { }                 /* çıkışta öğretmen notları bellekte kalmaz (08.12.2026) */
    appState.currentUser = "Misafir Öğrenci";
    appState.userRole = "student";
    appState.purchasedPackages = [];
    appState.selectedOfflinePackages = [];
    appState.currentPackageId = null;
    appState.currentKazanim = 1;
    if(appState.studentProgress["self"]) {
        appState.studentProgress["self"][appState.currentUser] = {};
    }
    if (typeof window._stopMsgDot === 'function') window._stopMsgDot();
    updateHeaderUI();
    initApp();
}

let isLoginMode = true;
let selectedRole = 'student';

function setRole(role) {
    selectedRole = role;
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active-role'));
    const btn = document.getElementById('btn-' + role);
    if(btn) btn.classList.add('active-role');
    
    const switchContainer = document.getElementById('auth-switch-container');
    if (role === 'admin') {
        if (switchContainer) switchContainer.style.display = 'none';
        if (!isLoginMode) moduDegistir(); // Yöneticiler kayıt olamaz
    } else {
        if (switchContainer) switchContainer.style.display = 'block';
    }
    
    updateAuthUI();
}

function moduDegistir() {
    isLoginMode = !isLoginMode;
    updateAuthUI();
}

function updateAuthUI() {
    const isCheckout = appState.currentView === 'checkout-section';
    let titlePrefix = isCheckout ? "Satın Almak İçin " : "Sisteme ";
    const errEl = document.getElementById('hata-mesaji'); if (errEl) errEl.innerText = "";
    const setD = (id, v) => { const el = document.getElementById(id); if (el) el.style.display = v; };
    const mc = document.querySelector('.modal-content');

    if (isLoginMode) {
        document.getElementById('auth-title').innerText = titlePrefix + "Giriş Yap";
        document.getElementById('auth-action-btn').innerText = "Giriş Yap";
        document.getElementById('auth-switch-text').innerText = "Hesabınız yok mu?";
        document.getElementById('auth-switch-link').innerText = "Kayıt Ol";
        setD('re-password-group','none'); setD('phone-group','none'); setD('student-extra-group','none');
        setD('sifre-unut-satir', 'block');          /* «Şifremi unuttum» yalnız girişte (26.10.2026) */
        setD('teacher-cv-group','none'); setD('teacher-file-group','none');
        if (mc) { mc.style.maxWidth = "450px"; mc.style.width = "90%"; }
    } else {
        document.getElementById('auth-title').innerText = titlePrefix + "Kayıt Ol";
        document.getElementById('auth-action-btn').innerText = "Kayıt Ol";
        document.getElementById('auth-switch-text').innerText = "Zaten hesabınız var mı?";
        document.getElementById('auth-switch-link').innerText = "Giriş Yap";
        /* 'flex' YAPILMAZ: form-group flex satirina donunce "Sifreyi Onayla"
           yazisi kutunun yanina geciyordu. Blok kalsin ki etiket ustte,
           kutu altta dursun — ilk sifre alani gibi. */
        setD('re-password-group','block'); setD('phone-group','block'); setD('student-extra-group','flex');
        setD('sifre-unut-satir', 'none');
        setD('teacher-cv-group','none'); setD('teacher-file-group','none');
        if (mc) { mc.style.maxWidth = "450px"; mc.style.width = "90%"; }

        /* ÖĞRETMEN KODU yalnız ÖĞRENCİ kaydında sorulur; öğretmen kendi
           kaydında kendi kodunu girmez. */
        setD('ogr-kod-grup', selectedRole === 'teacher' ? 'none' : 'block');

        // Öğretmen kaydında meslek otomatik "Eğitmen" (değiştirilemez)
        const profInput = document.getElementById('student-profession');
        if (profInput) {
            if (selectedRole === 'teacher') {
                profInput.value = 'Eğitmen';
                profInput.readOnly = true;
                profInput.style.background = '#F0F4F8';
                profInput.style.color = '#16A085';
                profInput.style.fontWeight = 'bold';
            } else {
                if (profInput.value === 'Eğitmen') profInput.value = '';
                profInput.readOnly = false;
                profInput.placeholder = 'Örn: Öğrenci, Mühendis, Doktor…';   /* ÖĞRETMEN KAYIT SORUSU (09.11.2026): örnek «Öğretmen» değil */
                profInput.style.background = '';
                profInput.style.color = '';
                profInput.style.fontWeight = '';
            }
        }
    }
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.type = input.type === "password" ? "text" : "password";

    /* 04.10.2026 — göz artık emoji değil, iki duruşlu çizim. Şifre
       görünürken göz AÇIK, gizliyken KAPALI dursun diye düğmenin
       aria-pressed'i çevriliyor; CSS geçişi ona bakıyor. Düğme
       alanın hemen yanındaki .gz-tus. */
    const gorunur = input.type === "text";
    const tus = input.parentNode && input.parentNode.querySelector('.gz-tus');
    if (tus) {
        tus.setAttribute('aria-pressed', gorunur ? 'true' : 'false');
        tus.setAttribute('title', gorunur ? 'Şifreyi gizle' : 'Şifreyi göster');
        tus.setAttribute('aria-label', gorunur ? 'Şifreyi gizle' : 'Şifreyi göster');
    }
}

/* Firebase hatası → Türkçe (hesap/kayitalani.js → KidefKayit.hataMetni). Dosya
   yüklenmemişse eski ham metin. (26.10.2026: ekranda ham INVALID_LOGIN_CREDENTIALS
   JSON'u çıkıyordu.) */
function girisHataMetni(e, kip) {
    if (window.KidefKayit && KidefKayit.hataMetni) return KidefKayit.hataMetni(e, kip);
    return (kip === 'kayit' ? "Kayıt başarısız: " : "Giriş başarısız: ") + ((e && e.message) || e);
}

function authIslemi() {
    /* ÇİFT KAYIT ENGELİ (11.12.2026): kayıt sürerken «Kayıt Ol»a ya da Enter'a yeniden basmak yeni bir hesap açmasın
       (üst üste basınca aynı e-postayla birden çok hesap açılmıştı). 60 sn'den uzun süren takılma kilidi bırakır. */
    if (isRegistering && Date.now() - (window._kidefKayitBas || 0) < 60000) return;
    const email = document.getElementById('email').value.trim();
    const pass = document.getElementById('password').value;
    const errorEl = document.getElementById('hata-mesaji');
    errorEl.innerText = "";

    if (!email || !pass) {
        errorEl.innerText = "Lütfen tüm alanları doldurun.";
        return;
    }

    // E-posta hafızaya kaydedilsin (kolaylik)
    localStorage.setItem('savedEmail', email);

    if (!isFirebaseReady) {
        let users = JSON.parse(localStorage.getItem('mockUsers') || '{}');
        
        if (!isLoginMode) {
            const pass2 = document.getElementById('re-password').value;
            const phone = document.getElementById('phone').value.trim();
            if (pass !== pass2) { errorEl.innerText = "Şifreler uyuşmuyor."; return; }
            if (!phone.match(/^5[0-9]{9}$/)) { errorEl.innerText = "Lütfen 5 ile başlayan 10 haneli bir telefon numarası girin."; return; }
            if (users[email] && selectedRole !== 'teacher') { errorEl.innerText = "Bu e-posta zaten kayıtlı."; return; }
            
            if (selectedRole === 'teacher') {
                const cv = document.getElementById('teacher-cv').value.trim();
                const fileInput = document.getElementById('teacher-file');
                if (!cv || fileInput.files.length === 0) {
                    errorEl.innerText = "Lütfen CV ve belge yükleme alanlarını doldurun.";
                    return;
                }
                const fileName = fileInput.files[0].name;
                
                // Add to teacher applications
                appState.teacherApplications = appState.teacherApplications || [];
                appState.teacherApplications.push({
                    id: 'app_' + Date.now(),
                    email: email,
                    /* parola BURAYA yazılmaz: teacherApplications global/appState
                       belgesine gidiyor ve o belge girişli herkese açık. */
                    phone: "+90" + phone,
                    cv: cv,
                    documentName: fileName,
                    status: "pending",
                    date: new Date().toISOString()
                });
                saveTeachers();
                
                showCustomAlert("Öğretmen başvurunuz başarıyla alındı! CV'niz ve belgeniz incelendikten sonra size dönüş yapılacaktır.");
                closeLoginModal();
                return;
            } else if (selectedRole === 'student') {
                const sName = document.getElementById('student-name').value.trim();
                const sProf = document.getElementById('student-profession').value.trim();
                
                users[email] = { 
                    password: pass, 
                    phone: "+90" + phone, 
                    role: selectedRole,
                    name: sName || "Belirtilmedi",
                    profession: sProf || "Belirtilmedi"
                };
                localStorage.setItem('mockUsers', JSON.stringify(users));
                showCustomAlert("Kayıt başarılı! Lütfen giriş yapın.");
                isLoginMode = true;
                updateAuthUI();
                return;
            }
        } else {
            if (selectedRole === 'teacher') {
                /* ESKİ FIREBASE'SİZ ÖĞRETMEN GİRİŞİ KALDIRILDI.
                   Burası hesap/ogretmen.js'teki açık metin "password"
                   alanlarıyla eşleştirme yapıyordu; o dosya siteyle birlikte
                   herkese açık yayımlandığı için parolalar ortadaydı.
                   isFirebaseReady zaten hep true olduğundan bu dal hiç
                   çalışmıyordu — parolalar da dosyadan silindi. */
                errorEl.innerText = "Öğretmen girişi için internet bağlantısı gerekiyor. Lütfen bağlantını denetleyip yeniden dene.";
                return;
            } else {
                if (!users[email] || users[email].password !== pass) {
                    errorEl.innerText = "Kullanıcı bulunamadı veya şifre hatalı. Lütfen önce kayıt olun."; 
                    return;
                }
                basariliGiris(email, users[email] ? users[email].phone : "", users[email] ? users[email].name : "");
                return;
            }
        }
        return;
    }

    if (isLoginMode) {
        firebase.auth().signInWithEmailAndPassword(email, pass)
        .then((userCredential) => { 
            // onAuthStateChanged verileri Firestore'dan çekecek
        })
        .catch((error) => { errorEl.innerText = girisHataMetni(error, 'giris'); });
    } else {
        const pass2 = document.getElementById('re-password').value;
        const phone = document.getElementById('phone').value.trim();
        const sName = document.getElementById('student-name').value.trim();
        const sProf = document.getElementById('student-profession').value.trim();
        const sGender = document.getElementById('student-gender') ? document.getElementById('student-gender').value : '';

        if (pass !== pass2) { errorEl.innerText = "Şifreler uyuşmuyor."; return; }
        /* E-POSTA YAZIM DENETİMİ (11.12.2026): gmail.con, outlook.coö, ü/ö'lü adres… (hesap/kayitalani.js) */
        if (window.KidefKayit && KidefKayit.epostaHatasi) { const _eh = KidefKayit.epostaHatasi(email); if (_eh) { errorEl.innerText = _eh; return; } }
        if (!sName) { errorEl.innerText = "Lütfen isminizi girin."; return; }
        /* AD + SOYAD ZORUNLU (06.11.2026): öğretmen kaydında soyadsız ad durur (hesap/kayitalani.js) */
        if (window.KidefKayit && KidefKayit.adSoyadTam && KidefKayit.soyadGerekli(selectedRole === 'admin' ? 'student' : selectedRole) && !KidefKayit.adSoyadTam(sName)) {
            errorEl.innerText = KidefKayit.AD_SOYAD_HATA; return;
        }
        if (!sProf) { errorEl.innerText = "Lütfen mesleğinizi girin (zorunlu)."; return; }
        if (!/^5[0-9]{9}$/.test(phone)) { errorEl.innerText = "Geçerli bir telefon numarası girin: 5XX XXX XX XX (zorunlu)."; return; }
        if (!sGender) { errorEl.innerText = "Lütfen cinsiyetinizi seçin (zorunlu)."; return; }
        /* ÖĞRETMEN KAYIT SORUSU (09.11.2026) — bir öğretmen: "Üye olup öğretmen olmama rağmen profilimde
           öğrenci olarak görünüyorum". Öğrenci seçili ama meslek öğretmenlik gibiyse kayıttan önce sorulur
           (hesap/kayitalani.js → KidefKayit.rolSor). «Öğretmen olarak kaydol»: rol öğretmen olur, öğretmen
           soruları açılır (hesap/kayitanketi.js → KidefAnket.sec); «Öğrenciyim, devam et»: kayıt sürer. */
        if (selectedRole === 'student' && window.KidefKayit && KidefKayit.ogretmenMeslegi && KidefKayit.rolSor &&
            KidefKayit.ogretmenMeslegi(sProf) && KidefKayit._ogrenciOnay !== KidefKayit.meslekAnahtar(sProf)) {
            KidefKayit.rolSor(errorEl, sProf, function () {
                if (window.KidefAnket && KidefAnket.sec) KidefAnket.sec('teacher'); else setRole('teacher');
            }, function () {
                KidefKayit._ogrenciOnay = KidefKayit.meslekAnahtar(sProf);
                authIslemi();
            });
            return;
        }

        const regRole = (selectedRole === 'admin' ? 'student' : selectedRole);
        /* İKİNCİ KAYIT UYARISI (04.12.2026) — yönetici: "bi kere kayıt olmak için bilgilerini gönderen bir öğretmen,
           tekrar kaydolmaya çalışınca bi uyarı verilsin". Bu tarayıcıda başka e-postalı öğretmen hesabı varsa kayıt
           durur: «Bu hesapla giriş yap» ya da «Başka bir öğretmenim, yeni kayıt» (hesap/kayitalani.js). */
        if (regRole === 'teacher' && window.KidefKayit && KidefKayit.ikinciKayitBak && KidefKayit.ikinciKayitSor) {
            const _ik = KidefKayit.ikinciKayitBak(email);
            if (_ik && KidefKayit.ikinciKayitSor(errorEl, _ik, email, ikinciKayitGiris, function () { authIslemi(); })) return;
        }
        isRegistering = true;
        window._kidefKayitBas = Date.now();                     /* ÇİFT KAYIT ENGELİ (11.12.2026) */
        firebase.auth().createUserWithEmailAndPassword(email, pass)
        .then((userCredential) => {
            // Firestore'a kaydet
            /* BELGE BİÇİMİ TEK YERDE: hesap/kayitalani.js.
               Kayıt formu artık iki ekranda açılıyor (burası ve bilgi
               yarışmasındaki yerinde panel — hesap/biygiris.js); ikisi de
               kullanicilar/{uid} belgesini aynı biçimde yazmalı, yoksa
               Firestore kuralı reddediyor (öğretmen kaydında
               ogretmenOnay:'bekliyor' zorunlu). Dosya yüklenmemişse eski
               satır içi biçim yedek olarak duruyor. */
            var _kayit;
            if (window.KidefKayit && window.KidefKayit.belge) {
                _kayit = window.KidefKayit.belge({
                    email: email, ad: sName, meslek: sProf,
                    cinsiyet: sGender, tel: phone
                }, regRole);
            } else {
                _kayit = {
                    email: email,
                    role: regRole,
                    /* Baş harf düzeltmesi (06.10.2026): asıl yer
                       hesap/kayitalani.js; o dosya yüklenmediyse burada da
                       uygulanır, iki yol aynı adı yazsın. */
                    name: ((window.KidefKayit && KidefKayit.adDuzelt)
                            ? KidefKayit.adDuzelt(sName) : sName) || "Belirtilmedi",
                    meslek: sProf || "",
                    cinsiyet: sGender || "",
                    phone: phone ? ("+90" + phone) : "",
                    packages: [],
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                };
                if (regRole === 'teacher') {
                    _kayit.ogretmenOnay = 'bekliyor';
                    _kayit.onayIstekTarihi = firebase.firestore.FieldValue.serverTimestamp();
                }
                /* Kayit anketi (27.09.2026) - kayitalani.js yuklenmediyse burada. */
                try {
                    var _ank2 = (window.KidefAnket && window.KidefAnket.belgeAlani)
                        ? window.KidefAnket.belgeAlani(regRole) : null;
                    if (_ank2) _kayit.anket = _ank2;
                } catch (e) { }
            }
            return db.collection('kullanicilar').doc(userCredential.user.uid).set(_kayit)
                .then(() => kayitBelgesiYazildi(userCredential.user, _kayit));
        })
        .catch((error) => {
            /* VAR OLAN HESAP (26.10.2026) — yönetici: "bi öğrenciyi yönetici öğretmenler
               kısmından silince tekrar kayıt olduğunda … öğretmenler kısmında görelim,
               onaylayabilelim". Panel belgeyi siler, kimlik hesabı kalır; aynı e-postayla
               yeniden kayıtta Firebase "e-posta kullanımda" der ve belge hiç yazılmazdı.
               Şimdi: aynı şifreyle girilir, belge yoksa kayıt belgesi yazılır (öğretmen
               onay kuyruğuna düşer); belge varsa kişi zaten kayıtlıdır, giriş yapılmış olur.
               (hesap/kayitalani.js → KidefKayit.varOlanHesap) */
            if (window.KidefKayit && KidefKayit.hesapZatenVarMi && KidefKayit.hesapZatenVarMi(error)) {
                KidefKayit.varOlanHesap({ email: email, pass: pass, ad: sName, meslek: sProf, tel: phone, cinsiyet: sGender }, regRole)
                    .then((s) => {
                        if (s.durum === 'yazildi') { kayitBelgesiYazildi(s.user, s.belge); return; }
                        isRegistering = false;
                        /* İKİNCİ KAYIT UYARISI (04.12.2026): onay bekleyen öğretmene "kaydın zaten alınmış" */
                        showCustomAlert((window.KidefKayit && KidefKayit.zatenKayitliMetni)
                            ? KidefKayit.zatenKayitliMetni(s.belge) : "Bu e-posta ile zaten kayıtlısın; giriş yapıldı.");
                        if (typeof window.kidefOturumBelgesiniIsle === 'function') window.kidefOturumBelgesiniIsle(s.user);
                    })
                    .catch((e2) => { isRegistering = false; errorEl.innerText = girisHataMetni(e2, 'kayit'); });
                return;
            }
            isRegistering = false; errorEl.innerText = girisHataMetni(error, 'kayit');
        });
    }
}


/* İKİNCİ KAYIT UYARISI (04.12.2026): «Bu hesapla giriş yap» — giriş ekranına geçer, önceki hesabın e-postası
   yazılı gelir, imleç şifrede (giriş ekranı hesap/kayitanketi.js'te ~220 ms sonra açılıyor). */
function ikinciKayitGiris(b) {
    try {
        if (!isLoginMode) { if (typeof window.moduDegistir === 'function') window.moduDegistir(); else moduDegistir(); }
        var em = document.getElementById('email');
        if (em && b && b.e) { em.value = b.e; try { em.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) { } }
        var pw = document.getElementById('password');
        if (pw) pw.value = '';
        setTimeout(function () { var p2 = document.getElementById('password'); if (p2) { try { p2.focus(); } catch (x) { } } }, 280);
    } catch (e) { }
}

// YÖNETİCİ her zaman TÜM paketleri (çevrimdışı + online) satın almış sayılır.
// Paket verisi geç yüklense bile render sırasında tekrar çağrılarak garanti altına alınır.
function grantAdminAllPackages() {
    if (appState.userRole !== 'admin') return;
    var ids = [];
    (appState.packages || []).forEach(function(p){ if (p && p.id != null) ids.push(p.id); });
    (appState.onlinePackages || []).forEach(function(p){ if (p && p.id != null) ids.push(p.id); });
    appState.purchasedPackages = ids;
}
window.grantAdminAllPackages = grantAdminAllPackages;

/* KAYIT BELGESİ YAZILDI (26.10.2026): yeni hesap, var olan hesaba yeniden kayıt
   (KidefKayit.varOlanHesap) ya da «Kaydını tamamla» penceresi (hesap/kayittamamla.js) —
   üçü de buradan geçer: öğretmen kodu, mesaj, rol önbelleği, erişim perdesi, oturum.
   Eskiden authIslemi'nin içindeydi. */
function kayitBelgesiYazildi(user, _kayit) {
    _kayit = _kayit || {};
    const regRole = (_kayit.role === 'teacher') ? 'teacher' : 'student';
    const sName = (_kayit.name && _kayit.name !== "Belirtilmedi") ? _kayit.name : "";
    const tel = _kayit.phone || "";
    // Yaris onleme: dokuman yazildiktan sonra dogru rolle girisi tamamla
    /* Kayit formunda ogretmen kodu girildiyse sakla:
       giris tamamlaninca ogrencihesap.js otomatik istek gonderir. */
    try {
        var tkEl = document.getElementById('student-teacher-code');
        var tkod = tkEl ? tkEl.value.trim() : '';
        if (regRole === 'student' && tkod) localStorage.setItem('oh_beklenen_kod', tkod);
    } catch (e) { }
    showCustomAlert(regRole === 'teacher'
        ? "Kaydın alındı. Öğretmen hesapları yönetici onayından sonra açılıyor; onaylandığında siteyi kullanabileceksin."
        : "Kayıt başarılı!");
    /* ÖĞRETMEN KAYIT SORUSU (09.11.2026): rol taslağı silinir; bu tarayıcıdaki sonraki kayıt rol sorusunu
       yeniden görür (hesap/kayitanketi.js). Eskiden taslak süresizdi, sonraki kişi önceki rolle kaydoluyordu. */
    try { if (window.KidefAnket && KidefAnket.temizle) KidefAnket.temizle(); } catch (e) { }
    /* ÖĞRETMEN ONAYI (18.10.2026): yeni öğretmen kaydında onay
       perdesi, giriş tamamlanmadan önce iner; önbellek de bu
       hesabın onay durumunu bilir. */
    try {
        if (window.KidefRol) KidefRol.onbellekYaz(user.uid, {
            rol: regRole, ogretmen: regRole === 'teacher', isim: sName || '',
            onay: _kayit.ogretmenOnay || ''
        });
        if (window.KidefErisim && KidefErisim.belgeGeldi) KidefErisim.belgeGeldi(user, _kayit);
        if (window.KidefKayit && KidefKayit.ogtHatirla) KidefKayit.ogtHatirla(user, _kayit);    /* İKİNCİ KAYIT UYARISI (04.12.2026) */
    } catch (e) { }
    selectedRole = regRole;
    isRegistering = false;
    /* PROFİL EKSİK BİLGİ (09.11.2026): kayıtta verilen cinsiyet ve meslek bu oturumun profiline de yazılır. Eskiden
       yalnız sonraki girişte belgeden okunuyordu → kayıttan hemen sonra (yeni öğrenci ya da onaylanan öğretmen,
       aynı oturumda) profil «cinsiyet/meslek eksik» diyordu. */
    try { appState.currentUserGender = _kayit.cinsiyet || ''; appState.currentUserMeslek = _kayit.meslek || _kayit.profession || ''; } catch (e) { }
    basariliGiris(user.email || _kayit.email || "", tel, sName || "");
}
window.kidefKayitBelgesiYazildi = kayitBelgesiYazildi;

function basariliGiris(userEmail, userPhone = "", userName = "") {
    if (sayfaYukleniyorsaErtele(basariliGiris, arguments)) return;      /* 08.12.2026 — açıklama initAppAsGuest'in üstünde */
    appState.currentUser = userEmail;
    appState.currentUserPhone = userPhone;
    appState.currentUserName = userName;
    appState.userRole = selectedRole;
    
    if (!isFirebaseReady || selectedRole === 'admin') {
        localStorage.setItem('mockSession', JSON.stringify({ email: userEmail, phone: userPhone, name: userName, role: selectedRole }));
    }

    if (!isFirebaseReady) {
        // Eğer öğrenci giriş yapıyorsa (Firebase yokken) verilerini yükle
        if (selectedRole === 'student') {
            let users = JSON.parse(localStorage.getItem('mockUsers') || '{}');
            if (users[userEmail]) {
                appState.purchasedPackages = users[userEmail].purchasedPackages || [];
                if (!appState.studentProgress["self"]) appState.studentProgress["self"] = {};
                appState.studentProgress["self"][userEmail] = users[userEmail].progress || {};
            }
        }
    }

    // YÖNETİCİ MODU (FIREBASE OLSUN VEYA OLMASIN): Tüm paketlere test amaçlı erişim sağla
    if (selectedRole === 'admin') {
        grantAdminAllPackages();
        if (!appState.studentProgress["self"]) appState.studentProgress["self"] = {};
        appState.studentProgress["self"][userEmail] = {};
    }
    
    // Modal varsa kapat
    const modal = document.getElementById('login-modal');
    if(modal) modal.style.display = 'none';

    updateHeaderUI();

    // Eğer Checkout sayfasındaysa Checkout görünümünü güncelle
    if (appState.currentView === 'checkout-section') {
        renderCheckoutAuthView();
    } else {
        initApp();
    }
}

/* ======================================================================
   ÇIKIŞ ONAYI  —  başlıktaki çıkış tuşu buraya bağlıdır.
   ----------------------------------------------------------------------
   Öğrenci/öğretmen/yönetici tek dokunuşla oturumunu kaybetmesin diye
   önce "emin misiniz?" sorulur. Onay penceresi sitenin kendi llOnay
   modalıdır (listelerim.js); o yüklenmemişse tarayıcının confirm'ine
   düşülür — hiçbir durumda sorulmadan çıkılmaz.

   DİKKAT: cikisYap() SORMADAN çıkar; router.js canlı derse davetle
   girilince öğretmeni programla düşürmek için onu çağırıyor. Soru
   yalnız KULLANICI tuşa bastığında sorulmalı, o yüzden ayrı fonksiyon.
   ====================================================================== */
function cikisOnayla() {
    var misafir = false;
    try { misafir = (typeof appState !== 'undefined' && appState.currentUser === "Misafir Öğrenci"); } catch (e) { }
    if (misafir) { cikisYap(); return; }   /* misafirin kaybedecek oturumu yok */

    var rol = '';
    try { rol = (typeof appState !== 'undefined' && appState.userRole) || ''; } catch (e) { }
    var rolAdi = rol === 'admin' ? 'Yönetici' : (rol === 'teacher' ? 'Öğretmen' : 'Öğrenci');
    var kisi = '';
    try {
        var a = (typeof appState !== 'undefined') ? appState : {};
        kisi = (a.currentUserName && a.currentUserName !== 'Öğrenci' && a.currentUserName !== 'Belirtilmedi')
            ? a.currentUserName : (a.currentUser || '');
    } catch (e) { }

    var mesaj = rolAdi + ' oturumunu kapatıyorsunuz' + (kisi ? ' (' + kisi + ')' : '') + '.\n' +
        'Çıkınca misafir görünümüne dönersiniz; kayıtlı bilgileriniz silinmez.\n\n' +
        'Çıkış yapmak istediğinize emin misiniz?';

    if (typeof window.llOnay === 'function') {
        window.llOnay(mesaj, cikisYap, { baslik: '⚠️ Emin misiniz?', evet: 'Çıkış Yap' });
        return;
    }
    if (window.confirm(mesaj)) cikisYap();
}

function cikisYap() {
    window._llLoadedUid = null; // Listelerim'i yeni oturumda tazele
    localStorage.removeItem('mockSession');
    if (isFirebaseReady) {
        /* bu telefon hesabın bildirimlerinden çıkar (sistem/bildirim.js) */
        (window.KidefBildirim ? KidefBildirim.cikis() : Promise.resolve()).then(() => firebase.auth().signOut()).then(() => {
            initAppAsGuest();
        }).catch((error) => { console.error("Çıkış hatası:", error); });
    } else {
        initAppAsGuest();
    }
}

function updateHeaderUI() {
    const isGuest = appState.currentUser === "Misafir Öğrenci";
    let roleText = isGuest ? "" : (appState.userRole === 'admin' ? 'Yönetici: ' : (appState.userRole === 'teacher' ? 'Öğretmen: ' : 'Öğrenci: '));
    const userInfoEl = document.getElementById('user-info');
    
    if (isGuest) {
        userInfoEl.style.display = 'none';
        userInfoEl.innerText = '';
    } else {
        userInfoEl.style.display = 'flex';
        const _dispName = (appState.currentUserName && appState.currentUserName !== "Öğrenci" && appState.currentUserName !== "Belirtilmedi") ? appState.currentUserName : (appState.currentUser || "");
        /* Baslikta AD-SOYADIN BAS HARFLERI + rol emojisi gorunur:
           yuvarlak rozette bas harfler (orn. GD), kosesinde rolu anlatan
           kucuk emoji (yonetici 😎, ogretmen 🧑‍🏫, ogrenci 🎓 — cinsiyete gore).
           Tek kelime/e-posta ise ilk iki harf alinir. Tam ad fare ipucunda.  */
        var _g = appState.currentUserGender;
        const _rolEmoji = (appState.userRole === 'admin') ? '😎'
            : (appState.userRole === 'teacher') ? (_g === 'kadin' ? '👩‍🏫' : (_g === 'erkek' ? '👨‍🏫' : '🧑‍🏫'))
            : (_g === 'kadin' ? '👩‍🎓' : (_g === 'erkek' ? '👨‍🎓' : '🎓'));
        var _parcalar = String(_dispName).trim().split(/\s+/).filter(Boolean);
        var _bas = '';
        if (_parcalar.length >= 2) _bas = _parcalar[0].charAt(0) + _parcalar[_parcalar.length - 1].charAt(0);
        else if (_parcalar.length === 1) _bas = _parcalar[0].slice(0, 2);
        try { _bas = _bas.toLocaleUpperCase('tr-TR'); } catch (e) { _bas = _bas.toUpperCase(); }
        /* Ogretmen/yoneticide bu tus once SINIF LISTESINE goturur (ikinci
           basis profili acar); ipucu da bunu soylesin ki tus aranmasin. */
        userInfoEl.title = (appState.userRole === 'teacher' || appState.userRole === 'admin')
            ? (roleText + _dispName + ' — Listelerim (tekrar bas: profilim)')
            : (roleText + _dispName);
        userInfoEl.innerHTML =
            '<span class="uinfo-avatar" style="position:relative; display:inline-flex; align-items:center; justify-content:center;' +
            ' width:36px; height:36px; border-radius:50%; background:rgba(255,255,255,0.2);' +
            ' border:2px solid rgba(255,255,255,0.85); color:#fff; font-weight:800; font-size:0.92rem;' +
            ' letter-spacing:0.5px; user-select:none;">' + _bas +
            '<span style="position:absolute; right:-7px; bottom:-7px; font-size:15px; line-height:1;' +
            ' filter:drop-shadow(0 1px 2px rgba(0,0,0,0.35)); pointer-events:none;">' + _rolEmoji + '</span></span>';
        if (window.KidefProfilGorsel) KidefProfilGorsel.yenile();
    }
    
    document.getElementById('logout-btn').style.display = isGuest ? 'none' : 'inline-block';

    /* Basliktaki OKUL tusu: yalniz ogretmen/yonetici gorur. Sitenin her
       yerinden ayni pencereyi acar (llOkulPopupAc) — sinif adi rozeti ve
       sekme cubugundaki tusla birebir ayni icerik. */
    try {
        var _okulBtn = document.getElementById('header-okul-btn');
        if (_okulBtn) {
            var _ogrMi = !isGuest && (appState.userRole === 'teacher' || appState.userRole === 'admin');
            _okulBtn.classList.toggle('gor', !!_ogrMi);
            /* SINIF VERISINI ONDEN ISIT: ogretmen giris yapar yapmaz sinif
               listeleri arka planda yuklenir. Eskiden veri yalnizca
               Listelerim'e (ya da profile) ugraninca geliyordu; bu yuzden
               basliktaki okul tusuna ILK basista pencere bos aciliyor,
               ogretmen "once profile girmem lazim" saniyordu. */
            if (_ogrMi && !window._llVeriIsindi) {
                window._llVeriIsindi = true;
                setTimeout(function () {
                    try { if (typeof initListelerim === 'function') initListelerim(); } catch (e) { }
                }, 400);
            }
        }
    } catch (e) { }
    
    // Eğer Header'da giriş butonu koymak isterseniz
    const headerLoginBtn = document.getElementById('header-login-btn');
    if(headerLoginBtn) headerLoginBtn.style.display = isGuest ? 'inline-block' : 'none';

    // Öğrenci profili butonu
    const profileBtn = document.getElementById('nav-student-profile');
    if (profileBtn) {
        profileBtn.style.display = (!isGuest && (appState.userRole === 'student' || appState.userRole === 'admin')) ? 'inline-block' : 'none';
    }

    // Yonetici degilse yan paneli kaldir
    if (typeof hideAdminDock === 'function' && appState.userRole !== 'admin') hideAdminDock();

    // Aktif ders kontrolünü tetikle
    checkActiveLessonStatus();

    // Mesaj bildirimi (yeşil nokta) kontrolü — girişte hemen bak
    // Mesaj bildirimi: gercek zamanli dinleyiciyi baslat (rol artik yuklu)
    if (typeof window._refreshMsgDot === 'function') window._refreshMsgDot();
    else if (typeof checkUnreadMessages === 'function') setTimeout(checkUnreadMessages, 800);

    // Müfredat (kazanimData) düzenlemelerini Firestore'dan yükle ve tabanın üstüne bindir
    if (typeof loadMufredat === 'function') loadMufredat();
    if (typeof loadTeacherSchedules === 'function') loadTeacherSchedules();
}

function checkActiveLessonStatus() {
    const interactiveSection = document.getElementById('interactive-class-section');
    if (!interactiveSection) return;

    if (appState.currentUser === "Misafir Öğrenci") {
        interactiveSection.style.display = 'none';
        return;
    }

    if (appState.userRole === 'admin' || appState.userRole === 'teacher') {
        interactiveSection.style.display = 'block';
        const infoEl = document.getElementById('interactive-class-info');
        if(infoEl) infoEl.innerText = "Yönetici / Öğretmen Modu - Ders Ekranı her zaman açık.";
        return;
    }

    const now = new Date();
    const currentTotalM = now.getHours() * 60 + now.getMinutes();
    const dayMap = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
    const currentDayStr = dayMap[now.getDay()];

    let hasActiveLesson = false;
    let upcomingTimeStr = "";
    
    const studentLessons = appState.approvedLessons.filter(l => l.studentEmail === appState.currentUser);
    
    for (let lesson of studentLessons) {
        for (let slot of lesson.slots) {
            const parts = slot.split(' ');
            if (parts.length < 2) continue;
            
            const slotDay = parts[0];
            const slotTime = parts[1];
            
            if (slotDay !== currentDayStr) continue;

            const startH = parseInt(slotTime.split(':')[0]);
            const startM = parseInt(slotTime.split(':')[1]);
            const startTotalM = startH * 60 + startM;
            const endTotalM = startTotalM + 40;
            
            if (currentTotalM >= startTotalM - 5 && currentTotalM <= endTotalM) {
                hasActiveLesson = true;
                upcomingTimeStr = slotTime;
                break;
            }
        }
        if (hasActiveLesson) break;
    }

    if (hasActiveLesson) {
        interactiveSection.style.display = 'block';
        const infoEl = document.getElementById('interactive-class-info');
        if(infoEl) infoEl.innerText = `Bugün saat ${upcomingTimeStr} dersiniz için sınıf aktiftir. Derse katılabilirsiniz!`;
    } else {
        interactiveSection.style.display = 'none';
        // Ekran açıksa da kapat
        const videoCont = document.getElementById('lesson-video-container');
        const joinCont = document.getElementById('join-lesson-container');
        if(videoCont) videoCont.style.display = 'none';
        if(joinCont) joinCont.style.display = 'block';
    }
}

// Her 30 saniyede bir ders durumunu kontrol et
setInterval(checkActiveLessonStatus, 30000);

function showLoginModal() {
    const modal = document.getElementById('login-modal');
    if(modal) {
        // Formu temizle ve autofill
        prefillEmail();
        document.getElementById('password').value = "";
        const rep = document.getElementById('re-password');
        if(rep) rep.value = "";
        document.getElementById('hata-mesaji').innerText = "";
        modal.style.display = 'flex';
    }
}

function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    if(modal) modal.style.display = 'none';
}

function prefillEmail() {
    const saved = localStorage.getItem('savedEmail');
    if(saved) {
        document.getElementById('email').value = saved;
    }
}



// Birlesik sayfa (index kart menusu) icin: hub'in openLoginModal cagrisini kurslar auth'una bagla
if (typeof window.openLoginModal !== 'function') {
    window.openLoginModal = function() { if (typeof showLoginModal === 'function') showLoginModal(); };
}