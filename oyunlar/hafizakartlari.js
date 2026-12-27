/* ÇOK DİLLİ SİTE (15.10.2026) — kodun yazdığı yazılar seçilen dilde.
   Yazı sistem/dil.js sözlüğünden gelir; dil Türkçeyse, sözlük henüz
   yüklenmemişse ya da çeviri yoksa Türkçesi kalır.
     kdMetin(anahtar, türkçe, {ad: değer})  yazıyı verir, {…} yerlerini doldurur
     kdYaz(öğe, anahtar, türkçe, {…})        öğeye anahtarıyla yazar; sözlük sonradan
                                             yüklense de dil değişse de yazı döner
     kdIsaretli(anahtar, türkçe)             innerHTML içine konacak işaretli <span>
     kdSerbest(öğe)                          öğenin işaretini kaldırır (kod oraya her
                                             an başka yazı yazıyorsa)
     kdDil()                                 sayfanın o anki dili */
function kdDoldur(m, yer) {
    if (!yer || m == null) return m;
    return String(m).replace(/\{([A-Za-z0-9_]+)\}/g, function (t, ad) {
        return Object.prototype.hasOwnProperty.call(yer, ad) ? String(yer[ad]) : t;
    });
}
function kdMetin(k, tr, yer) {
    var m = (window.KidefDil && window.KidefDil.metin) ? window.KidefDil.metin(k, tr) : tr;
    return kdDoldur(m, yer);
}
function kdYaz(el, k, tr, yer) {
    if (!el) return;
    if (window.KidefDil && window.KidefDil.yaz) { window.KidefDil.yaz(el, k, tr, yer); return; }
    el.setAttribute('data-i18n', k);
    el.setAttribute('data-i18n-tr', tr);
    if (yer) el.setAttribute('data-i18n-yer', JSON.stringify(yer)); else el.removeAttribute('data-i18n-yer');
    el.textContent = kdDoldur(tr, yer);
}
function kdIsaretli(k, tr) {
    var e = function (x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    return '<span data-i18n="' + k + '" data-i18n-tr="' + e(tr) + '">' + e(kdMetin(k, tr)) + '</span>';
}
function kdSerbest(el) {
    if (el && el.removeAttribute) el.removeAttribute('data-i18n');
    return el;
}
function kdDil() {
    return document.documentElement.getAttribute('lang') || 'tr';
}

// Konu bazlı veri yapısı (Buraya sürekli yeni veri ekleyebilirsiniz)
const topics = {
    // --- 9. SINIF KONULARI ---
    selamlasma: {
        title: "Selamlaşma",
        icon: "👋",
        words: [
            { tr: "Selam üzerinize olsun!", ar: "السَّلام عَلَيْكُمْ" },
            { tr: "Selam sizin de üzerinize olsun!", ar: "وَعَلَيْكُم السَّلام" },
            { tr: "Hayırlı Sabahlar", ar: "صَباح الخَيْر" },
            { tr: "Günaydın", ar: "صَباح النّور" },
            { tr: "Hayırlı akşamlar", ar: "مَساء الخَيْر" },
            { tr: "Nurlu akşamlar", ar: "مَساء النّور" },
            { tr: "Merhaba!", ar: "مَرْحَبًا" },
            { tr: "Hoş geldiniz!", ar: "أَهْلًا وَسَهْلًا" },
            { tr: "Hoş bulduk!", ar: "أَهْلًا بِك" },
            { tr: "Nasılsın?", ar: "كَيْف حالُك؟" },
            { tr: "İyiyim!", ar: "أَنا بِخَيْر" },
            { tr: "Görüşmek üzere!", ar: "إِلى اللِّقاء" },
            { tr: "Hoşça kal", ar: "مَع السَّلامَة" },
            { tr: "Allah’a emanet ol", ar: "في أَمان الّٰلهِ" },
            { tr: "Oku!", ar: "اِقْرَأْ" },
            { tr: "Yaz!", ar: "اُكْتُبْ" },
            { tr: "Tekrar et!", ar: "أَعِدْ" },
            { tr: "Dinle!", ar: "اِسْتَمِعْ" }
        ]
    },
    tanisma: {
        title: "Tanışma",
        icon: "🤝",
        words: [
            { tr: "Erkek öğrenci", ar: "طالِب" },
            { tr: "Erkek öğretmen", ar: "مُدَرِّس" },
            { tr: "Erkek arkadaş", ar: "صَديق" },
            { tr: "O (erkek)", ar: "هُوَ" },
            { tr: "O (kadın)", ar: "هِيَ" },
            { tr: "Sen (erkek)", ar: "أَنْتَ" },
            { tr: "Ben", ar: "أَنا" },
            { tr: "Adın ne?", ar: "ما اسْمُك؟" },
            { tr: "Benim adım", ar: "اِسْمي" },
            { tr: "Nereli?", ar: "مِن أَيْن؟" },
            { tr: "Evet", ar: "نَعَم" },
            { tr: "Hayır", ar: "لا" },
            { tr: "Konuş", ar: "تَكَلَّمْ" },
            { tr: "Sus", ar: "اُسْكُتْ" },
            { tr: "Gel", ar: "تَعالَ" },
            { tr: "Git", ar: "اِذْهَبْ" },
            { tr: "Tanıştığıma memnun oldum", ar: "تَشَرَّفْتُ" },
            { tr: "Memnun oldum", ar: "فُرْصَة سَعيدَة" },
            { tr: "Teşekkür ederim", ar: "شُكْرًا" },
            { tr: "Rica ederim", ar: "عَفْوًا" }
        ]
    },
    sinif_esyaları: {
        title: "Sınıf Eşyaları",
        icon: "🎒",
        words: [
            { tr: "Okul", ar: "مَدْرَسَة" },
            { tr: "Sınıf", ar: "صَفّ" },
            { tr: "Kitap", ar: "كِتاب" },
            { tr: "Defter", ar: "دَفْتَر" },
            { tr: "Kalem", ar: "قَلَم" },
            { tr: "Tahta", ar: "سَبّورة" },
            { tr: "Sandalye", ar: "كُرْسِيّ" },
            { tr: "Masa", ar: "مَكْتَب" },
            { tr: "Silgi", ar: "مِمْحاة" },
            { tr: "Cetvel", ar: "مِسْطَرَة" },
            { tr: "Çanta", ar: "حَقيبَة" },
            { tr: "Kapı", ar: "باب" },
            { tr: "Pencere", ar: "نافِذَة" }
        ]
    },
    yonler_eylemler: {
        title: "Yönler ve Eylemler",
        icon: "📍",
        words: [
            { tr: "Nerede?", ar: "أَيْن؟" },
            { tr: "Burada", ar: "هُنا" },
            { tr: "Orada", ar: "هُناك" },
            { tr: "Üstünde", ar: "عَلى" },
            { tr: "Altında", ar: "تَحْت" },
            { tr: "Önünde", ar: "أَمام" },
            { tr: "Arkasında", ar: "خَلْفَ" },
            { tr: "Üzerinde", ar: "فَوْقَ" },
            { tr: "Yanında", ar: "جانِبَ" },
            { tr: "İçinde", ar: "في" },
            { tr: "Dışında", ar: "خارِجَ" },
            { tr: "Kitabı aç", ar: "اِفْتَح" },
            { tr: "Otur", ar: "اِجْلِسْ" },
            { tr: "Sınıfa gir", ar: "اُدْخُلِ الصَّفَّ" }
        ]
    },
    evdeyim: {
        title: "Evdeyim",
        icon: "🏠",
        words: [
            { tr: "Ev", ar: "بَيْت" },
            { tr: "Oda", ar: "غُرْفَة" },
            { tr: "Yatak odası", ar: "غُرْفَة النَّوْم" },
            { tr: "Oturma odası", ar: "غُرْفَة جُلوس" },
            { tr: "Mutfak", ar: "مَطْبَخ" },
            { tr: "Banyo", ar: "حَمّام" },
            { tr: "Yatak", ar: "سَرير" },
            { tr: "Masa", ar: "طاوِلَة" },
            { tr: "Sandalye", ar: "كُرْسِيّ" },
            { tr: "Televizyon", ar: "تِلْفاز" },
            { tr: "Buzdolabı", ar: "ثَلّاجة" },
            { tr: "Fırın", ar: "فُرْن" },
            { tr: "Halı", ar: "سَجّادَة" },
            { tr: "Telefon", ar: "هَاتِف" },
            { tr: "Lamba", ar: "مِصْباح" }
        ]
    },
    odamda: {
        title: "Odamda",
        icon: "🛏️",
        words: [
            { tr: "Odam", ar: "غُرْفَتي" },
            { tr: "Yatak", ar: "سَرير" },
            { tr: "Çalışma masası", ar: "مَكْتَب" },
            { tr: "Sandalye", ar: "كُرْسِيّ" },
            { tr: "Perde", ar: "سِتارَة" },
            { tr: "Lamba", ar: "مِصْباح" },
            { tr: "Ayna", ar: "مِرْآة" },
            { tr: "Halı", ar: "سَجّادَة" },
            { tr: "Dolap", ar: "دُولاب" },
            { tr: "Temiz", ar: "نَظيف" },
            { tr: "Düzenli", ar: "مُرَتَّب" },
            { tr: "Kirli", ar: "وَسِخ" },
            { tr: "Temizliyor", ar: "يُنَظِّفُ" },
            { tr: "Düzenliyor", ar: "يُرَتِّبُ" }
        ]
    },
    gunluk_rutin: {
        title: "Günlük Rutin",
        icon: "📅",
        words: [
            { tr: "Erken uyanıyorum", ar: "أَسْتَيْقِظُ مُبَكِّرًا" },
            { tr: "Okula gidiyorum", ar: "أَذْهَبُ إِلى المَدْرَسَة" },
            { tr: "Öğle namazı kılıyorum", ar: "أُصَلّي صَلاة الظُّهْر" },
            { tr: "Ailemle öğle yemeği yiyorum", ar: "أَتَغَدّى مَع أُسْرَتي" },
            { tr: "Derslerimi okuyorum", ar: "أَقْرَأُ دُروسي" },
            { tr: "Ödev yazıyorum", ar: "أَكْتُبُ واجِباتي" },
            { tr: "Bahçede oynuyorum", ar: "أَلْعَبُ في السّاحَة" },
            { tr: "Anneme yardım ediyorum", ar: "أُساعِدُ أُمّي" },
            { tr: "Dedemi ziyaret ediyorum", ar: "أَزورُ جَدّي" },
            { tr: "Camiye gidiyorum", ar: "أَذْهَبُ إِلى المَسْجِد" },
            { tr: "Yatağımı düzeltiyorum", ar: "أُرَتِّبُ سَريري" },
            { tr: "Odamı temizliyorum", ar: "أُنَظِّفُ غُرْفَتي" },
            { tr: "Derslerimi tekrar ediyorum", ar: "أُراجِعُ دُروسي" },
            { tr: "Geç yatıyorum", ar: "أَنامُ مُتَأَخِّرًا" }
        ]
    },

    // --- 10. SINIF KONULARI ---
    guzel_davranislar: {
        title: "Güzel Davranışlar",
        icon: "✨",
        words: [
            { tr: "Doğruluk", ar: "صِدْق" },
            { tr: "Güvenilirlik", ar: "أَمانَة" },
            { tr: "Samimiyet", ar: "إِخْلاص" },
            { tr: "Yardımlaşma", ar: "تَعاوُن" },
            { tr: "Saygı", ar: "اِحْتِرام" },
            { tr: "Sevgi", ar: "مَحَبَّة" },
            { tr: "Teşekkür", ar: "شُكْر" },
            { tr: "Özür dileme", ar: "الاعْتِذار" },
            { tr: "Merhamet", ar: "رَحْمَة" },
            { tr: "Sabır", ar: "صَبْر" },
            { tr: "Adalet", ar: "عَدْل" },
            { tr: "Alçakgönüllülük", ar: "تَواضُع" },
            { tr: "Yardım ediyor", ar: "يُساعِدُ" },
            { tr: "Seviyor", ar: "يُحِبُّ" },
            { tr: "Gülümsüyor", ar: "يَبْتَسِمُ" }
        ]
    },
    mutlu_aile: {
        title: "Mutlu Aile",
        icon: "👨‍👩‍👧‍👦",
        words: [
            { tr: "Aile", ar: "أُسْرَة" },
            { tr: "Baba", ar: "أَب" },
            { tr: "Anne", ar: "أُمّ" },
            { tr: "Erkek kardeş", ar: "أَخ" },
            { tr: "Kız kardeş", ar: "أُخْت" },
            { tr: "Dede", ar: "جَدّ" },
            { tr: "Nine", ar: "جَدَّة" },
            { tr: "Amca", ar: "عَمّ" },
            { tr: "Hala", ar: "عَمَّة" },
            { tr: "Dayı", ar: "خال" },
            { tr: "Teyze", ar: "خالَة" },
            { tr: "Akrabalar", ar: "أَقارِب" },
            { tr: "Akrabaları ziyaret ediyor", ar: "يَزورُ الأَقارِب" },
            { tr: "Büyüklere saygı gösteriyor", ar: "يَحْتَرِمُ الكِبار" },
            { tr: "Küçüklere merhamet ediyor", ar: "يَرْحَمُ الصِّغار" }
        ]
    },
    hobilerim: {
        title: "Hobilerim",
        icon: "🎨",
        words: [
            { tr: "Okuma", ar: "قِراءَة" },
            { tr: "Yazma", ar: "كِتابَة" },
            { tr: "Resim yapma", ar: "رَسْم" },
            { tr: "Yemek pişirme", ar: "طَبْخ" },
            { tr: "Fotoğrafçılık", ar: "تَصْوير" },
            { tr: "Spor", ar: "رِياضَة" },
            { tr: "Futbol", ar: "كُرَة القَدَم" },
            { tr: "Basketbol", ar: "كُرَة السَّلَّة" },
            { tr: "Seyahat", ar: "سَفَر" },
            { tr: "Doğa", ar: "طَبيعَة" },
            { tr: "Filmler", ar: "أَفْلام" },
            { tr: "Müzik", ar: "موسيقى" },
            { tr: "Kütüphane", ar: "مَكْتَبَة" },
            { tr: "Boş zamanlarda", ar: "في الوَقْت الفارِغ" },
            { tr: "Faydalı", ar: "مُفيد" },
            { tr: "Eğlenceli", ar: "مُمْتِع" }
        ]
    },
    saglikli_beslenme: {
        title: "Sağlıklı Beslenme",
        icon: "🥦",
        words: [
            { tr: "Meyveler", ar: "فَواكِه" },
            { tr: "Sebzeler", ar: "خُضْراوات" },
            { tr: "Et", ar: "لَحْم" },
            { tr: "Balık", ar: "سَمَك" },
            { tr: "Süt", ar: "لَبَن" },
            { tr: "Peynir", ar: "جُبْن" },
            { tr: "Yumurta", ar: "بَيْض" },
            { tr: "Ekmek", ar: "خُبْز" },
            { tr: "Su", ar: "ماء" },
            { tr: "Meyve suyu", ar: "عَصير" },
            { tr: "Kahvaltı", ar: "فَطور" },
            { tr: "Öğle yemeği", ar: "غَداء" },
            { tr: "Akşam yemeği", ar: "عَشاء" }
        ]
    },
       meslekler_10: {
        title: "Meslekler",
        icon: "💼",
        words: [
            { tr: "Doktor", ar: "طَبيب" },
            { tr: "Mühendis", ar: "مُهَنْدِس" },
            { tr: "Öğretmen", ar: "مُعَلِّم" }, 
            { tr: "Polis", ar: "شُرْطِيّ" },
            { tr: "Aşçı", ar: "طَبّاخ" },
            { tr: "Çiftçi", ar: "فَلّاح" },
            { tr: "Pilot", ar: "طَيّار" },
            { tr: "Marangoz", ar: "نَجّار" },
            { tr: "Terzi", ar: "خَيّاط" },
            { tr: "Kasap", ar: "جَزّار" }
        ]
    },
    hava_durumu_10: {
        title: "Hava Durumu",
        icon: "⛅",
        words: [
            { tr: "Sıcak", ar: "حارّ" },
            { tr: "Soğuk", ar: "بارِد" },
            { tr: "Güneşli", ar: "مُشْمِس" },
            { tr: "Yağmurlu", ar: "مُمْطِر" },
            { tr: "Karlı", ar: "مُثْلِج" },
            { tr: "Bulutlu", ar: "غائِم" },
            { tr: "Rüzgarlı", ar: "عاصِف" },
            { tr: "Ilıman", ar: "مُعْتَدِل" }
        ]
    },
    vucudumuz_10: {
        title: "Vücudumuz",
        icon: "🧍",
        words: [
            { tr: "Baş / Kafa", ar: "رَأْس" },
            { tr: "Göz", ar: "عَيْن" },
            { tr: "Burun", ar: "أَنْف" },
            { tr: "Ağız", ar: "فَم" },
            { tr: "Kulak", ar: "أُذُن" },
            { tr: "El", ar: "يَد" },
            { tr: "Ayak", ar: "رِجْل" },
            { tr: "Kalp", ar: "قَلْب" },
            { tr: "Yüz", ar: "وَجْه" },
            { tr: "Dil", ar: "لِسان" }
        ]
    }
};

// --- DEĞİŞKENLER VE AYARLAR ---
/* Çalışma kartlarının rengi: sert çivit/turuncu yerine yumuşak
   pastel sekizli (gül, lila, nane, kum, gök, pudra, sis, bej).
   Yazı rengi de beyazdan mürekkebe çekildi (CSS). */
const cardColors = ["#F6DCE4", "#E7DCF4", "#DCEFE4", "#F7E7D4",
                    "#DCE8F5", "#F3E0DA", "#E8EAF2", "#EFE6D8"];
let mode = 'study', isAr = true, scores = [0, 0], currentPlayer = 1, activeFlipped = [];
let hamle = 0;            // Açılan çift sayısı (bitiş penceresinde yazılır)
let kontrolSayaci = null; // İki kart açıkken bekleyen sayaç; ekran değişince iptal edilir
let currentWords = []; // Seçilen konunun kelimeleri

// --- SİSTEM BAŞLATICI ---
/* window.onload BUTUN kaynaklar (uzak ses dosyalari, Analytics) inince
   calisiyordu; konu listesi bu yuzden gec geliyordu. HTML okunur okunmaz
   ciziliyor artik (02.10.2026). */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderMenu);
} else {
    renderMenu();
}

