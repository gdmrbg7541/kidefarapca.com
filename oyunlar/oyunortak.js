/* OYUNLARIN ORTAK PARÇALARI (27.12.2026)
   Öğretmen klavye oyununda "yeni kelime kendini belli etsin" dedi; aynı
   davranış öteki oyunlara da buradan geliyor.
     OyunOrtak.gel(öğe)      yeni soru/kelime yandan kayarak gelir, turuncu parlar
     OyunOrtak.OK            geri tuşundaki SVG ok
     OyunOrtak.YILDIZ/KUPA   puan ve sonuç simgeleri (emoji yerine)
     OyunOrtak.nota(ad)      kısa ses: 'cevir' · 'dogru' · 'yanlis' · 'bitti' */
(function () {
    var ses = null;
    function sakin() {
        return document.documentElement.classList.contains('dusuk-guc') ||
            (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    var NOTALAR = {
        cevir:  [[520, 0, .07, 'triangle']],
        dogru:  [[660, 0, .12, 'sine'], [880, .1, .2, 'sine']],
        yanlis: [[220, 0, .14, 'triangle'], [165, .12, .2, 'triangle']],
        bitti:  [[523, 0, .14, 'sine'], [659, .13, .14, 'sine'], [784, .26, .3, 'sine']]
    };
    window.OyunOrtak = {
        gel: function (el) {
            if (!el || !el.animate || sakin()) return;
            el.animate([
                { opacity: 0, transform: 'translateX(90px) scale(.6)', filter: 'drop-shadow(0 0 0 rgba(243,156,18,0))' },
                { opacity: 1, transform: 'none', filter: 'drop-shadow(0 0 12px rgba(243,156,18,.95))', offset: .4 },
                { opacity: 1, transform: 'none', filter: 'drop-shadow(0 0 0 rgba(243,156,18,0))' }
            ], { duration: 950, easing: 'cubic-bezier(.2,.9,.3,1)' });
        },
        nota: function (ad) {
            try {
                ses = ses || new (window.AudioContext || window.webkitAudioContext)();
                if (ses.state === 'suspended') ses.resume();
                (NOTALAR[ad] || []).forEach(function (n) {
                    var o = ses.createOscillator(), g = ses.createGain(), t = ses.currentTime + n[1];
                    o.type = n[3]; o.frequency.value = n[0];
                    g.gain.setValueAtTime(.14, t);
                    g.gain.exponentialRampToValueAtTime(.0001, t + n[2]);
                    o.connect(g); g.connect(ses.destination);
                    o.start(t); o.stop(t + n[2]);
                });
            } catch (e) { }
        },
        OK: '<svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
        YILDIZ: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="#F39C12" style="vertical-align:-.12em" aria-hidden="true"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8l-6.3 3.6 1.5-7.1L1.8 9.4l7.2-.8z"/></svg>',
        KUPA: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="#F39C12" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-.12em" aria-hidden="true"><path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 15v4M8 21h8M9.5 19h5"/></svg>'
    };
})();