// --- MENÜ YÖNETİMİ ---
function renderMenu() {
    const list = document.getElementById('topics-list');
    if (!list) return;
    list.innerHTML = '';
    
    Object.keys(topics).forEach(key => {
        const topic = topics[key];
        const card = document.createElement('div');
        /* Stil CSS'e taşındı (02.10.2026): satır içi yazılınca tasarım
           dosyadan değiştirilemiyordu. */
        card.className = 'konu-kart';
        card.innerHTML = `<div class="konu-ikon">${topic.icon}</div>` +
                         `<h3>${topic.title}</h3>` +
                         `<span class="konu-adet" data-i18n="hk.kelime_adet" data-i18n-tr="{n} kelime" data-i18n-yer='{"n":"${topic.words.length}"}'>${topic.words.length} kelime</span>`;
        
        card.onclick = () => {
            currentWords = [...topic.words]; // Referans hatasını önlemek için kopya al
            document.getElementById('menu-screen').style.display = 'none';
            document.getElementById('game-screen').style.display = 'flex';
            setMode('study'); // Varsayılan olarak çalışma moduyla başla
        };
        list.appendChild(card);
    });
}

function showMenu() {
    if (typeof playSound === 'function') playSound('snd-click');
    document.getElementById('menu-screen').style.display = 'flex';
    document.getElementById('game-screen').style.display = 'none';
    clearTimeout(kontrolSayaci);
    document.getElementById('bitti-pencere').hidden = true;
    currentWords = []; // Seçimi temizle[cite: 3]
}

// --- OYUN MODU YÖNETİMİ ---
function setMode(m) {
    if (typeof playSound === 'function') playSound('snd-click');
    mode = m; 
    scores = [0, 0]; 
    currentPlayer = 1; 
    activeFlipped = [];

    const studyBtn = document.getElementById('btn-study');
    const mainLangBtn = document.getElementById('lang-btn-main');
    const memStartBtn = document.getElementById('btn-memory-start');
    const memControls = document.getElementById('memory-controls');
    const toggle = document.getElementById('mode-toggle');

    // "Kartlar" butonu hafıza modundayken de görünür kalmalı (talebiniz üzerine)[cite: 3]
    studyBtn.style.display = 'inline-block';

    if (m === 'study') {
        studyBtn.classList.add('active');
        memStartBtn.classList.remove('active');
        mainLangBtn.style.display = 'inline-block';
        memStartBtn.style.display = 'inline-block';
        memControls.style.display = 'none';
    } else {
        studyBtn.classList.remove('active');
        memStartBtn.classList.add('active');
        mainLangBtn.style.display = 'none';
        memStartBtn.style.display = 'none'; // Hafıza modunda başlat butonunu gizle
        memControls.style.display = 'flex';
        if (toggle) toggle.checked = (m === 'mem2');
    }
    init(); // Kartları yeniden oluştur[cite: 3]
}

// --- GRID VE KART OLUŞTURMA (Hataların Giderildiği Bölüm) ---
function init() {
    if (!currentWords || currentWords.length === 0) {
        console.warn("Lütfen önce bir konu seçin.");
        return;
    }

    const grid = document.getElementById('grid');
    const p1Box = document.getElementById('p1-box');
    const p2Box = document.getElementById('p2-box');
    const pairCountInput = document.getElementById('pairCount');
    const pairCount = pairCountInput ? parseInt(pairCountInput.value) : 9;
    const isMobile = window.innerWidth <= 768;
    
    /* Kart sayısı değişince de oyun baştan başlar */
    clearTimeout(kontrolSayaci);
    activeFlipped = []; scores = [0, 0]; currentPlayer = 1; hamle = 0;
    document.getElementById('bitti-pencere').hidden = true;

    grid.innerHTML = '';
    const isStudy = mode === 'study';
    document.getElementById('game-screen').classList.toggle('hafiza-kipi', !isStudy);
    const isMem2 = mode === 'mem2';

    if (p1Box) p1Box.style.display = isMem2 ? 'flex' : 'none';
    if (p2Box) p2Box.style.display = isMem2 ? 'flex' : 'none';
    grid.className = `grid ${isStudy ? '' : 'memory-mode'}`;

    let selectedWords = isStudy ? currentWords : karistir([...currentWords]).slice(0, pairCount);
    let displayList = [];

    if (isStudy) {
        displayList = selectedWords;
        grid.style.height = "auto"; 
        grid.style.gridTemplateColumns = isMobile ? "repeat(2, 1fr)" : "repeat(5, 1fr)";
        grid.style.gridAutoRows = isMobile ? "120px" : "minmax(180px, auto)"; 
    } else {
        selectedWords.forEach(w => {
            displayList.push({ text: w.ar, pairId: w.ar, lang: 'ar' });
            displayList.push({ text: w.tr, pairId: w.ar, lang: 'tr' });
        });
        karistir(displayList);
        
        let colCount = isMobile ? 3 : (displayList.length <= 12 && window.innerHeight > 500 ? 4 : 6);
        let rowCount = Math.ceil(displayList.length / colCount);
        grid.style.height = "100%"; 
        grid.style.gridTemplateColumns = `repeat(${colCount}, 1fr)`;
        grid.style.gridTemplateRows = `repeat(${rowCount}, 1fr)`; 
        grid.style.gridAutoRows = "none";
    }

    grid.setAttribute('data-total', displayList.length);

    displayList.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.id = isStudy ? item.ar : item.pairId;
        
        const isBackAr = isStudy ? !isAr : (item.lang === 'ar');
        /* Hafıza kipinde kapalı yüze renk VERİLMİYOR: krem kâğıt + altın
           kafes desenini CSS çiziyor (.card-front.kapali). */
        const color = isStudy ? cardColors[index % cardColors.length] : null;

        card.innerHTML = `
            <div class="card-inner">
                <div class="card-face card-front${color ? '' : ' kapali'}"${color ? ` style="background-color: ${color}"` : ''}>
                    <span class="${isStudy && isAr ? 'lang-ar' : 'lang-tr'}">
                        ${isStudy ? (isAr ? item.ar : item.tr) : ""}
                    </span>
                </div>
                <div class="card-face card-back ${isBackAr ? 'lang-ar' : 'lang-tr'}">
                    <span>${isStudy ? (isAr ? item.tr : item.ar) : item.text}</span>
                </div>
            </div>`;
        
        card.onclick = () => handleFlip(card);
        grid.appendChild(card);
    });
    updateUI();
}

// --- OYUN MANTIĞI VE YARDIMCI FONKSİYONLAR ---
function karistir(dizi) {
    for (let i = dizi.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [dizi[i], dizi[j]] = [dizi[j], dizi[i]];
    }
    return dizi;
}

function handleFlip(card) {
    if (card.classList.contains('matched') || (mode !== 'study' && activeFlipped.length >= 2)) return;

    if (mode === 'study') {
        if (card.classList.contains('flipped')) {
            playSound('snd-flip');
            clearTimeout(card.studyTimer);
            card.classList.remove('flipped');
        } else {
            playSound('snd-flip');
            card.classList.add('flipped');
            card.studyTimer = setTimeout(() => {
                if(card.classList.contains('flipped')) {
                    playSound('snd-flip'); 
                    card.classList.remove('flipped');
                }
            }, 3000);
        }
        return;
    }

    if (card.classList.contains('flipped')) return;
    playSound('snd-flip');
    card.classList.add('flipped');
    activeFlipped.push(card);
    if (activeFlipped.length === 2) checkMatch();
}

function checkMatch() {
    const [a, b] = activeFlipped;
    const isMatch = a.dataset.id === b.dataset.id;
    hamle++;

    kontrolSayaci = setTimeout(() => {
        if (isMatch) {
            playSound('snd-match');
            a.classList.add('matched');
            b.classList.add('matched');
            if (mode === 'mem2') scores[currentPlayer - 1]++; else scores[0]++;
        } else {
            if (typeof playSound !== 'undefined') playSound('snd-wrong'); 
            a.classList.remove('flipped');
            b.classList.remove('flipped');
            if (mode === 'mem2') currentPlayer = (currentPlayer === 1) ? 2 : 1;
        }
        activeFlipped = [];
        updateUI();
        if (!document.querySelector('#grid .card:not(.matched)')) kontrolSayaci = setTimeout(bitisGoster, 600);
    }, 800);
}

// Bütün çiftler bulununca boş sayfa yerine sonuç ve "Tekrar Oyna"
function bitisGoster() {
    const baslik = document.getElementById('bitti-baslik'), yazi = document.getElementById('bitti-yazi');
    const cift = document.querySelectorAll('#grid .card').length / 2;
    document.getElementById('bitti-simge').innerHTML = window.OyunOrtak ? OyunOrtak.KUPA : '';
    if (mode === 'mem2') {
        if (scores[0] > scores[1]) kdYaz(baslik, 'oyn.oyuncu1_kaz', '1. OYUNCU KAZANDI!');
        else if (scores[1] > scores[0]) kdYaz(baslik, 'oyn.oyuncu2_kaz', '2. OYUNCU KAZANDI!');
        else kdYaz(baslik, 'oyn.berabere', 'BERABERE!');
        kdSerbest(yazi).textContent = scores[0] + ' – ' + scores[1];
    } else {
        kdYaz(baslik, 'oyn.tebrikler', 'Tebrikler!');
        kdYaz(yazi, 'hk.bitti_hamle', '{cift} çifti {hamle} hamlede buldun.', { cift: cift, hamle: hamle });
    }
    if (window.OyunOrtak) OyunOrtak.nota('bitti');
    document.getElementById('bitti-pencere').hidden = false;
}

function updateUI() {
    const s1 = document.getElementById('s1');
    const s2 = document.getElementById('s2');
    if (s1) s1.innerText = scores[0];
    if (s2) s2.innerText = scores[1];
    document.getElementById('p1-box').classList.toggle('active-p', currentPlayer === 1);
    document.getElementById('p2-box').classList.toggle('active-p', currentPlayer === 2);
}

/* Sesler dış siteden iniyordu (geç geliyor, bazen hiç çalmıyordu, yanlış
   eşleşmenin sesi de yoktu); artık tarayıcının kendisi üretiyor. */
function playSound(id) {
    if (!window.OyunOrtak) return;
    OyunOrtak.nota({ 'snd-match': 'dogru', 'snd-wrong': 'yanlis' }[id] || 'cevir');
}

function toggleLang() {
    playSound('snd-click');
    isAr = !isAr;
    init();
}

function toggleSwitch(isCheck) {
    const toggle = document.getElementById('mode-toggle');
    if (toggle) {
        toggle.checked = isCheck;
        toggleMemoryMode(toggle);
    }
}

function toggleMemoryMode(checkbox) {
    setMode(checkbox.checked ? 'mem2' : 'mem1');
}