
/* ==========================================================================
   BAĞ BELGESİ KİMLİĞİ  —  bir öğrenci birden çok öğretmenin öğrencisi
   olabildiği için ogrenciBaglari / ogrenciOzet belgelerinin kimliği
   ÖĞRENCİ + ÖĞRETMEN çiftidir:  {ogrenciUid}__{ogretmenUid}
   Kuralın tek kaynağı hesap/ogrencihesap.js (OH.bagId). Bu dosya ondan
   önce yüklenebildiği için aynı kural burada yedeklenir — değiştirirsen
   İKİSİNİ de değiştir.
   ========================================================================== */
function llBagKimlik(ogrenciUid, ogretmenUid) {
    try { if (window.OH && OH.bagId) return OH.bagId(ogrenciUid, ogretmenUid); } catch (e) { }
    return String(ogrenciUid || '') + '__' + String(ogretmenUid || '');
}
/* ============================================================
   LL IKON SISTEMI - ozel animasyonlu SVG ikonlar (emoji yerine)
   Kullanim: llIcon('klasor')  ->  <svg class="lli">...</svg>
   ============================================================ */
const LL_IKONLAR = {
klasor: '<path d="M2.5 6.2a1.7 1.7 0 0 1 1.7-1.7h4.3l1.8 2.1h9.3a1.7 1.7 0 0 1 1.7 1.7v10.1a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7z" fill="#f6b93b"/><path class="li-kapak" d="M2.5 9.1h19v9.3a1.7 1.7 0 0 1-1.7 1.7H4.2a1.7 1.7 0 0 1-1.7-1.7z" fill="#fad390"/>',
klasorAcik: '<path d="M2.5 6.2a1.7 1.7 0 0 1 1.7-1.7h4.3l1.8 2.1h9.3a1.7 1.7 0 0 1 1.7 1.7v3H2.5z" fill="#e58e26"/><path class="li-kapakac" d="M3.6 10.4h18.9l-2.3 8.2a1.8 1.8 0 0 1-1.7 1.3H4.3a1.8 1.8 0 0 1-1.7-2.2z" fill="#fad390"/>',
ayar: '<g class="li-disli"><path d="M12 8.4A3.6 3.6 0 1 0 12 15.6 3.6 3.6 0 0 0 12 8.4m0 2.1a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3" fill="#5f6f81"/><path d="M12 1.9l1.5 2.3 2.7-.6.5 2.7 2.6 1-1.2 2.5 1.8 2.1-2.2 1.7.5 2.7-2.8.2-1.1 2.5-2.3-1.5-2.3 1.5-1.1-2.5-2.8-.2.5-2.7L3.6 12l1.8-2.1-1.2-2.5 2.6-1 .5-2.7 2.7.6z" fill="#78909c"/></g>',
/* buyuk/gorunur dişli: kurum bolumu ve sekme kisayollarinda kullanilir */
disli: '<g class="li-disli"><path fill="#C9721E" stroke="#8A4B12" stroke-width=".7" stroke-linejoin="round" d="M19.6 13.6a7.8 7.8 0 0 0 0-3.2l2.1-1.6-1.9-3.4-2.5 1a7.8 7.8 0 0 0-2.7-1.6L14.2 2h-4.4l-.4 2.8a7.8 7.8 0 0 0-2.7 1.6l-2.5-1L2.3 8.8l2.1 1.6a7.8 7.8 0 0 0 0 3.2l-2.1 1.6 1.9 3.4 2.5-1a7.8 7.8 0 0 0 2.7 1.6l.4 2.8h4.4l.4-2.8a7.8 7.8 0 0 0 2.7-1.6l2.5 1 1.9-3.4z"/><circle cx="12" cy="12" r="3.4" fill="#FFF7F0" stroke="#8A4B12" stroke-width=".9"/></g>',
kalem: '<g class="li-kalem"><path d="M3.4 17.1l9.9-9.9 3.6 3.6-9.9 9.9-4.4.8z" fill="#f1c40f"/><path d="M3.4 17.1l-.8 4.4 4.4-.8z" fill="#fff3cd"/><path d="M2.6 21.5l1.6-.3-1.3-1.3z" fill="#4a4a4a"/><path d="M14.6 5.9l3.6 3.6 2-2a1.6 1.6 0 0 0 0-2.3l-1.3-1.3a1.6 1.6 0 0 0-2.3 0z" fill="#e67e22"/></g>',
cop: '<g class="li-kapakc"><path d="M4 6.1h16v2.1H4z" fill="#c0392b"/><path d="M9.4 3.4h5.2a1 1 0 0 1 1 1v1.5H8.4V4.4a1 1 0 0 1 1-1" fill="#c0392b"/></g><path d="M5.8 8.9h12.4l-1 11.2a1.7 1.7 0 0 1-1.7 1.5H8.5a1.7 1.7 0 0 1-1.7-1.5z" fill="#e74c3c"/><g stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".85"><line class="li-cub1" x1="9.6" y1="11.6" x2="9.9" y2="18.6"/><line class="li-cub2" x1="12" y1="11.6" x2="12" y2="18.6"/><line class="li-cub3" x1="14.4" y1="11.6" x2="14.1" y2="18.6"/></g>',
not: '<path d="M4.3 3.2h11.2l4.2 4.2v13.4a1.2 1.2 0 0 1-1.2 1.2H4.3a1.2 1.2 0 0 1-1.2-1.2V4.4a1.2 1.2 0 0 1 1.2-1.2" fill="#ecf0f1"/><path d="M15.5 3.2l4.2 4.2h-4.2z" fill="#bdc3c7"/><g stroke="#95a5a6" stroke-width="1.35" stroke-linecap="round"><line class="li-satir1" x1="6.2" y1="10.4" x2="16.4" y2="10.4"/><line class="li-satir2" x1="6.2" y1="13.6" x2="16.4" y2="13.6"/><line class="li-satir3" x1="6.2" y1="16.8" x2="12.6" y2="16.8"/></g>',
grafik: '<path d="M3.2 20.2h17.6" stroke="#7f8c8d" stroke-width="1.6" stroke-linecap="round"/><rect class="li-bar1" x="5" y="12" width="3.4" height="8" rx="1" fill="#3498db"/><rect class="li-bar2" x="10.3" y="8" width="3.4" height="12" rx="1" fill="#9b59b6"/><rect class="li-bar3" x="15.6" y="5" width="3.4" height="15" rx="1" fill="#1abc9c"/>',
saat: '<circle cx="12" cy="12" r="9.2" fill="#ecf0f1" stroke="#34495e" stroke-width="1.7"/><line class="li-akrep" x1="12" y1="12" x2="12" y2="7.4" stroke="#34495e" stroke-width="1.8" stroke-linecap="round"/><line class="li-yelkovan" x1="12" y1="12" x2="16" y2="12" stroke="#e74c3c" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="12" r="1.1" fill="#34495e"/>',
terazi: '<g class="li-kefe"><line x1="4.4" y1="8.4" x2="19.6" y2="8.4" stroke="#5d4037" stroke-width="1.7" stroke-linecap="round"/><path d="M1.9 12.2h5l-2.5-4z" fill="#f39c12"/><path d="M17.1 12.2h5l-2.5-4z" fill="#f39c12"/></g><line x1="12" y1="5.4" x2="12" y2="20.4" stroke="#5d4037" stroke-width="1.9" stroke-linecap="round"/><path d="M8 20.8h8" stroke="#5d4037" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="5.2" r="1.5" fill="#f39c12"/>',
arti: '<circle class="li-nabiz" cx="12" cy="12" r="9.3" fill="#27ae60"/><path d="M12 6.6v10.8M6.6 12h10.8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
eksi: '<circle class="li-nabiz" cx="12" cy="12" r="9.3" fill="#e74c3c"/><path d="M6.6 12h10.8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>',
duyuru: '<path d="M14.6 4.6L6.8 8.8H3.9a1.3 1.3 0 0 0-1.3 1.3v3.8a1.3 1.3 0 0 0 1.3 1.3h2.9l7.8 4.2z" fill="#e67e22"/><rect x="16.4" y="7.6" width="2.4" height="8.8" rx="1.2" fill="#d35400"/><g class="li-dalga" stroke="#f39c12" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M20 9.2a4.2 4.2 0 0 1 0 5.6"/><path d="M21.6 7.2a7 7 0 0 1 0 9.6"/></g>',
kitap: '<path d="M4.4 3.6h13.2a2 2 0 0 1 2 2v14.8a2 2 0 0 1-2 2H4.4z" fill="#2980b9"/><path d="M4.4 3.6a1.8 1.8 0 0 0 0 18.8h1.9V3.6z" fill="#1f6391"/><rect class="li-imlec" x="14.6" y="3.6" width="2.6" height="7.4" fill="#f1c40f"/><path d="M14.6 11l1.3-1.5 1.3 1.5z" fill="#f39c12"/>',
kitapAcik: '<path class="li-sayfa-sol" d="M11.6 6.6C9.4 4.9 6.6 4.5 3.4 5v13.4c3.2-.5 6 0 8.2 1.7z" fill="#ecf0f1" stroke="#bdc3c7" stroke-width="1"/><path class="li-sayfa-sag" d="M12.4 6.6c2.2-1.7 5-2.1 8.2-1.6v13.4c-3.2-.5-6 0-8.2 1.7z" fill="#fff" stroke="#bdc3c7" stroke-width="1"/><line x1="12" y1="6.4" x2="12" y2="20.4" stroke="#7f8c8d" stroke-width="1.4"/>',
hedef: '<circle cx="12" cy="12" r="9.2" fill="#fff" stroke="#c0392b" stroke-width="2"/><circle class="li-halka" cx="12" cy="12" r="5.8" fill="none" stroke="#e74c3c" stroke-width="2"/><circle cx="12" cy="12" r="2.4" fill="#c0392b"/><path class="li-ok" d="M20.6 3.4l-6.6 6.6" stroke="#2c3e50" stroke-width="1.8" stroke-linecap="round"/><path class="li-ok" d="M20.6 3.4l-.4 3.2-2.8-.4z" fill="#f39c12"/>',
kapat: '<circle cx="12" cy="12" r="9.2" fill="#e74c3c"/><g class="li-carpi" stroke="#fff" stroke-width="2.3" stroke-linecap="round"><line x1="8.4" y1="8.4" x2="15.6" y2="15.6"/><line x1="15.6" y1="8.4" x2="8.4" y2="15.6"/></g>',
onay: '<circle cx="12" cy="12" r="9.2" fill="#27ae60"/><path class="li-tik" d="M7.4 12.4l3.2 3.2 6-6.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="16" stroke-dashoffset="0"/>',
araclar: '<g class="li-somun"><path d="M9.4 2.6a6 6 0 0 0 1.5 11.2l7.2 7.2a2 2 0 0 0 2.8-2.8l-7.2-7.2A6 6 0 0 0 9.4 2.6l2.6 2.6-1 3.4-3.4 1-2.6-2.6z" fill="#7f8c8d"/></g><path d="M4.6 19.4l6-6" stroke="#95a5a6" stroke-width="1.4" stroke-linecap="round"/>',
gonder: '<path d="M12 3.2l5.2 5.2h-3.4v6.4h-3.6V8.4H6.8z" fill="#27ae60" class="li-okYukari"/><path d="M3.6 15.4v4.2a1.4 1.4 0 0 0 1.4 1.4h14a1.4 1.4 0 0 0 1.4-1.4v-4.2" fill="none" stroke="#2c3e50" stroke-width="1.9" stroke-linecap="round"/>',
bayrak: '<line x1="5.4" y1="2.8" x2="5.4" y2="21.4" stroke="#7f8c8d" stroke-width="1.9" stroke-linecap="round"/><path class="li-kumas" d="M6.4 3.6h12.8l-2.6 4 2.6 4H6.4z" fill="#e74c3c"/>',
nokta: '<circle class="li-nabiz" cx="12" cy="12" r="6" fill="currentColor"/>',
piyon: '<circle class="li-zipla2" cx="12" cy="6.6" r="3.4" fill="#2c3e50"/><path d="M8.6 10.4h6.8l-1.4 3.6 1.8 4.6H7.2l1.8-4.6z" fill="#34495e"/><rect x="5.8" y="18.4" width="12.4" height="2.8" rx="1.4" fill="#2c3e50"/>',
kupa: '<path d="M7.4 3.6h9.2v6a4.6 4.6 0 1 1-9.2 0z" fill="#f1c40f"/><path d="M7.4 5.4H5a2 2 0 0 0 2.4 4.4M16.6 5.4H19a2 2 0 0 1-2.4 4.4" fill="none" stroke="#f39c12" stroke-width="1.5"/><rect x="10.6" y="14" width="2.8" height="3.6" fill="#e67e22"/><rect x="7.4" y="17.4" width="9.2" height="2.8" rx="1.2" fill="#e67e22"/><circle class="li-parilti" cx="12" cy="7.4" r="1.6" fill="#fff" opacity=".8"/>',
};

Object.assign(LL_IKONLAR, {
takvim: '<rect x="3" y="5" width="18" height="16.2" rx="2.2" fill="#ecf0f1" stroke="#90A4AE" stroke-width=".9"/><path d="M3 5a2.2 2.2 0 0 1 2.2-2.2h13.6A2.2 2.2 0 0 1 21 5v3.6H3z" fill="#e74c3c"/><rect x="6.6" y="1.6" width="2.2" height="4.4" rx="1.1" fill="#c0392b"/><rect x="15.2" y="1.6" width="2.2" height="4.4" rx="1.1" fill="#c0392b"/><g fill="#bdc3c7"><rect x="6" y="11" width="3" height="2.6" rx=".6"/><rect x="10.5" y="11" width="3" height="2.6" rx=".6"/><rect x="15" y="11" width="3" height="2.6" rx=".6"/><rect x="6" y="15.4" width="3" height="2.6" rx=".6"/></g><rect class="li-gun" x="10.5" y="15.4" width="3" height="2.6" rx=".6" fill="#3498db"/>',
yenile: '<g class="li-donen"><path d="M12 4.2A7.8 7.8 0 0 1 19.6 14" fill="none" stroke="#3498db" stroke-width="2.2" stroke-linecap="round"/><path d="M12 4.2A7.8 7.8 0 0 0 4.4 14" fill="none" stroke="#2980b9" stroke-width="2.2" stroke-linecap="round" opacity=".45"/><path d="M19.9 15.4l-2.5-3.4h5z" fill="#3498db"/><path d="M4.1 12.6l2.5 3.4h-5z" fill="#2980b9" opacity=".45"/></g>',
menu: '<g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line class="li-cizgi1" x1="4" y1="7" x2="20" y2="7"/><line class="li-cizgi2" x1="4" y1="12" x2="20" y2="12"/><line class="li-cizgi3" x1="4" y1="17" x2="20" y2="17"/></g>',
anahtar: '<g class="li-salla"><circle cx="8" cy="8" r="4.6" fill="none" stroke="#f1c40f" stroke-width="2.4"/><path d="M11.2 11.2l9 9" stroke="#f1c40f" stroke-width="2.4" stroke-linecap="round"/><path d="M17 17l2 2M15 19l2 2" stroke="#f39c12" stroke-width="2.2" stroke-linecap="round"/></g>',
roket: '<g class="li-roket"><path d="M12 1.8c3.4 2.6 5 6.4 5 10.4l-2.4 4.2H9.4L7 12.2C7 8.2 8.6 4.4 12 1.8" fill="#ecf0f1"/><circle cx="12" cy="8.6" r="2.2" fill="#3498db"/><path d="M7 11.4L4.2 15l2.8.4z" fill="#e74c3c"/><path d="M17 11.4l2.8 3.6-2.8.4z" fill="#e74c3c"/></g><path class="li-alev" d="M12 17.2c1.4 1.6 2 3.2 0 5.2-2-2-1.4-3.6 0-5.2" fill="#f39c12"/>',
kitaplar: '<rect class="li-kitap1" x="3.2" y="6.4" width="4" height="14.4" rx="1" fill="#e74c3c"/><rect class="li-kitap2" x="8" y="4.6" width="4" height="16.2" rx="1" fill="#3498db"/><rect class="li-kitap3" x="12.8" y="7.4" width="4" height="13.4" rx="1" fill="#27ae60"/><path d="M17.6 9l4.6 1.4-3 10.4-4.6-1.4z" fill="#f39c12"/>',
elSol: '<g class="li-el"><path d="M21 10.6h-8.6l2-2.6a1.6 1.6 0 0 0-2.4-2.1L7.8 10H5.4a2 2 0 0 0-2 2v3.6a2 2 0 0 0 2 2h2.4l4.2 3.2a2 2 0 0 0 1.2.4H21a1.4 1.4 0 0 0 0-2.8 1.4 1.4 0 0 0 0-2.8 1.4 1.4 0 0 0 0-2.8 1.4 1.4 0 0 0 0-2.8" fill="#f5b041"/></g>',
kumSaati: '<path d="M6 2.6h12v2H6zM6 19.4h12v2H6z" fill="#8d6e63"/><path d="M7.4 4.6h9.2v2.4L12 12l4.6 5v2.4H7.4V17L12 12 7.4 7z" fill="#ecf0f1" opacity=".6" stroke="#95a5a6" stroke-width="1"/><path class="li-kum" d="M8.8 5.6h6.4l-3.2 4z" fill="#f39c12"/><path class="li-kum2" d="M9.6 18.4h4.8L12 14.4z" fill="#f39c12"/>',
oynat: '<circle cx="12" cy="12" r="9.2" fill="#27ae60"/><path class="li-nabiz" d="M9.8 7.6l7 4.4-7 4.4z" fill="#fff"/>',
kronometre: '<rect x="9.4" y="1.6" width="5.2" height="2.6" rx="1.2" fill="#34495e"/><circle cx="12" cy="13.4" r="8.4" fill="#ecf0f1" stroke="#34495e" stroke-width="1.8"/><line class="li-ibre" x1="12" y1="13.4" x2="12" y2="7.8" stroke="#e74c3c" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="13.4" r="1.1" fill="#34495e"/><path d="M18.4 6.2l2-2" stroke="#34495e" stroke-width="2" stroke-linecap="round"/>',
elSikisma: '<path d="M2.4 11.4l4-3.6 4.6 2.6-2 2z" fill="#f5b041"/><path d="M21.6 11.4l-4-3.6-4.6 2.6 2 2z" fill="#e59866"/><path d="M8.6 10.6l3.4-1.4 3.4 1.4 3.6 4a1.6 1.6 0 0 1-2.2 2.2l-1-.9a1.5 1.5 0 0 1-2.2 1.6 1.5 1.5 0 0 1-2.4 1.2 1.5 1.5 0 0 1-2.6-1.1z" fill="#f8c471"/><g class="li-parilti2" stroke="#f1c40f" stroke-width="1.4" stroke-linecap="round"><path d="M12 5.4v-2.4M8.4 6.2L7 4.2M15.6 6.2L17 4.2"/></g>',
konum: '<path class="li-zipla" d="M12 2.2a7 7 0 0 0-7 7c0 5.2 7 12.6 7 12.6s7-7.4 7-12.6a7 7 0 0 0-7-7" fill="#e74c3c"/><circle cx="12" cy="9.2" r="2.8" fill="#fff"/>',
kisi: '<circle cx="12" cy="7.6" r="4.2" fill="#3498db"/><path class="li-govde" d="M3.8 21.4a8.2 8.2 0 0 1 16.4 0z" fill="#2980b9"/>',
uyari: '<path d="M12 2.6l10.4 18H1.6z" fill="#f39c12"/><g class="li-unlem"><rect x="10.9" y="8.4" width="2.2" height="6.6" rx="1.1" fill="#fff"/><circle cx="12" cy="17.6" r="1.4" fill="#fff"/></g>',
okul: '<path d="M12 2.2l9.4 5.2v1.4H2.6V7.4z" fill="#c0392b"/><path d="M4.4 8.8h15.2v12.6H4.4z" fill="#ecf0f1" stroke="#90A4AE" stroke-width=".9"/><rect x="10.2" y="14.4" width="3.6" height="7" fill="#8d6e63"/><g fill="#3498db"><rect x="6" y="11.4" width="3" height="3" rx=".5"/><rect x="15" y="11.4" width="3" height="3" rx=".5"/><rect x="6" y="16.4" width="3" height="3" rx=".5"/><rect x="15" y="16.4" width="3" height="3" rx=".5"/></g><g class="li-bayrakcik"><line x1="12" y1="1" x2="12" y2="5" stroke="#7f8c8d" stroke-width="1.2"/><path d="M12.4 1.4h3.4l-.8 1.2.8 1.2h-3.4z" fill="#e74c3c"/></g>',
bayrakTr: '<line x1="4" y1="3" x2="4" y2="21.4" stroke="#7f8c8d" stroke-width="1.8" stroke-linecap="round"/><g class="li-kumas"><rect x="4.8" y="4" width="15" height="10" rx="1" fill="#e30a17"/><circle cx="10.4" cy="9" r="3.1" fill="#fff"/><circle cx="11.5" cy="9" r="2.5" fill="#e30a17"/><path d="M14.4 9l-2.2.7 1.4-1.8v2.2l1.4-1.8z" fill="#fff"/></g>',
yaprak: '<path class="li-suzul" d="M19.4 4.6c-8 0-14 4-14 10.4 0 1.8.6 3.4 1.6 4.6C9.6 16.4 13 13.8 17 12.6c-3 1.8-5.6 4.4-7.4 7.8 1 .5 2.2.8 3.4.8 5.2 0 8-5.6 6.4-16.6" fill="#e67e22"/>',
agac: '<path d="M12 2.4l4 6h-2.4l3 4.6h-2.4l3.4 5.2H6.4l3.4-5.2H7.4l3-4.6H8z" fill="#27ae60"/><rect x="10.8" y="18.2" width="2.4" height="3.4" fill="#8d6e63"/><g class="li-susu"><circle cx="10" cy="9.4" r="1" fill="#e74c3c"/><circle cx="14" cy="13" r="1" fill="#f1c40f"/><circle cx="9.4" cy="15.6" r="1" fill="#3498db"/></g>',
karTanesi: '<g class="li-donen2" stroke="#3498db" stroke-width="1.7" stroke-linecap="round"><path d="M12 2.6v18.8M3.9 7.3l16.2 9.4M20.1 7.3L3.9 16.7"/><path d="M12 6l-2 -2M12 6l2-2M12 18l-2 2M12 18l2 2" stroke-width="1.4"/></g>',
filiz: '<path d="M12 21.4v-8" stroke="#27ae60" stroke-width="2" stroke-linecap="round"/><path class="li-yaprak2" d="M12 14c-.4-4-3-5.4-6.6-5.4 0 3.8 2.6 5.6 6.6 5.4" fill="#2ecc71"/><path class="li-yaprak3" d="M12 11.6c.4-4 3-5.6 6.6-5.6 0 3.8-2.6 5.8-6.6 5.6" fill="#27ae60"/>',
hilal: '<path class="li-parla" d="M15.4 2.6a9.6 9.6 0 1 0 6 17.6 9 9 0 0 1-6-17.6" fill="#f1c40f"/><path class="li-yildiz" d="M17.4 6.2l1 2.2 2.4.2-1.8 1.6.6 2.4-2.2-1.2-2.2 1.2.6-2.4-1.8-1.6 2.4-.2z" fill="#f39c12"/>',
balon: '<path class="li-balon" d="M12 2.4a5.6 6.6 0 0 1 5.6 6.6c0 3.6-3.2 6.4-5.6 7.6-2.4-1.2-5.6-4-5.6-7.6A5.6 6.6 0 0 1 12 2.4" fill="#e74c3c"/><path d="M12 16.6l-1 1.4h2z" fill="#c0392b"/><path d="M12 18c1.6 1.4-1.6 2.4 0 3.8" fill="none" stroke="#7f8c8d" stroke-width="1.1"/><ellipse cx="9.8" cy="7" rx="1.4" ry="2" fill="#fff" opacity=".45"/>',
koc: '<ellipse cx="12" cy="14.6" rx="7" ry="5.4" fill="#ecf0f1"/><circle cx="12" cy="8.6" r="3.6" fill="#e8dccb"/><path class="li-boynuz" d="M8.6 7.4c-2.6-.6-3.6 1.6-2.4 3.2 1 1.4 2.6.6 2.4-1M15.4 7.4c2.6-.6 3.6 1.6 2.4 3.2-1 1.4-2.6.6-2.4-1" fill="none" stroke="#c8a165" stroke-width="1.8" stroke-linecap="round"/><circle cx="10.6" cy="8.6" r=".8" fill="#2c3e50"/><circle cx="13.4" cy="8.6" r=".8" fill="#2c3e50"/><g stroke="#bdc3c7" stroke-width="1.6" stroke-linecap="round"><path d="M8.4 19.4v2M15.6 19.4v2"/></g>',
kosucu: '<circle class="li-kos" cx="14.4" cy="4.6" r="2.4" fill="#e67e22"/><g class="li-kos" stroke="#e67e22" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M14 8.4l-3.4 3.6 2.6 3.2-1.6 5.4"/><path d="M11.2 12.4L6.4 13"/><path d="M13.2 15.2l4 2.4"/></g>',
sandik: '<path d="M3.4 9.4h17.2v11a1.4 1.4 0 0 1-1.4 1.4H4.8a1.4 1.4 0 0 1-1.4-1.4z" fill="#34495e"/><path d="M3.4 9.4l2.4-3.6h12.4l2.4 3.6z" fill="#2c3e50"/><rect x="8.6" y="12" width="6.8" height="1.8" rx=".9" fill="#ecf0f1"/><path class="li-oy" d="M11 2l2.6 1v4.4l-2.6-1z" fill="#ecf0f1" stroke="#bdc3c7" stroke-width=".8"/>',
gunes: '<circle class="li-nabiz" cx="12" cy="12" r="5" fill="#f1c40f"/><g class="li-isin" stroke="#f39c12" stroke-width="1.9" stroke-linecap="round"><path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M19.2 4.8l-2.1 2.1M6.9 17.1l-2.1 2.1"/></g>',
ampul: '<path d="M12 2.4a6.6 6.6 0 0 0-3.8 12v2.2h7.6v-2.2A6.6 6.6 0 0 0 12 2.4" fill="#f1c40f" class="li-isik"/><rect x="8.6" y="17.4" width="6.8" height="1.9" rx=".9" fill="#95a5a6"/><rect x="9.6" y="20" width="4.8" height="1.8" rx=".9" fill="#7f8c8d"/><path d="M10.2 14.2v-3.4M13.8 14.2v-3.4" stroke="#e67e22" stroke-width="1.2"/>',
});

Object.assign(LL_IKONLAR, {
veli: '<circle cx="7.6" cy="7" r="3.2" fill="#e74c3c"/><path d="M2.4 19.6a5.2 5.2 0 0 1 10.4 0z" fill="#c0392b"/><circle cx="16.6" cy="7" r="3.2" fill="#3498db"/><path d="M11.4 19.6a5.2 5.2 0 0 1 10.4 0z" fill="#2980b9"/><path class="li-kalp" d="M12 14.6c-1.2-1.4-3.2-.6-3.2 1 0 1.4 1.8 2.6 3.2 3.6 1.4-1 3.2-2.2 3.2-3.6 0-1.6-2-2.4-3.2-1" fill="#f39c12"/>',
tarama: '<circle cx="10.6" cy="10.6" r="6.6" fill="none" stroke="#34495e" stroke-width="2.1"/><path d="M15.6 15.6l5.2 5.2" stroke="#34495e" stroke-width="2.4" stroke-linecap="round"/><line class="li-mercek" x1="5.4" y1="10.6" x2="15.8" y2="10.6" stroke="#3498db" stroke-width="1.8" stroke-linecap="round"/>',
telefon: '<path class="li-salla2" d="M6.6 2.6a1.8 1.8 0 0 1 2.4.6l2 3.2a1.8 1.8 0 0 1-.4 2.4l-1.4 1a12 12 0 0 0 5 5l1-1.4a1.8 1.8 0 0 1 2.4-.4l3.2 2a1.8 1.8 0 0 1 .6 2.4l-1.4 2.2a2.4 2.4 0 0 1-2.8 1C12.4 21.6 2.4 11.6 1.4 5.4a2.4 2.4 0 0 1 1-2.8z" fill="#27ae60"/>',
meslek: '<rect x="2.6" y="7.4" width="18.8" height="12.4" rx="2" fill="#8d6e63"/><path d="M8.6 7.4V5.6a1.8 1.8 0 0 1 1.8-1.8h3.2a1.8 1.8 0 0 1 1.8 1.8v1.8h-2V6h-2.8v1.4z" fill="#5d4037"/><rect class="li-kilit" x="10.4" y="12" width="3.2" height="3" rx=".8" fill="#f1c40f"/><path d="M2.6 12.4h18.8" stroke="#6d4c41" stroke-width="1.4"/>',
vefat: '<rect x="7" y="4.4" width="10" height="17" rx="4.6" fill="#95a5a6"/><path d="M12 8v8M9 11h6" stroke="#ecf0f1" stroke-width="1.9" stroke-linecap="round"/><path class="li-cim" d="M3.4 21.4h17.2" stroke="#27ae60" stroke-width="2.2" stroke-linecap="round"/>',
para: '<circle class="li-nabiz" cx="12" cy="12" r="9" fill="#f1c40f"/><circle cx="12" cy="12" r="7" fill="none" stroke="#e67e22" stroke-width="1.2"/><path d="M12 6.6v10.8" stroke="#b9770e" stroke-width="1.6" stroke-linecap="round"/><path d="M14.8 9.4a3 3 0 0 0-2.8-1.4c-1.8 0-3 1-3 2.2 0 3 6 1.6 6 4.6 0 1.4-1.4 2.4-3.2 2.4a3.4 3.4 0 0 1-3-1.6" fill="none" stroke="#b9770e" stroke-width="1.7" stroke-linecap="round"/>',
kalp: '<path class="li-kalp" d="M12 21c-1-1-8.4-5.4-8.4-11A5 5 0 0 1 12 6.6 5 5 0 0 1 20.4 10c0 5.6-7.4 10-8.4 11" fill="#e74c3c"/>',
takvimGun: '<rect x="3" y="5" width="18" height="16.2" rx="2.2" fill="#ecf0f1" stroke="#90A4AE" stroke-width=".9"/><path d="M3 5a2.2 2.2 0 0 1 2.2-2.2h13.6A2.2 2.2 0 0 1 21 5v3.6H3z" fill="#8e44ad"/><rect x="6.6" y="1.6" width="2.2" height="4.4" rx="1.1" fill="#6c3483"/><rect x="15.2" y="1.6" width="2.2" height="4.4" rx="1.1" fill="#6c3483"/><g class="li-gun2"><rect x="9.4" y="11.6" width="5.2" height="5.2" rx="1" fill="#9b59b6"/></g>',
});

/* SINIF (derslik) ikonu — tahta + sira + iki ogrenci.
   Kurallar (Kurumlarim & Siniflarim): bu ANIMASYONLU ikon yalniz
   SEVIYE (kat) basliginda durur; tek tek sinif satirlarinda/kapilarinda
   ikon YOKTUR. Boylece liste sakin kalir, goz basliga gider. */
Object.assign(LL_IKONLAR, {
sinif: '<rect x="2.4" y="2.6" width="19.2" height="11.4" rx="1.4" fill="#6d4c41"/><rect x="3.6" y="3.8" width="16.8" height="9" rx=".8" fill="#2f6f52"/><g class="li-tebesir" stroke="#fff" stroke-width="1.15" stroke-linecap="round" fill="none" opacity=".92"><path d="M5.6 6.6h8.2"/><path d="M5.6 9.4h10.6"/></g><circle class="li-ogrenci1" cx="7" cy="16.6" r="1.8" fill="#3498db"/><circle class="li-ogrenci2" cx="17" cy="16.6" r="1.8" fill="#e67e22"/><g fill="#c8a165"><rect x="2.6" y="18.2" width="8.6" height="1.7" rx=".7"/><rect x="12.8" y="18.2" width="8.6" height="1.7" rx=".7"/></g><g stroke="#a1793f" stroke-width="1.3" stroke-linecap="round"><path d="M4.2 19.8v1.8M9.6 19.8v1.8M14.4 19.8v1.8M19.8 19.8v1.8"/></g>',
});

/* ikon uretici: llIcon('klasor')  /  llIcon('klasor','ek-sinif') */
function llIcon(ad, ek) {
    const ic = LL_IKONLAR[ad];
    if (!ic) return '';
    return '<svg class="lli' + (ek ? ' ' + ek : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ic + '</svg>';
}
window.llIcon = llIcon;


// ===== listelerim.js (index'e birlestirildi, tek firebase) =====
function llRootEl(){ return document.getElementById('ll-root') || document.body; }
function initListelerim(){ try{ var b=document.getElementById('login-nav-btn'); if(b) b.style.display='none'; var u=(window.firebase&&firebase.auth&&firebase.auth().currentUser); if(u && typeof verileriGetir==='function' && window._llLoadedUid !== u.uid){ window._llLoadedUid = u.uid; verileriGetir(u.uid); } setTimeout(function(){ if(typeof syncLevelActions==='function') syncLevelActions(); }, 900); setTimeout(function(){ try{ llSonSinifAcBekle(); }catch(e){} }, 300); }catch(e){console.error('initListelerim',e);} }
window.initListelerim=initListelerim;

const mufredatVerisi = {
    "9": [
        "Okula uyum ve Arapça harflerin telaffuzu", "Harflerin başta-ortada-sonda yazılışı", "Selamlaşma ifadeleri (Merhaba, Ehlen)", 
        "Tanışma diyalogları", "Şahıs zamirleri (Ana, Anta, Anti)", "İşaret isimleri (Hâzâ, Hâzihî)", 
        "Sayılar (1-10)", "Sınıf içi yönergeler", "1. ARA TATİL", "Aile bireyleri (Ümm, Eb)", 
        "İyelik zamirleri", "Evin bölümleri", "Varlıkların konumları (Altında, üstünde)", "Meslekler", 
        "Fiziksel özellikler", "Renklere giriş", "Günlük rutinler", "1. DÖNEM SONU", 
        "Müzari fiil girişi", "Müzari fiil çekimi", "Saatler (Tam/Yarım)", "Hobiler", "Spor dalları", 
        "Mevsimler ve Hava", "Kıyafetler", "Yiyecek ve İçecekler", "Meyveler-Sebzeler", "2. ARA TATİL", 
        "Ulaşım araçları", "Yer-Yön tarifleri", "Hayvanlar alemi", "Vücudun bölümleri", 
        "Gelecek zaman kipi", "Ülkeler ve Milliyetler", "Genel Müfredat Özeti", "Yıl Sonu Değerlendirmesi"
    ],
    // Buraya 5, 6, 7, 8. sınıfları da aynı formatta ekleyebilirsin.
};
    
function openDefter() {
    document.getElementById('defterModal').style.display = 'flex';
}

// Bu fonksiyon her zaman çalışabilmesi için global alanda olmalıdır

// Kazanım Takibi İçin render fonksiyonu
function renderPlan() {
    if (curLId === null || !data.levels[curLId]) return;
    const body = document.getElementById('planBody');
    if (!body) return;
    
    // Seviye verisine ulaşıyoruz (Örn: 9. Sınıflar Genel Planı)
    let level = data.levels[curLId];
    // Sınıf verisi sadece "check" durumları için lazım
    let cls = (curCId !== null) ? level.classes[curCId] : null;

    body.innerHTML = '<div class="plan-container"><div id="period1" class="period-column"></div><div id="period2" class="period-column"></div></div>';
    
    const p1 = document.getElementById('period1');
    const p2 = document.getElementById('period2');
    
    // Plan metinleri artık LEVEL bazında saklanıyor
    if(!level.planText) level.planText = {};
    // Checkbox durumları hala CLASS bazında (isteğe bağlı)
    if(cls && !cls.planStatus) cls.planStatus = {};

    let startDate = new Date("2026-09-14");
    let today = new Date();

    const longBreaks = {
        9:  { name: "1. Ara Tatil", range: "16-20 Kas", weeks: 1 },
        18: { name: "Sömestr Tatili", range: "25 Oca-5 Şub", weeks: 2 },
        22: { name: "2. Ara Tatil", range: "8-12 Mar", weeks: 1 }
    };

    let totalOffsetDays = 0;

    for (let i = 1; i <= 36; i++) {
        let weekStart = new Date(startDate);
        weekStart.setDate(startDate.getDate() + (i - 1) * 7 + totalOffsetDays);
        let weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);

        let dStart = String(weekStart.getDate()).padStart(2, '0') + "." + String(weekStart.getMonth() + 1).padStart(2, '0');
        let dEnd = String(weekEnd.getDate()).padStart(2, '0') + "." + String(weekEnd.getMonth() + 1).padStart(2, '0');
        
        let isCurrentWeek = (today >= weekStart && today <= weekEnd);
        let activeClass = isCurrentWeek ? 'is-current-week' : '';
        
        // DİKKAT: updateLevelPlanText fonksiyonunu çağırıyoruz
        let weekHtml = `
            <div class="plan-card ${activeClass}">
                <div class="week-info">
                    <div class="week-number">${i}</div>
                    <span class="date-start">${dStart}</span>
                    <span class="date-end">${dEnd}</span>
                </div>
                <div class="gain-input-area">
                    <textarea onchange="updateLevelPlanText(${i}, this.value)" 
                        placeholder="Bu seviye için ortak kazanım...">${level.planText[i] || ''}</textarea>
                </div>
                <div class="check-container">
                    ${cls ? `<input type="checkbox" ${cls.planStatus[i] ? 'checked' : ''} onchange="togglePlanStatus(${i}, this.checked)">` : ''}
                </div>
            </div>`;

        let targetColumn = (i <= 18) ? p1 : p2;
        targetColumn.innerHTML += weekHtml;

        if (longBreaks[i]) {
            totalOffsetDays += (longBreaks[i].weeks * 7);
            targetColumn.innerHTML += `
                <div class="holiday-separator">
                    <div class="holiday-content">
                        <span class="holiday-icon">${llIcon('bayrak')}</span>
                        <span class="holiday-title">${longBreaks[i].name}</span>
                        <span class="holiday-dates">(${longBreaks[i].range})</span>
                    </div>
                </div>`;
        }
    }
    llYilHedefTazele();
}

/* ===================================================================
   YÖNETİCİNİN TAVSİYESİ — haftalık kazanım önerisi
   Veri: sistem/kazanimoneri.js (window.KidefKazanimOneri)
   Öğretmen pencerede haftaları tek tek işaretler, "Seçilenleri aktar"
   der; yalnız işaretlenen haftalar kendi planına yazılır. Dolu bir
   haftanın üstüne yazılacaksa önce uyarı çıkar.
   =================================================================== */

/* Yenilik şeridini kapat: hepsini okundu say ve profili yeniden çiz. */
function llYenilikOkundu() {
    try { if (window.KidefYenilikler) KidefYenilikler.okundu(); } catch (e) {}
    var el = document.getElementById('tpYenilik');
    if (el) el.remove();
}
window.llYenilikOkundu = llYenilikOkundu;

/* Seviyenin yıl sonu hedefi kutusunu tazele (Haftalık Plan sekmesinde) */
function llYilHedefTazele() {
    var kutu = document.getElementById('llYilHedefKutu');
    var alan = document.getElementById('llYilHedefMetin');
    if (!kutu || !alan) return;
    var lv = (curLId !== null && data.levels[curLId]) ? data.levels[curLId] : null;
    var h = (lv && lv.yilHedefi) || '';
    alan.value = h;
    kutu.style.display = h ? 'block' : 'none';
}
window.llYilHedefTazele = llYilHedefTazele;

function llYilHedefKaydet(v) {
    if (curLId === null || !data.levels[curLId]) return;
    data.levels[curLId].yilHedefi = String(v || '').trim();
    save();
}
window.llYilHedefKaydet = llYilHedefKaydet;

/* Pencerenin o anki durumu: hangi sınıfın önerisi gösteriliyor */
var _llOneriSinif = null;

function llOneriAc() {
    if (curLId === null || !data.levels[curLId]) {
        if (typeof showCustomAlert === 'function') showCustomAlert('Önce bir seviye seç.');
        return;
    }
    if (!window.KidefKazanimOneri) {
        if (typeof showCustomAlert === 'function') showCustomAlert('Tavsiye verisi yüklenemedi.');
        return;
    }
    var lv = data.levels[curLId];
    _llOneriSinif = KidefKazanimOneri.sinifCoz(lv.name || '');
    llOneriCiz();
}
window.llOneriAc = llOneriAc;

function llOneriKapat() {
    var o = document.getElementById('llOneriPerde');
    if (o) o.remove();
}
window.llOneriKapat = llOneriKapat;

function llOneriSinifSec(s) { _llOneriSinif = s || null; llOneriCiz(); }
window.llOneriSinifSec = llOneriSinifSec;

function llOneriCiz() {
    llOneriKapat();
    var lv = data.levels[curLId];
    var mevcut = lv.planText || {};
    var K = KidefKazanimOneri;
    var oneri = _llOneriSinif ? K.al(_llOneriSinif) : null;

    var secenekler = K.siniflar().map(function (s) {
        return '<option value="' + s + '"' + (s === _llOneriSinif ? ' selected' : '') + '>' +
               s + '. Sınıf</option>';
    }).join('');

    var govde;
    if (!oneri) {
        govde = '<div style="padding:26px 4px; text-align:center; color:#5A4034;">' +
                '<p style="margin:0 0 8px; font-size:1rem;">' +
                '<b>' + behKacis(lv.name || 'Bu seviye') + '</b> adından sınıf anlaşılamadı.</p>' +
                '<p style="margin:0; color:#8B6A57; font-size:.93rem;">' +
                'Yukarıdan hangi sınıfın tavsiyesini görmek istediğini seç.</p></div>';
    } else {
        var satir = '';
        for (var i = 1; i <= K.HAFTA_SAYISI; i++) {
            var t = oneri.haftalar[i - 1] || '';
            var dolu = String(mevcut[i] || '').trim();
            /* Varsayılan: yalnız BOŞ haftalar işaretli gelir — öğretmenin
               yazdıklarına kazara dokunulmasın. */
            satir +=
              '<label class="llo-satir" style="display:flex; gap:11px; align-items:flex-start;' +
              ' padding:9px 11px; border-bottom:1px solid #F2EAE2; cursor:pointer;' +
              (dolu ? ' background:#FFFBF5;' : '') + '">' +
                '<input type="checkbox" class="llo-kutu" data-h="' + i + '"' +
                  (dolu ? '' : ' checked') + ' onchange="llOneriSayacTazele()"' +
                  ' style="margin-top:3px; width:17px; height:17px; flex:none; cursor:pointer;">' +
                '<span style="flex:none; width:30px; font-weight:800; color:#8E44AD;">' + i + '</span>' +
                '<span style="flex:1; min-width:0;">' +
                  '<span style="display:block; color:#4B5563; line-height:1.45;">' + behKacis(t) + '</span>' +
                  (dolu
                    ? '<span style="display:block; margin-top:3px; font-size:.83rem; color:#B5670A;">' +
                      'Şu an yazılı: ' + behKacis(dolu.length > 90 ? dolu.slice(0, 90) + '…' : dolu) +
                      '</span>'
                    : '') +
                '</span>' +
              '</label>';
        }
        /* HANGİ PROGRAMIN PLANI — öğretmen hangi müfredata bakıyor, görsün.
           Metin sistem/kazanimoneri.js'teki `program` alanından gelir; alan
           boşsa şerit hiç basılmaz. */
        var programSerit = oneri.program
          ? '<div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;' +
            ' padding:9px 13px; border-radius:10px; background:#F1F5F9; color:#475569;' +
            ' font-size:.88rem; line-height:1.4;">' +
              '<span aria-hidden="true" style="flex:none; width:7px; height:7px;' +
              ' border-radius:50%; background:#8E44AD;"></span>' +
              '<span><b style="color:#334155;">Kaynak program:</b> ' +
              behKacis(oneri.program) + '</span>' +
            '</div>'
          : '';

        govde = programSerit +
          '<div style="background:#F4ECFA; border:1px solid #DCC6EC; border-radius:12px;' +
          ' padding:13px 15px; margin-bottom:14px;">' +
            '<label style="display:flex; gap:10px; align-items:flex-start; cursor:pointer;">' +
              '<input type="checkbox" id="lloHedef" checked style="margin-top:3px; width:17px; height:17px; flex:none;">' +
              '<span><b style="color:#6C3483;">🎯 Yıl sonu hedefi</b>' +
              '<span style="display:block; margin-top:4px; color:#4B5563; line-height:1.5;">' +
              behKacis(oneri.hedef) + '</span></span>' +
            '</label>' +
          '</div>' +
          '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
            '<button type="button" onclick="llOneriSec(\'bos\')" class="llo-mini">Boş haftaları seç</button>' +
            '<button type="button" onclick="llOneriSec(\'hepsi\')" class="llo-mini">Tümünü seç</button>' +
            '<button type="button" onclick="llOneriSec(\'hic\')" class="llo-mini">Temizle</button>' +
          '</div>' +
          '<div style="border:1px solid #F2EAE2; border-radius:12px; overflow:hidden;">' + satir + '</div>';
    }

    var perde = document.createElement('div');
    perde.id = 'llOneriPerde';
    perde.style.cssText = 'position:fixed; inset:0; z-index:2147482000; background:rgba(30,20,10,.55);' +
        'display:flex; align-items:center; justify-content:center; padding:18px;';
    perde.onclick = function (e) { if (e.target === perde) llOneriKapat(); };
    perde.innerHTML =
      '<div style="width:min(720px,100%); max-height:92vh; display:flex; flex-direction:column;' +
      ' background:#fff; border-radius:20px; overflow:hidden; box-shadow:0 24px 60px rgba(0,0,0,.3);">' +
        '<div style="display:flex; align-items:center; gap:12px; padding:15px 18px;' +
        ' background:#8E44AD; color:#fff; flex-wrap:wrap;">' +
          '<b style="flex:1; min-width:150px; font-size:1.05rem;">Yöneticinin tavsiyesi</b>' +
          '<select onchange="llOneriSinifSec(this.value)" style="border:none; border-radius:9px;' +
          ' padding:7px 10px; font-family:inherit; font-weight:700; cursor:pointer;">' +
            '<option value="">Sınıf seç…</option>' + secenekler +
          '</select>' +
          '<button type="button" onclick="llOneriKapat()" style="border:none; border-radius:9px;' +
          ' padding:7px 13px; cursor:pointer; background:rgba(255,255,255,.2); color:#fff;' +
          ' font-family:inherit; font-weight:700;">Kapat</button>' +
        '</div>' +
        '<div style="padding:16px 18px; overflow-y:auto; flex:1;">' + govde + '</div>' +
        (oneri
          ? '<div style="padding:13px 18px; border-top:1px solid #F2EAE2; display:flex;' +
            ' align-items:center; gap:12px; flex-wrap:wrap;">' +
              '<span id="lloSayac" style="flex:1; min-width:160px; color:#5A4034; font-size:.93rem;"></span>' +
              '<button type="button" onclick="llOneriAktar()" style="border:none; border-radius:11px;' +
              ' padding:11px 20px; cursor:pointer; background:#27AE60; color:#fff;' +
              ' font-family:inherit; font-weight:800;">Seçilenleri aktar</button>' +
            '</div>'
          : '') +
      '</div>';
    document.body.appendChild(perde);

    /* mini tuş stili (bir kez) */
    if (!document.getElementById('lloStil')) {
        var st = document.createElement('style');
        st.id = 'lloStil';
        st.textContent = '.llo-mini{border:1px solid #DCC6EC; background:#fff; color:#6C3483;' +
            'border-radius:999px; padding:6px 13px; cursor:pointer; font-family:inherit;' +
            'font-weight:700; font-size:.86rem;} .llo-mini:hover{background:#F4ECFA;}' +
            '.llo-satir:last-child{border-bottom:none;}';
        document.head.appendChild(st);
    }
    llOneriSayacTazele();
}
window.llOneriCiz = llOneriCiz;

function llOneriSec(ne) {
    document.querySelectorAll('#llOneriPerde .llo-kutu').forEach(function (k) {
        var h = k.getAttribute('data-h');
        var dolu = String((data.levels[curLId].planText || {})[h] || '').trim();
        k.checked = (ne === 'hepsi') ? true : (ne === 'hic') ? false : !dolu;
    });
    llOneriSayacTazele();
}
window.llOneriSec = llOneriSec;

function llOneriSayacTazele() {
    var el = document.getElementById('lloSayac');
    if (!el) return;
    var sec = 0, uzeri = 0;
    document.querySelectorAll('#llOneriPerde .llo-kutu').forEach(function (k) {
        if (!k.checked) return;
        sec++;
        var h = k.getAttribute('data-h');
        if (String((data.levels[curLId].planText || {})[h] || '').trim()) uzeri++;
    });
    el.innerHTML = '<b>' + sec + '</b> hafta aktarılacak.' +
        (uzeri ? ' <span style="color:#B03A2E;">' + uzeri +
                 ' tanesi dolu — üzerine yazılacak.</span>' : '');
}
window.llOneriSayacTazele = llOneriSayacTazele;

function llOneriAktar() {
    if (curLId === null || !data.levels[curLId] || !_llOneriSinif) return;
    var oneri = KidefKazanimOneri.al(_llOneriSinif);
    if (!oneri) return;
    var lv = data.levels[curLId];
    if (!lv.planText) lv.planText = {};

    var secili = [];
    document.querySelectorAll('#llOneriPerde .llo-kutu').forEach(function (k) {
        if (k.checked) secili.push(parseInt(k.getAttribute('data-h'), 10));
    });
    var hedefKutu = document.getElementById('lloHedef');
    var hedefAl = hedefKutu && hedefKutu.checked;
    if (!secili.length && !hedefAl) {
        if (typeof showCustomAlert === 'function') showCustomAlert('Hiçbir şey seçilmedi.');
        return;
    }

    var uzeri = secili.filter(function (h) {
        return String(lv.planText[h] || '').trim();
    }).length;

    var yaz = function () {
        secili.forEach(function (h) { lv.planText[h] = oneri.haftalar[h - 1] || ''; });
        if (hedefAl) lv.yilHedefi = oneri.hedef;
        save();
        llOneriKapat();
        renderPlan();
        if (typeof showCustomAlert === 'function') {
            showCustomAlert(secili.length + ' hafta planına aktarıldı.');
        }
    };

    if (uzeri && typeof showCustomConfirm === 'function') {
        showCustomConfirm('Seçtiğin haftalardan ' + uzeri +
            ' tanesinde yazılı kazanım var. Üzerine yazılsın mı?').then(function (e) {
            if (e) yaz();
        });
    } else { yaz(); }
}
window.llOneriAktar = llOneriAktar;

function updateLevelPlanText(weekIndex, value) {
    if (curLId === null || !data.levels[curLId]) return;
    
    // Veriyi seviye (level) altına kaydediyoruz
    data.levels[curLId].planText[weekIndex] = value;
    
    // LocalStorage veya Database kaydını burada tetikleyin
    save(); 
}



function togglePlanStatus(week, status) {
    let cls = data.levels[curLId].classes[curCId];
    if(!cls.planStatus) cls.planStatus = {};
    cls.planStatus[week] = status;
    save();
}

function updatePlanText(week, text) {
    let cls = data.levels[curLId].classes[curCId];
    if(!cls.planText) cls.planText = {};
    cls.planText[week] = text;
    save();
}

// Benzersiz 6 haneli kod üretme fonksiyonu
function generateStudentCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Okunurluk için 0, O, 1, I hariç
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function showTab(tabIndex) {
    // 1. Tüm sekmelerin 'active' sınıfını kaldır
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => tab.classList.remove('active'));

    // 2. Tüm panellerin 'active' sınıfını kaldır
    const panels = document.querySelectorAll('.tab-panel');
    panels.forEach(panel => panel.classList.remove('active'));

    // 3. Tıklanan sekmeyi aktif yap
    if (tabs[tabIndex - 1]) {
        tabs[tabIndex - 1].classList.add('active');
    }

    // 4. İlgili paneli göster
    const activePanel = document.getElementById('tab' + tabIndex);
    if (activePanel) {
        activePanel.classList.add('active');
        
        // Eğer Görev Gönder sekmesi (9) açıldıysa listeyi yükle
        if (tabIndex === 9) {
            renderMissions();
        }
    }
}

// 10 Adet Arapça Ödev Başlığı
const arabicMissions = [
    "Harflerin Yazılış Pratiği", "Tanışma Diyaloğu Ezberi", "Sayılar (1-20) Çalışması",
    "Mutfak Gereçleri Eşleştirme", "Saatler ve Zaman Kavramı", "Vücudun Bölümleri Testi",
    "Günlük Rutin Yazma", "Aile Bireyleri Tanıtımı", "Mevsimler ve Hava Durumu", "Meslekler Görsel Seti"
];

let activePatchIdx = null;

function renderMissions() {
    const container = document.getElementById('mission-list');
    const stuList = document.getElementById('m-student-list');
    if (!container) return;
    container.innerHTML = '';

    // Öğrenci listesini güncelle (Tekil öğrenci seçimi için)
    if (curLId && curCId && data.levels[curLId].classes[curCId]) {
        stuList.innerHTML = data.levels[curLId].classes[curCId].students.map((s, i) => 
            `<option value="${i}">${s.name}</option>`
        ).join('');
    }

    // 10 Başlığı Döngüyle Oluştur
    arabicMissions.forEach((title, i) => {
        const patchKey = `mission_patch_${i}`;
        const hasPatch = (localStorage.getItem(patchKey) || "").length > 0;
        
        const card = document.createElement('div');
        card.className = 'mission-card'; // CSS'teki mission-card stilini kullanır
        card.style.padding = '15px';
        card.style.position = 'relative';

        card.innerHTML = `
            <h4 class="marhey-text" style="font-size:1rem; margin-bottom:5px;">${title}</h4>
            <p style="font-size:0.75rem; color:${hasPatch ? '#27ae60' : '#7f8c8d'}; margin-bottom:10px;">
                ${hasPatch ? llIcon('onay')+' Yama Hazır' : llIcon('not')+' Yama Bekliyor'}
            </p>
            <div style="display:flex; gap:5px;">
                <button onclick="openPatchModal(${i})" class="tool-btn btn-reset" style="flex:1; padding:5px; font-size:11px;">${llIcon('araclar')} Yama</button>
                <button onclick="sendMissionFinal(${i}, '${title}')" class="tool-btn btn-start" style="flex:1.5; padding:5px; font-size:11px;">${llIcon('gonder')} Gönder</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function toggleMTarget() {
    const type = document.getElementById('m-target-type').value;
    document.getElementById('m-student-select-wrap').style.display = (type === 'student') ? 'block' : 'none';
}

function sendMissionFinal(idx, title) {
    // 1. Arayüzdeki form verilerini al
    const deadline = document.getElementById('m-deadline').value;
    const duration = document.getElementById('m-duration').value;
    const target = document.getElementById('m-target-type').value;
    // Yerel hafızadaki yama (kod) bilgisini al
    const patch = localStorage.getItem(`mission_patch_${idx}`) || "";

    // 2. Güvenlik kontrolü
    if (!deadline) {
        alert("Lütfen son teslim tarihini seçin!");
        return;
    }

    // 3. Görev objesini oluştur (Paketle)
    const newMission = {
        id: Date.now(), // Takip için benzersiz ID
        title: title,
        deadline: deadline,
        duration: duration || "Belirtilmedi",
        target: target,
        patchCode: patch,
        status: "Bekliyor", // Başlangıç durumu
        sentDate: new Date().toLocaleDateString('tr-TR')
    };

    // 4. Hedef kitleye göre veriyi dağıt (Adrese teslim)
    if (target === 'student') {
        // Sadece seçilen tek bir öğrenciye gönder
        const sIdx = document.getElementById('m-student-list').value;
        let stu = data.levels[curLId].classes[curCId].students[sIdx];
        
        if (!stu.personalMissions) stu.personalMissions = [];
        stu.personalMissions.push(newMission);
        
    } else if (target === 'class') {
        // Mevcut sınıftaki TÜM öğrencilere tek tek ekle
        let students = data.levels[curLId].classes[curCId].students;
        students.forEach(stu => {
            if (!stu.personalMissions) stu.personalMissions = [];
            stu.personalMissions.push({...newMission}); // Her öğrenciye kopyasını gönder
        });
        
    } else if (target === 'level') {
        // Bu seviyedeki (Örn: tüm 9'lar) tüm sınıfların tüm öğrencilerine gönder
        let allOpenClasses = data.levels[curLId].classes;
        for (let classId in allOpenClasses) {
            allOpenClasses[classId].students.forEach(stu => {
                if (!stu.personalMissions) stu.personalMissions = [];
                stu.personalMissions.push({...newMission});
            });
        }
    }

    // 5. Değişiklikleri hem Local'e hem Firebase'e kaydet
    save(); 
    
    // 6. Başarı mesajı ve tabloyu güncelleme (varsa)
    alert(`"${title}" görevi başarıyla kodlandı ve hedeflere gönderildi!`);
    
    // Eğer varsa gönderilenler tablosunu tazele
    if (typeof updateSentMissionsTable === "function") {
        updateSentMissionsTable();
    }
}

function generateUniqueCode(prefix = "TCH") {
    const numbers = Math.floor(1000 + Math.random() * 9000); // 4 haneli rastgele sayı
    return `${prefix}-${numbers}`;
}

// Yama (Patch) İşlemleri
function openPatchModal(idx) {
    activePatchIdx = idx;
    const savedPatch = localStorage.getItem(`mission_patch_${idx}`) || "";
    document.getElementById('patchCodeInput').value = savedPatch;
    document.getElementById('patchTitle').innerText = arabicMissions[idx] + " Yaması";
    document.getElementById('patchModal').style.display = 'block';
}

function closePatchModal() {
    document.getElementById('patchModal').style.display = 'none';
}

function savePatch() {
    const code = document.getElementById('patchCodeInput').value;
    localStorage.setItem(`mission_patch_${activePatchIdx}`, code);
    closePatchModal();
    renderMissions(); // Görünümü tazele
}
/* Geri Sayim / Kronometre: paneli TAM EKRAN yapar (sinif projeksiyonu icin).
   Ayni tusa tekrar basmak ya da Esc tam ekrandan cikarir. */
function llTamEkran(id) {
    var el = document.getElementById(id);
    if (!el) return;
    try {
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        if (el.requestFullscreen) el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch (e) { }
}
window.llTamEkran = llTamEkran;

// Eski switchTab ve showTab fonksiyonlarını SİLİP bunu yapıştırın
/* AÇIK SINIFIN KİMLİĞİ — DIŞARIYA (06.10.2026)
   curLId/curCId bu dosyanın içinde yaşıyor; sistem/sinifmateryal.js
   sınıfın seviyesini bulabilsin diye küçük bir pencere açıldı. Yazma
   yetkisi yok, yalnız okuma. */
function llAktifSinif() {
    try {
        return {
            lId: (typeof curLId !== 'undefined') ? curLId : null,
            cId: (typeof curCId !== 'undefined') ? curCId : null
        };
    } catch (e) { return { lId: null, cId: null }; }
}
window.llAktifSinif = llAktifSinif;

function switchTab(idx) {
    // 1. Tüm butonlardan ve panellerden 'active' sınıfını kaldır
    const tabs = document.querySelectorAll('.tab');
    const panels = document.querySelectorAll('.tab-panel');
    
    tabs.forEach(t => t.classList.remove('active'));
    panels.forEach(p => p.classList.remove('active'));

    // 3. Panel eslemesi — SADELESTIRME: Performans/Sinavlar/Genel Sonuc artik
    // tab0 icinde MOD, Geri Sayim/Kronometre/Takim ise tab4 icinde ARAC olarak
    // yasar. Eski numaralar geriye donuk calissin diye moda cevrilir.
    let panelId = "";
    switch(idx) {
        /* Üstteki "Öğrenciler" tuşu artık HER ZAMAN liste moduna döner; eskiden
           son seçili hapta kalıp hiçbir şey yapmıyormuş gibi görünüyordu. */
        case 0: panelId = "tab0"; llNotModu = 'liste'; break;  // Öğrenciler (mod haplı)
        case 1: panelId = "tab0"; llNotModu = 'hw'; break;     // -> Performans modu
        case 2: panelId = "tab0"; llNotModu = 'ex'; break;     // -> Sınavlar modu
        case 3: panelId = "tab0"; llNotModu = 'res'; break;    // -> Genel Sonuç modu
        case 4: panelId = "tab4"; break;                       // Sınıf Araçları
        case 5: panelId = "tab0"; llNotModu = 'gorev'; break;   // -> Görev Gönder modu
        case 6: panelId = "tab4"; llAracModu = 'sayim'; break; // -> Geri Sayım aracı
        case 7: panelId = "tab4"; llAracModu = 'kron'; break;  // -> Kronometre aracı
        case 8: panelId = "tab4"; llAracModu = 'takim'; break; // -> Takım aracı
        case 9: panelId = "tab8"; break;                       // Haftalık Plan
        /* 10 = Veli & Durum: ARTIK SEKME DEGIL. Ogretmen profilinde,
           "Kisisel Bilgilerim"in altindaki akordiyonda yasiyor. Eski
           cagrilar (kisayol, gecmis bag) bosa dusmesin diye oraya yollanir. */
        case 10: if (typeof llTaramaAc === 'function') llTaramaAc(); return;
        case 11: panelId = "tab0"; llNotModu = 'etkinlik'; break; // -> Etkinlikler modu
        /* MATERYALLER (06.10.2026): açık sınıfın seviyesine ait İmam Hatip
           belgeleri ve etkinlik kartları. Panelin içini
           sistem/sinifmateryal.js çizer. */
        case 13: panelId = "tab13"; break;
    }

    // 2. Tıklanan butonu aktif yap — birlesen sekmelerde ana tus vurgulanir.
    /* 1-3 (Performans/Sınavlar/Genel Sonuç) ile 5 (Görev Gönder) ve 11
       (Etkinlikler) artık Öğrenciler sekmesinin MODLARI: hepsi 0 numaralı
       tuşu yakar. 6-8 ise Sınıf Araçları'nın araçlarıdır. */
    const gorselIdx = ((idx >= 1 && idx <= 3) || idx === 5 || idx === 11) ? 0
                    : ((idx >= 6 && idx <= 8) ? 4 : idx);
    let aktifTus = null;
    tabs.forEach(t => {
        const oc = t.getAttribute('onclick') || '';
        if (oc.indexOf('switchTab(' + gorselIdx + ')') >= 0) aktifTus = t;
    });
    if (aktifTus) aktifTus.classList.add('active');
    /* Sinif adi rozeti = Ogrenciler sekmesi. Turuncu vurgu YALNIZ o sekme
       acikken; Haftalik Plan gibi baska bir sekmeye gecince soner. */
    try {
        var _rozet = document.getElementById('active-class-title');
        if (_rozet) _rozet.classList.toggle('aktif', gorselIdx === 0);
    } catch (e) { }

    const targetPanel = document.getElementById(panelId);
    if (targetPanel) {
        targetPanel.classList.add('active');
    }

    // 4. Veri render işlemlerini tetikle
    if(panelId === 'tab0') llNotModSec(llNotModu);
    if(panelId === 'tab4') llAracSec(llAracModu);
    if(panelId === 'tab8') renderPlan();
    /* Materyaller: ağır (SVG'li kartlar), bu yüzden yalnız sekme açılınca
       ve sınıf değiştiyse çizilir. */
    if(panelId === 'tab13') { try { if (window.KidefSinifMateryal) KidefSinifMateryal.ciz(); } catch(e){} }
    /* Görev Gönder ve Etkinlikler tetiklemesi llNotModSec içine taşındı.
       Veli & Durum taraması artık profildeki #tpTarama akordiyonunda. */
}

/* ==========================================================================
   TEK LISTE, MOD HAPLARI — Ogrenciler sekmesi icindeki gorunum secici.
   Ayni ogrenci listesi yerinde durur; hap degisince yalnizca sag taraftaki
   sutunlar (yonetim / performans / sinav / genel sonuc) degisir.
   ========================================================================== */
let llNotModu = 'liste';     // 'liste' | 'hw' | 'ex' | 'res' | 'gorev' | 'etkinlik'
/* GOREV GONDER ve ETKINLIKLER de burada yasar: eskiden ust seritte ayri
   sekmelerdi (tab9 / tab11), artik Performans/Sinavlar/Genel Sonuc ile ayni
   hap seridinde. Govdeleri hala #tab9 ve #tab11 kimlikli kutular oldugu icin
   gorev.js'e HIC dokunulmadi; yalnizca yerleri ve gorunurlukleri degisti. */
/* 'kura' de bir mod: Kurayla Sec, Sinif Araclari sekmesinden buraya tasindi.
   Serit sirasi: Liste - Kura - Performans - Sinavlar - Gorev - Etkinlik - Genel Sonuc.
   02.12.2026'dan beri: Liste - Performans - Sinavlar - Kura - Gorev - Etkinlik - Genel Sonuc
   (PERFORMANS VE SINAVLAR AÇIKTA, bkz. LİSTE MENÜSÜ'nün sonu). */
const LL_MODLAR = ['kura', 'hw', 'ex', 'res', 'gorev', 'etkinlik'];
function llNotModSec(m) {
    llNotModu = (LL_MODLAR.indexOf(m) >= 0) ? m : 'liste';
    const esle = { liste: 'llModListe', kura: 'llAracKura', hw: 'llModPerf', ex: 'llModSinav',
                   res: 'llModSonuc', gorev: 'tab9', etkinlik: 'tab11' };
    Object.keys(esle).forEach(k => {
        const el = document.getElementById(esle[k]);
        if (el) el.style.display = (k === llNotModu) ? '' : 'none';
    });
    document.querySelectorAll('#llNotModlar .ll-mod-hap').forEach(b => {
        b.classList.toggle('aktif', b.getAttribute('data-mod') === llNotModu);
    });
    if (llNotModu === 'liste') renderStudents();
    else if (llNotModu === 'kura') {
        if (typeof renderActivityButtons === 'function') renderActivityButtons();
        if (typeof renderActivityStatus === 'function') renderActivityStatus();
    }
    else if (llNotModu === 'hw') renderGrades('hw');
    else if (llNotModu === 'ex') renderGrades('ex');
    else if (llNotModu === 'res') renderResults();
    else if (llNotModu === 'gorev')    llGvPanel('tab9',  'sekmeGorevCiz',    'Görev Gönder', 0);
    else if (llNotModu === 'etkinlik') llGvPanel('tab11', 'sekmeEtkinlikCiz', 'Etkinlikler',  0);
}
window.llNotModSec = llNotModSec;

/* --------------------------------------------------------------------
   GÖREV GÖNDER / ETKİNLİKLER gövdesini çizer.
   Bu iki panelin içeriğini sistem/gorev.js (GV) yazar. GV, index.html'in
   EN SONUNDA yüklendiği ve öğretmen rolü Firebase'den GEÇ geldiği için
   hapa erken basıldığında panel bomboş kalıp "tuş çalışmıyor" gibi
   görünebiliyordu. Burada üç durum da açıkça karşılanır:
     1) GV hazır + öğretmen  -> normal çizim
     2) GV hazır + rol gelmemiş / öğrenci -> açıklayıcı not
     3) GV henüz yok -> "Yükleniyor" + kısa aralıklarla 3 sn tekrar dener
   -------------------------------------------------------------------- */
function llGvNot(baslik, mesaj) {
    return '<h3 style="margin:0 0 6px; color:#9C3B0C;">' + baslik + '</h3>' +
           '<div style="text-align:center; padding:26px 12px; color:#8B6A57; background:#FFF8F2;' +
           ' border:1px dashed #F0C9A6; border-radius:14px; font-size:.9rem;">' + mesaj + '</div>';
}
function llGvPanel(kutuId, islev, baslik, deneme) {
    const el = document.getElementById(kutuId);
    if (!el) return;
    const beklenenMod = (kutuId === 'tab9') ? 'gorev' : 'etkinlik';
    if (window.GV && typeof GV[islev] === 'function') {
        try { GV[islev](); } catch (e) { }
        /* sekmeGorevCiz/sekmeEtkinlikCiz öğretmen değilse hiç yazmadan döner */
        if (!el.innerHTML.trim()) {
            el.innerHTML = llGvNot(baslik,
                'Bu bölüm yalnızca <b>öğretmen</b> ve <b>yönetici</b> hesaplarında görünür. ' +
                'Öğretmen olarak giriş yaptıysanız sayfayı bir kez yenileyin.');
        }
        return;
    }
    deneme = deneme || 0;
    if (deneme < 20) {
        if (!el.innerHTML.trim()) el.innerHTML = llGvNot(baslik, 'Yükleniyor…');
        setTimeout(function () {
            if (llNotModu === beklenenMod) llGvPanel(kutuId, islev, baslik, deneme + 1);
        }, 150);
    } else {
        el.innerHTML = llGvNot(baslik,
            'Görev sistemi (<code>sistem/gorev.js</code>) yüklenemedi. ' +
            'Sayfayı <b>Ctrl/⌘ + Shift + R</b> ile yenilemeyi deneyin.');
    }
}
window.llGvPanel = llGvPanel;

/* SINIF ARACLARI — kura / geri sayim / kronometre / takim tek sekmede. */
/* KURAYLA SEC BURADAN CIKTI: artik Ogrenciler seridinde bir mod
   (llNotModSec -> 'kura'). Araclar seridinde geri sayim, kronometre ve
   takim kaldi; varsayilan geri sayim. */
let llAracModu = 'saat';    // 'saat' | 'sayim' | 'kron' | 'takim' — SAAT İLK (02.12.2026): varsayılan araç Saat
function llAracSec(m) {
    /* SAAT İLK (02.12.2026) — öğretmen: "saat te ekle saniyeli olsun, saat sekmesi en başta olsun". Saat ilk ve
       varsayılan araç; içini sistem/sinifsaat.js çizer, başka araca geçilince sayacı durur. */
    llAracModu = (m === 'sayim' || m === 'kron' || m === 'takim') ? m : 'saat';
    const esle = { saat: 'llAracSaat', sayim: 'llAracSayim', kron: 'llAracKron', takim: 'llAracTakim' };
    Object.keys(esle).forEach(k => {
        const el = document.getElementById(esle[k]);
        if (el) el.style.display = (k === llAracModu) ? '' : 'none';
    });
    document.querySelectorAll('#llAracHaplar .ll-mod-hap').forEach(b => {
        b.classList.toggle('aktif', b.getAttribute('data-arac') === llAracModu);
    });
    if (llAracModu === 'takim' && typeof llTakimCiz === 'function') llTakimCiz();
    try { if (window.KidefSinifSaat) { if (llAracModu === 'saat') KidefSinifSaat.ciz(); else KidefSinifSaat.durdur(); } } catch (e) { }
}
window.llAracSec = llAracSec;


/* ---------------------------------------------------------------
   AÇIK SINIFI HATIRLA
   Öğretmen sınıf listesini açıp siteyi gezdiğinde (anasayfa, bir kart,
   profil, okul penceresi...) Listelerim'e döndüğünde liste kapalı
   geliyordu: veri yeniden yüklenirken curLId/curCId sıfırlanıyor ve
   hiçbir sınıf seçili kalmıyordu. Artık son açılan sınıf kullanıcı
   kimliğiyle birlikte cihazda saklanıyor; Listelerim yeniden açıldığında
   o sınıf kendiliğinden geri açılıyor.
   --------------------------------------------------------------- */
var LL_SON_ANAHTAR = 'll_son_sinif';
function llKimlik() {
    try {
        var u = (window.firebase && firebase.auth && firebase.auth().currentUser) || null;
        return u ? u.uid : '';
    } catch (e) { return ''; }
}
function llSonSinifYaz(lId, cId) {
    try { localStorage.setItem(LL_SON_ANAHTAR, JSON.stringify({ u: llKimlik(), l: lId, c: cId })); } catch (e) { }
}
function llSonSinifOku() {
    try {
        var k = JSON.parse(localStorage.getItem(LL_SON_ANAHTAR) || 'null');
        if (!k || !k.l || !k.c) return null;
        var u = llKimlik();
        if (u && k.u && k.u !== u) return null;          /* başka hesabın sınıfı açılmasın */
        return k;
    } catch (e) { return null; }
}
/* Listelerim açıldığında son sınıfı geri aç (zaten bir sınıf açıksa dokunma). */
function llSonSinifAc() {
    try {
        if (typeof curCId !== 'undefined' && curCId) return false;
        if (typeof data === 'undefined' || !data || !data.levels) return false;
        var k = llSonSinifOku(); if (!k) return false;
        var lvl = data.levels[k.l];
        if (!lvl || !lvl.classes || !lvl.classes[k.c]) return false;
        selectClass(k.l, k.c);
        /* İçerik bölmesi kesin görünsün: veri yüklendikten sonra çalışan
           "sınıf seçin" yer tutucusu paneli gizlemiş olabiliyor. */
        try {
            var c = document.getElementById('content'); if (c) c.style.display = 'block';
            var h = document.getElementById('ll-select-hint'); if (h) h.style.display = 'none';
            var t = document.querySelector('#content .tabs'); if (t) t.style.display = '';
        } catch (e) { }
        return true;
    } catch (e) { return false; }
}
window.llSonSinifAc = llSonSinifAc;

/* SINIF LISTESINI GERI AC — VERIYI BEKLEYEREK.
   llSonSinifAc() tek seferliktir: "data" henuz buluttan gelmediyse
   sessizce vazgecer. Ogretmen anasayfaya gidip geri donunce (ya da
   sayfa yenilenince) veri 1-2 saniye sonra geliyor, bu yuzden liste
   kapali kaliyordu. Burada veri gelene kadar kisa araliklarla denenir.
   Kayitli sinif yoksa hic beklenmez. */
/* Sinif paneli GERCEKTEN acik mi? curCId dolu olsa bile veri tazelenince
   panel "sinif secin" yer tutucusuna donebiliyor; o hâlde acik sayilmaz. */
function llSinifGorunurMu() {
    try {
        if (typeof curCId === 'undefined' || !curCId) return false;
        var h = document.getElementById('ll-select-hint');
        if (h && getComputedStyle(h).display !== 'none') return false;
        return true;
    } catch (e) { return false; }
}
function llSonSinifAcBekle(sureMs) {
    function dur() {
        if (window._llBeklemeId) { clearInterval(window._llBeklemeId); window._llBeklemeId = 0; }
    }
    dur();
    if (llSinifGorunurMu()) return true;                    /* zaten ekranda */
    try { if (!llSonSinifOku() && !(typeof curCId !== 'undefined' && curCId)) return false; }
    catch (e) { return false; }                             /* açılacak sınıf yok */

    var bitis = Date.now() + (sureMs || 8000);
    function dene() {
        /* 1) curCId dolu ama panel yer tutucuda kalmış → aynı sınıfı yeniden seç */
        try {
            if (typeof curCId !== 'undefined' && curCId && typeof curLId !== 'undefined' && curLId &&
                typeof selectClass === 'function' && typeof data !== 'undefined' && data && data.levels &&
                data.levels[curLId] && data.levels[curLId].classes &&
                data.levels[curLId].classes[curCId]) {
                selectClass(curLId, curCId);
            }
        } catch (e) { }
        /* 2) hiç sınıf seçili değilse kayıttaki sınıfı aç */
        try { llSonSinifAc(); } catch (e) { }
        if (llSinifGorunurMu() || Date.now() > bitis) { dur(); return true; }
        return false;
    }
    if (dene()) return true;
    window._llBeklemeId = setInterval(dene, 200);
    return false;
}
window.llSinifGorunurMu = llSinifGorunurMu;
window.llSonSinifAcBekle = llSonSinifAcBekle;

function selectClass(lId, cId, element) {
    if (!data || !data.levels[lId]) return;

    /* TAM EKRAN KALDIRILDI: sinif acilinca tarayici tam ekrana geciyordu.
       Ogretmen sekmeler/adres cubugu kaybolunca sitenin geri kalanina
       ulasamiyordu. Tam ekran artik yalnizca ISTEGE BAGLI: llTamEkranDegistir()
       tusuyla acilir/kapanir (window.llTamEkranAc duruyor). */

    // 1. Önce sidebar'daki TÜM sınıflardan aktiflik sınıfını temizle
    document.querySelectorAll('.class-item').forEach(item => {
        item.classList.remove('active-class');
    });

    // 2. Eğer bir HTML elementi (tıklanan link) gelmişse, onun kapsayıcısına vurgu ekle
    if (element) {
        const parentItem = element.closest('.class-item');
        if (parentItem) parentItem.classList.add('active-class');
    } else {
        // Eğer element gelmemişse (otomatik seçim durumunda), DOM üzerinden bulmaya çalış
        const allLinks = document.querySelectorAll('.class-link');
        allLinks.forEach(link => {
            // Linkin içindeki onclick metni kontrol ederek doğru sınıfı bul
            if (link.getAttribute('onclick').includes(`'${cId}'`)) {
                link.closest('.class-item').classList.add('active-class');
            }
        });
    }

    /* Mobilde sinif secilir secilmez cekmeceyi kapat -> icerik gorunsun. */
    try { if (typeof llCekmeceKapatMobil === 'function') llCekmeceKapatMobil(); } catch (e) { }

    // --- Mevcut seçim mantığınız (başlık güncelleme, tablo çizme vb.) ---
    const viewTitle = document.getElementById('viewTitle');
    const content = document.getElementById('content');
    if (content) content.style.display = 'block';
    var _h=document.getElementById('ll-select-hint'); if(_h) _h.style.display='none';
    var _t=document.querySelector('#content .tabs'); if(_t) _t.style.display='';

    curLId = lId; 
    curCId = cId;
    llSonSinifYaz(lId, cId);        /* siteyi gezip dönünce liste açık kalsın */
    
    if (viewTitle) {
    const className = data.levels[lId].classes[cId].name;
    // Yazı boyutunu 2.5rem (yaklaşık 40px) yaparak çok daha büyük bir başlık oluşturduk
    /* SINIF ADI = "OGRENCILER" SEKMESI.
       Eskiden ayri bir ogrenci simgesi vardi ve rozet okul penceresini
       aciyordu; ikisi de ayni yeri gosterdigi icin kafa karistiriyordu.
       Artik rozetin kendisi listeyi acan sekmedir (switchTab(0)); sinif
       DEGISTIRMEK icin cubuktaki OKUL tusu var.
       Bicim satir ici degil CSS'te (#ll-root #content .tabs #active-class-title):
       rozet oteki sekmeler gibi ancak KENDI sekmesi acikken vurgulanmali,
       bu da satir ici stille yapilamiyordu. */
    /* ROZET = ÖĞRENCİLER SEKMESİ + SINIF SEÇİCİ (05.10.2026)
       Öğretmen: "okul svg si sadece header de olsun, bi sınıf ismine
       basınca diğer tüm sınıflar listelensin". Sekme çubuğundaki okul
       tuşu kalkınca sınıf değiştirmenin panel içi yolu kalmamıştı.
       Eski iş (switchTab(0)) ÖNCE çalışır — alışkanlık bozulmasın —
       sonra sınıf listesi açılır. */
    /* Rozet bir AÇILIR MENÜ BAŞLIĞI gibi okunsun (05.10.2026 — öğretmen:
       "sınıf yazısında tıklanınca başka sınıfların olduğunu gösteren şık
       bi tasarım yap"): adın yanında toplam sınıf sayısı, sonunda ▾ oku.
       Sayı yalnız birden fazla sınıf varsa çıkar — tek sınıflı öğretmende
       anlamsız durmasın. */
    var _toplamSinif = 0;
    try {
        Object.keys((data && data.levels) || {}).forEach(function (l) {
            _toplamSinif += Object.keys((data.levels[l] && data.levels[l].classes) || {}).length;
        });
    } catch (e) { }
    /* AD ve OK AYRI HEDEF (05.10.2026 — öğretmen: "sınıf ismine basınca
       ilgili liste açılsın, diğer sınıflara geçmek için sınıf isimlerinin
       yanında bi ok olsun oradan değişilsin"):
           ad   → yalnız o sınıfın öğrenci listesi (switchTab 0)
           ok   → sınıf seçici (llSinifListesiAc)
       Eskiden rozete basınca ikisi birden oluyordu; listeye bakmak isteyen
       her seferinde karşısında menü buluyordu.
       Tek sınıfı olan öğretmende ok çıkmaz — gidecek başka sınıf yok. */
    viewTitle.innerHTML = `<span id="active-class-title" class="ll-sinif-rozet"` +
        ` onclick="switchTab(0)"` +
        ` title="Öğrenciler — ${behKacis(className)} sınıf listesi"` +
        ` role="button" tabindex="0">` +
        `<span class="rz-ad">${behKacis(className)}</span>` +
        (_toplamSinif > 1 ? `<span class="rz-say">${_toplamSinif}</span>` : '') +
        (_toplamSinif > 1
            ? `<button type="button" class="rz-ok" tabindex="0"` +
              ` title="Başka sınıfa geç — ${_toplamSinif} sınıf"` +
              ` aria-label="Başka sınıfa geç"` +
              ` onclick="event.stopPropagation(); llSinifListesiAc();">` +
              `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">` +
              `<path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4"` +
              ` stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
            : '') +
        `</span>`;
    /* MATERYAL RAPORU: artık başlığın yanında tuş yok — ekranın SOL
       kenarında, aşağıdan yukarıya yazılı dikey «RAPOR» dili var
       (sistem/materyalrapor.js → dil). Hangi sınıfın raporu açılacağını
       buradan bildiriyoruz (Geylani, 12.10.2026). */
    try { if (window.KidefMateryalRapor) KidefMateryalRapor.sinifSec(lId, cId); } catch (e) { }
    /* Emniyet: kap hangi kurala takilirsa takilsin gorunur kalsin. */
    viewTitle.style.setProperty('display', 'flex', 'important');
    viewTitle.style.alignItems = 'center';
    viewTitle.style.margin = '0 6px 0 0';
}

    switchTab(0); 
    /* Sınıf değişti: Materyaller sekmesi açıkken içeriği de değişsin
       (06.10.2026). Sekme kapalıysa çizim yapılmaz, sonraki açılışta. */
    try { if (window.KidefSinifMateryal) KidefSinifMateryal.ciz(); } catch (e) { }
    renderStudents();
    renderActivityButtons();

    // Kaldığımız yer bilgisini yükle
    const stayedPoint = document.getElementById('stayedPoint');
    if (stayedPoint) {
        stayedPoint.value = data.levels[lId].classes[cId].stayedPoint || "";
    }
}


// Kaldığımız yer bilgisini kaydetme fonksiyonu
function updateStayedPoint(val) {
    // Güvenlik: Sadece bir sınıf seçiliyse ve veri yapısı hazırsa kaydet
    if (curLId && curCId && data.levels[curLId] && data.levels[curLId].classes[curCId]) {
        data.levels[curLId].classes[curCId].stayedPoint = val;
        console.log("Kaldığımız yer kaydedildi: " + val);
        save(); // Veriyi yerel ve bulut hafızaya gönder
    } else {
        console.warn("Hata: Veri kaydedilecek sınıf seçili değil!");
    }
}

// renderPlan fonksiyonunu da güncellemek gerekebilir (daha önce eklemediysen)
function updateActivityTable() {
    const table = document.getElementById('activityStatusTable');
    if (!table) return;
    table.innerHTML = '';

    const header = table.insertRow();
    ['Etkinlik', 'Seçilen Öğrenciler'].forEach(text => {
        const th = document.createElement('th');
        th.innerText = text;
        header.appendChild(th);
    });

    for (const activity in activityPools) {
        const row = table.insertRow();
        row.insertCell(0).innerText = activity;
        const td = row.insertCell(1);

        activityPools[activity].forEach(name => {
            const box = document.createElement('div');
            
            // CSS'in çalışması için bu sınıfı mutlaka ekliyoruz
            box.classList.add('student-box');
            
            box.style.backgroundColor = getActivityColor(activity);
            box.style.padding = '5px 12px';
            box.style.borderRadius = '4px';
            box.style.color = 'white';
            box.style.display = 'inline-block';
            box.style.margin = '3px';
            box.style.position = 'relative'; 
            box.style.cursor = 'pointer';
            box.innerText = name;

            // Silme işlemi
            box.onclick = function() {
                llOnay(name + " kaydını silmek istiyor musunuz?", () => {
                    const index = activityPools[activity].indexOf(name);
                    if (index > -1) {
                        activityPools[activity].splice(index, 1);
                        if (typeof saveData === "function") saveData(); 
                        updateActivityTable(); 
                    }
                });
            };

            td.appendChild(box);
        });
    }
}
function modalAc() {
    var m=document.getElementById('login-modal'); if(m) m.style.display='flex';
}


// Modalın dışına tıklanarak kapanmasını engelleyen yapı
window.onclick = function(event) {
    let modal = document.getElementById("login-modal");
    // Bu kısmı boş bırakıyoruz veya dış tıklama kontrolünü siliyoruz.
    // Böylece sadece modalKapat() fonksiyonu tetiklendiğinde kapanacaktır.
}

function modalKapat() {
    var m=document.getElementById('login-modal'); if(m) m.style.display='none';
}

async function login() {
    const email = document.getElementById('email').value;
    const pass = document.getElementById('password').value;
    const hata = document.getElementById('hata-mesaji');

    if(email === "" || pass === "") {
        hata.innerText = "Lütfen tüm alanları doldurun.";
        hata.style.display = "block";
        return;
    }

    // Firebase entegrasyonu yapıldığında burası güncellenecek
    // Şimdilik simülasyon yapalım:
    if(email && pass) {
        alert("Giriş başarılı! Verileriniz senkronize ediliyor...");
        modalKapat();
        document.getElementById('login-nav-btn').innerHTML = llIcon('onay') + " " + behKacis(email);
        // document.getElementById('main-app').style.display = 'block';
    }
}

   // --- TEMEL VERİ YAPILARI ---
let data;

// Veriyi tazelemek için bu fonksiyonu kullanacağız
function loadDataFromLocal() {
    const localData = localStorage.getItem('schoolData');
    if (localData) {
        data = JSON.parse(localData);
        if (!data.levels) data.levels = {};
        console.log("Veriler hafızadan yüklendi.");
    }
    return localData;
}

// Sayfa ilk açıldığında kontrol et
const ilkKontrol = loadDataFromLocal();

/* ============== DEMO/ÖRNEK SINIF KURULMUYOR (08.10.2026) =============
   Öğretmen: "ilk giriş yapınca demo 1-3. sınıfları acaba firebase'ta
   kayıt olup öncekileri mi siliyor, demo sınıf kısmını tamamen silelim."

   Olan tam olarak buydu: tarayıcıda hiç kayıt yokken burada örnek bir
   sınıf listesi kuruluyordu. Giriş yapılır yapılmaz herhangi bir kayıt
   tetiklendiğinde (save) bu liste buluta yazılıp öğretmenin GERÇEK sınıf
   listesini eziyordu. Yeni bir cihazda bir kez olması, bütün cihazlarda
   sınıfların kaybolması için yetiyordu.

   ARTIK HİÇBİR ÖRNEK SINIF KURULMUYOR. Kayıt yoksa liste boş başlar;
   sınıflar yalnızca buluttan iner ya da öğretmenin kendi eklemesiyle
   oluşur. Daha önce kurulmuş örnek liste (1-3. seviye A/B/C ya da 5-10
   demo) varsa temizlenir. Öğretmenin kendi sınıflarına dokunulmaz —
   llDemoMu yalnızca bire bir örnek listeyi tanır.                     */
/* Bir veri yapisinda toplam kac sinif var? */
function llSinifSayisi(d) {
    var n = 0;
    try {
        var L = (d && d.levels) || {};
        Object.keys(L).forEach(function (x) { n += Object.keys((L[x] && L[x].classes) || {}).length; });
    } catch (e) { }
    return n;
}
/* Bu veri DEMO mu? (yeni 5-10 demosu ya da eski 1-3 demosu) */
function llDemoMu(d) {
    if (!d || !d.levels) return false;
    if (d.demo) return true;
    try {
        var L = d.levels, ids = Object.keys(L), i, l, c;
        if (ids.length === 6) {
            var yeni = true;
            for (i = 5; i <= 10; i++) {
                l = L['L' + i]; c = l && l.classes;
                if (!l || !c || Object.keys(c).length !== 1 ||
                    !c['C' + i + 'A'] || c['C' + i + 'A'].name !== i + 'A Demo Sınıfı') { yeni = false; break; }
            }
            if (yeni) return true;
        }
        if (ids.length === 3) {
            var eski = true;
            for (i = 1; i <= 3; i++) {
                l = L['L' + i]; c = l && l.classes;
                if (!l || l.name !== i + '. Seviye' || !c || Object.keys(c).length !== 3) { eski = false; break; }
                for (var j = 0; j < 3; j++) {
                    var h = ['A', 'B', 'C'][j], sn = c['C' + i + h];
                    if (!sn || sn.name !== i + '-' + h + ' Şubesi') { eski = false; break; }
                }
                if (!eski) break;
            }
            if (eski) return true;
        }
    } catch (e) { }
    return false;
}
/* KALAN DEMO ŞUBELER (21.10.2026) — öğretmen: "bazı öğretmenlerde bu demo sınıflar
   kalmışsa onları sil otomatik olarak". Gerçek sınıfların yanında kalan demo
   şubeler de silinir: «N-A Şubesi» (N 1-3) adlı ve içinde yalnız «N-A Öğrencisi k»
   adlı (hesabı bağlı olmayan) öğrenciler bulunan şube; boş «5A Demo Sınıfı».
   Adı değiştirilmiş ya da gerçek öğrenci eklenmiş şube demo sayılmaz. Boş kalan
   «N. Seviye» (1-3) ve demo 5-10 seviyeleri de kalkar. Dönüş: silinen şube sayısı. */
function llDemoSinifMi(c) {
    if (!c || typeof c !== 'object') return false;
    var ad = String(c.name || '').trim(), st = Array.isArray(c.students) ? c.students : [];
    var m = /^([1-3])-([ABC]) Şubesi$/.exec(ad);
    if (m) {
        var on = m[1] + '-' + m[2] + ' Öğrencisi ';
        for (var i = 0; i < st.length; i++) {
            var o = st[i], sn = String((o && o.name) || '').trim();
            if (!o || o.hesapUid || sn.indexOf(on) !== 0 || !/^\d{1,2}$/.test(sn.slice(on.length))) return false;
        }
        return true;
    }
    return /^(5|6|7|8|9|10)A Demo Sınıfı$/.test(ad) && !st.length;
}
function llDemoTemizle(d) {
    var n = 0;
    try {
        if (!d || typeof d !== 'object' || !d.levels) return 0;
        var L = d.levels;
        Object.keys(L).forEach(function (lId) {
            var l = L[lId], cls = (l && l.classes) || {}, silindi = 0;
            Object.keys(cls).forEach(function (cId) { if (llDemoSinifMi(cls[cId])) { delete cls[cId]; silindi++; } });
            n += silindi;
            var lAd = String((l && l.name) || '').trim();
            var demoSeviye = /^[1-3]\. Seviye$/.test(lAd) || (silindi > 0 && /^L(5|6|7|8|9|10)$/.test(lId));
            if (demoSeviye && !Object.keys(cls).length) { delete L[lId]; if (!silindi) n++; }
        });
        if (Array.isArray(d.levelOrder)) d.levelOrder = d.levelOrder.filter(function (id) { return !!L[id]; });
        if (n && d.demo) delete d.demo;
    } catch (e) { }
    return n;
}
window.llDemoTemizle = llDemoTemizle;
if (!ilkKontrol) {
    /* Hiç kayıt yok: boş başla ve YAZMA — tarayıcıda örnek liste kalmasın */
    data = { levels: {}, levelOrder: [] };
} else if (llDemoMu(data)) {
    /* Eski sürümlerden kalan örnek liste: temizle */
    data = { levels: {}, levelOrder: [] };
    try { localStorage.setItem('schoolData', JSON.stringify(data)); } catch (e) { }
    console.warn('Örnek (demo) sınıf listesi kaldırıldı.');
} else if (llDemoTemizle(data)) {
    /* gerçek sınıfların yanında kalan demo şubeler (21.10.2026) */
    try { localStorage.setItem('schoolData', JSON.stringify(data)); } catch (e) { }
    console.warn('Kalan demo şubeler kaldırıldı.');
}

// Global Değişkenler
let curLId = null, curCId = null;
let pools = {}; 
let alertCallback = null;
let audioCtx = null;

/* Gizli bolumdeki sabit pencereyi PROFILDEyken de gosterir.
   ONEMLI: pencere YERINDE birakilir (body'ye tasinmaz!) — tasinirsa
   #ll-root kapsamli stiller (agirlik satirlari vb.) kopar ve tasarim
   bozulur. Bunun yerine gizli bolum "gorunmez tasiyici" kipine alinir:
   bolum display:block ama visibility:hidden olur, yalniz pencere gorunur. */
function llGovdeyeAl(id) {
    try {
        var el = document.getElementById(id);
        if (!el) return;
        /* Onceki surum pencereyi body'ye tasidiysa kapsam icin GERI koy */
        var kok = document.getElementById('ll-root');
        /* #content'in içindeyse de köke al (25.12.2026): hiç sınıf açılmamışken #content gizlidir, içindeki pencere okul
           binasındaki dişliye basınca görünmüyordu. */
        if (kok && (el.parentElement === document.body || el.closest('#content'))) kok.appendChild(el);
        var sec = document.getElementById('listelerim-section');
        if (!sec) return;
        if (getComputedStyle(sec).display === 'none') sec.classList.add('ll-modal-tasiyici');
        /* Bekci: acik pencere kalmayinca tasiyici kipini kaldirir */
        if (!window._llTasiyiciBekci) {
            window._llTasiyiciBekci = setInterval(function () {
                var s = document.getElementById('listelerim-section');
                if (!s || !s.classList.contains('ll-modal-tasiyici')) return;
                var acikVar = ['lvlModal', 'tatilModal', 'behModal', 'skillModal', 'noteModal', 'defterModal'].some(function (mid) {
                    var m = document.getElementById(mid);
                    return m && m.style.display && m.style.display !== 'none';
                });
                if (!acikVar) s.classList.remove('ll-modal-tasiyici');
            }, 500);
        }
    } catch (e) { }
}
window.llGovdeyeAl = llGovdeyeAl;

function openTatiller() {
    llGovdeyeAl('tatilModal');
    const modal = document.getElementById('tatilModal');
    if (modal) {
        modal.style.display = 'flex';
    } else {
        console.error("Tatil modalı HTML içinde bulunamadı!");
    }
}

    /* --- SES SİSTEMİ (yumuşak) ---
       Eski sesler ham osilatördü: aniden başlayıp aniden kesiliyor, bu da
       sınıfta tiz bir "bip" ve baş/son çıtırtısı olarak duyuluyordu. Artık
       her ses YUMUŞAK GİRİŞ–SÖNÜM zarfından (attack/release) ve alçak geçiren
       süzgeçten geçer; ses düzeyi de düşürüldü. Kura sonucu tek tiz bip
       yerine iki notalı sakin bir çan sesidir. */
    function initAudio() {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    /* Tek yumuşak nota: f = frekans, sure = saniye, gecikme = saniye, tepe = ses düzeyi */
    function llTon(f, sure, gecikme, tepe) {
        try {
            initAudio();
            if (!audioCtx) return;
            if (audioCtx.state === 'suspended') audioCtx.resume();
            sure = sure || 0.5; gecikme = gecikme || 0; tepe = tepe || 0.085;
            var t0 = audioCtx.currentTime + gecikme;
            var osc = audioCtx.createOscillator();
            var suz = audioCtx.createBiquadFilter();
            var kaz = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, t0);
            suz.type = 'lowpass';
            suz.frequency.setValueAtTime(1600, t0);
            suz.Q.value = 0.7;
            kaz.gain.setValueAtTime(0.0001, t0);
            kaz.gain.exponentialRampToValueAtTime(tepe, t0 + 0.045);   /* yumuşak giriş */
            kaz.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);  /* yumuşak sönüm */
            osc.connect(suz); suz.connect(kaz); kaz.connect(audioCtx.destination);
            osc.start(t0);
            osc.stop(t0 + sure + 0.06);
        } catch (e) { }
    }
    /* Eski çağrılar bozulmasın: playBeep artık yumuşak tona yönlenir. */
    function playBeep(freq, dur) {
        llTon(freq || 523, Math.max(0.32, ((dur || 200) / 1000) * 2), 0, 0.08);
    }
    /* Kura sonucu: iki notalı sakin çan (Do → Sol) */
    function llKuraSesi() {
        llTon(523.25, 0.60, 0,    0.080);
        llTon(783.99, 0.85, 0.11, 0.065);
    }
    /* Artı / eksi puan: kısa ve yumuşak */
    function llPuanSesi(arti) {
        if (arti) { llTon(659.25, 0.45, 0, 0.070); llTon(880.00, 0.50, 0.08, 0.055); }
        else      { llTon(392.00, 0.55, 0, 0.065); }
    }

    // --- UYARI SİSTEMİ ---
    function showConfirm(title, text, icon, callback) {
        document.getElementById('alertTitle').innerText = title;
        document.getElementById('alertText').innerText = text;
        document.getElementById('alertIcon').innerHTML = icon;
        document.getElementById('customAlertModal').style.display = 'flex';
        alertCallback = callback;
    }
    function closeAlert(result) {
        document.getElementById('customAlertModal').style.display = 'none';
        if(result && alertCallback) alertCallback();
    }

    // --- VERİ YÖNETİMİ ---
/* ============ ÇIKIŞTAN SONRA SALT GÖRÜNÜM (07.10.2026) ============
   Öğretmen: "amacımız sınıf defterini ve materyalleri vs kullanmak, ama
   giriş yapınca not verme vb işlemler yapılabilsin."
   Çıkış yapılmışken sınıflar görünür kalıyor (tarayıcı hafızası), ama
   hiçbir değişiklik KAYDEDİLMEZ. Sebebi yalnız yetki değil: giriş
   yapılmadığı için bulut da güncellenmiyor, bir sonraki girişte bulut
   verisi yereli eziyor — girişsiz verilen not sessizce kaybolurdu.
   Bu yüzden değişiklik hiç yazılmaz, ekran hafızadaki doğru hâle
   döndürülür ve kişiye bir kez söylenir.
   Misafir modu (auth_status='guest') bundan muaf: o mod zaten bilerek
   yereldir. */
function llSaltGorunumMu() {
    try {
        if (window.firebase && firebase.auth && firebase.auth().currentUser) return false;
        if (localStorage.getItem('auth_status') === 'guest') return false;
        return !!localStorage.getItem('kidefSiniflarimSahip');
    } catch (e) { return false; }
}

function llSaltGeriAl() {
    try { loadDataFromLocal(); } catch (e) { }
    try { renderSidebar(); } catch (e) { }
    try { if (curLId && curCId && typeof selectClass === 'function') selectClass(curLId, curCId); } catch (e) { }
    try { if (window.KidefSiniflarim) KidefSiniflarim.ciz(); } catch (e) { }
    if (window.__llSaltUyarildi) return;      /* her tuşta pencere açılmasın */
    window.__llSaltUyarildi = 1;
    setTimeout(function () { window.__llSaltUyarildi = 0; }, 5000);
    var m = 'Çıkış yapılmış durumda. Sınıf defterini, listeleri ve materyalleri ' +
            'görebilirsiniz; ancak not verme ve değişiklik kaydetme için giriş ' +
            'yapmanız gerekiyor. Girişsiz yapılan değişiklikler kaydedilmez.';
    try { if (typeof llBilgi === 'function') { llBilgi(m, 'Giriş gerekiyor'); return; } } catch (e) { }
    try { alert(m); } catch (e) { }
}

/* ======================================================================
   BİLGİSAYAR UYGULAMASI: İNTERNETSİZ DEĞİŞİKLİK KAYBOLMASIN (25.12.2026)
   Öğretmen: "her veri uygulama içinde saklanacak ve silinmemeli kolay kolay".
   Uygulamada (window.KIDEF_UYGULAMA) site internetsiz de açılır. O sırada
   yapılan değişiklik buluta gidene kadar bekliyor sayılır; internet gelince
   buluttaki listeyle ÜÇ YÖNLÜ birleştirilir (asıl = son eşitlenen kopya).
   Yalnız bir tarafta değişen alan o taraftan alınır; ikisinde de değiştiyse
   bu bilgisayardaki kalır ve buluttaki kopya schoolData_yedek'e yazılır.
   Tarayıcıda hiçbir şey değişmez.
   ====================================================================== */
var LL_BEKLEYEN = 'kidefBekleyen', LL_ASIL = 'kidefBulutAsil';
function llUygulamaMi() { try { return !!(window.KIDEF_UYGULAMA || window.top.KIDEF_UYGULAMA); } catch (e) { return false; } }
function llBirlestir(asil, yerel, bulut) {
    function es(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
    function nesne(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
    /* öğrenci dizisi gibi, her öğesi kimlikli dizi: kimlikle eşlenir */
    function harita(L) {
        if (!Array.isArray(L)) return null;
        var h = {}, i, k;
        for (i = 0; i < L.length; i++) {
            k = nesne(L[i]) ? (L[i].id || L[i].loginCode) : null;
            if (!k || h['#' + k]) return null;
            h['#' + k] = L[i];
        }
        return h;
    }
    function bir(a, y, b) {
        if (es(y, b) || es(a, b)) return y;
        if (es(a, y)) return b;
        if (nesne(y) && nesne(b)) {
            var o = {}, A = nesne(a) ? a : {};
            Object.keys(y).concat(Object.keys(b)).forEach(function (k) {
                if (k in o) return;
                var v = bir(A[k], y[k], b[k]);
                if (v !== undefined) o[k] = v;
            });
            return o;
        }
        var hy = harita(y), hb = harita(b);
        if (hy && hb) {
            var s = bir(harita(a) || {}, hy, hb);
            return Object.keys(hy).concat(Object.keys(hb).filter(function (k) { return !hy[k]; }))
                .filter(function (k) { return s[k] !== undefined; }).map(function (k) { return s[k]; });
        }
        /* not geçmişi gibi, iki tarafta da sonuna eklenen dizi: iki tarafın ekleri de kalır */
        if (Array.isArray(a) && Array.isArray(y) && Array.isArray(b) && es(a, y.slice(0, a.length)) && es(a, b.slice(0, a.length)))
            return y.concat(b.slice(a.length));
        return y;
    }
    return bir(asil, yerel, bulut);
}
function llEsitlendi(uid, metin) {
    if (!llUygulamaMi()) return;
    try {
        localStorage.setItem(LL_ASIL, JSON.stringify({ u: uid, v: metin }));
        if (localStorage.getItem('schoolData') === metin) localStorage.removeItem(LL_BEKLEYEN);
    } catch (e) { }
}

/* İNTERNET GELİNCE EŞİTLE (25.12.2026) — öğretmen: "veriler internet bağlanınca siteyle eşitlenmeli". Uygulamada kayıt tek bir
   Firestore işlemiyle (transaction) yapılır: buluttaki son hâl okunur, birleştirilir, yazılır; telefonda yapılan değişiklik
   ezilmez. İnternet yoksa işlem hata verir, değişiklik bekler; internet gelince, sayfaya dönünce ve 5 dakikada bir yeniden
   denenir. Aynı anda tek çerçeve çalışır (navigator.locks). Durumu sistem/cevrimdisi.js gösterir (kidef-esitleme olayı). */
var _llEsitTekrar = false, _llEsitSuren = null, _llEsitRed = '';
function llEsitDurum(d) {
    try { localStorage.setItem('kidefEsitDurum', JSON.stringify({ d: d, t: Date.now() })); } catch (e) { }
    try { window.dispatchEvent(new CustomEvent('kidef-esitleme', { detail: d })); } catch (e) { }
}
function llYaziliyor() {
    var a = document.activeElement;
    return !!(a && (/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName) || a.isContentEditable));
}
/* birleşen listeyi bu çerçevede göster; öğretmen yazıyorsa bitirmesini bekle */
function llVeriGeldi(metin) {
    if (localStorage.getItem('schoolData') !== metin || JSON.stringify(data) === metin) return;
    if (llYaziliyor()) { setTimeout(function () { llVeriGeldi(metin); }, 3000); return; }
    data = JSON.parse(metin);
    try { renderSidebar(); } catch (e) { }
    try { if (curLId && curCId && data.levels[curLId] && data.levels[curLId].classes[curCId]) renderStudents(); } catch (e) { }
    try { if (window.KidefSiniflarim) window.KidefSiniflarim.ciz(); } catch (e) { }
}
function llEsitIsi(uid) {
    var ref = db.collection('kullanicilar').doc(uid), giden = localStorage.getItem('schoolData'), sahip = null, yerel = null, asil = null;
    try { sahip = JSON.parse(localStorage.getItem('kidefSiniflarimSahip') || 'null'); yerel = JSON.parse(giden || 'null'); } catch (e) { }
    try { var _a = JSON.parse(localStorage.getItem(LL_ASIL) || 'null'); if (_a && _a.u === uid) asil = JSON.parse(_a.v); } catch (e) { }
    if (!sahip || sahip.u !== uid || !yerel || llDemoMu(yerel) || !llSinifSayisi(yerel)) return Promise.resolve();
    var bekliyor = localStorage.getItem(LL_BEKLEYEN) === uid, sonuc = '';
    return db.runTransaction(function (t) {
        return t.get(ref).then(function (doc) {
            var ham = (doc.exists && doc.data().userData) || '', bulut = null;
            try { bulut = JSON.parse(ham || 'null'); } catch (e) { }
            var gercek = !!bulut && llSinifSayisi(bulut) > 0 && !llDemoMu(bulut);
            var yeni = !gercek ? yerel : bekliyor ? llBirlestir(asil, yerel, bulut) : bulut;
            sonuc = JSON.stringify(yeni);
            if (sonuc === ham || (!bekliyor && gercek)) return;
            if (gercek) try { localStorage.setItem('schoolData_yedek', JSON.stringify({ t: Date.now(), uid: uid, veri: bulut })); } catch (e) { }
            t.set(ref, { userData: sonuc, lastUpdate: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
        });
    }).then(function () {
        var simdi = localStorage.getItem('schoolData');
        try { localStorage.setItem(LL_ASIL, JSON.stringify({ u: uid, v: sonuc })); } catch (e) { }
        if (simdi === giden) {
            localStorage.setItem('schoolData', sonuc);
            localStorage.removeItem(LL_BEKLEYEN);
        } else {                                              /* bu arada yeni değişiklik yapıldı: üstüne konur, yeniden gönderilir */
            localStorage.setItem('schoolData', JSON.stringify(llBirlestir(yerel, JSON.parse(simdi), JSON.parse(sonuc))));
            _llEsitTekrar = true;
        }
        _llEsitRed = '';
        llVeriGeldi(localStorage.getItem('schoolData'));
        llEsitDurum(_llEsitTekrar ? 'suruyor' : 'tamam');
    });
}
function llEsitle() {
    var u = null;
    try { u = llUygulamaMi() && firebase.auth().currentUser; } catch (e) { }
    if (!u || u.isAnonymous || !(window._llBulutGeldi === u.uid || window._llBulutHata === u.uid)) return;
    if (_llEsitSuren) { _llEsitTekrar = true; return; }
    var bekleyen = localStorage.getItem(LL_BEKLEYEN) === u.uid;
    if (!navigator.onLine) { if (bekleyen) llEsitDurum('bekliyor'); return; }
    if (bekleyen && _llEsitRed === localStorage.getItem('schoolData')) return;       /* sunucu bu kaydı kabul etmedi: yeni değişikliğe dek deneme */
    _llEsitTekrar = false;
    var is = function () { return llEsitIsi(u.uid); };
    _llEsitSuren = (navigator.locks ? navigator.locks.request('kidefEsitle', is) : is()).catch(function (e) {
        if (e && e.code === 'permission-denied') _llEsitRed = localStorage.getItem('schoolData');
        console.warn('Eşitleme bekliyor:', e && (e.code || e.message));
        if (localStorage.getItem(LL_BEKLEYEN)) llEsitDurum(e && e.code === 'permission-denied' ? 'red' : 'bekliyor');
        _llEsitTekrar = false;
    }).then(function () { _llEsitSuren = null; if (_llEsitTekrar) llEsitle(); });
}
if (llUygulamaMi()) {
    window.addEventListener('online', function () { setTimeout(llEsitle, 1500); });
    window.addEventListener('focus', llEsitle);
    window.addEventListener('storage', function (e) { if (e.key === 'schoolData' && e.newValue) llVeriGeldi(e.newValue); });
    setInterval(function () { if (localStorage.getItem(LL_BEKLEYEN)) llEsitle(); }, 60e3);
    setInterval(function () { if (!document.hidden) llEsitle(); }, 5 * 60e3);
}

// save() fonksiyonunu şu şekilde güncelleyin
function save() {
    /* Girişsizken hiçbir şey yazılmaz — yukarıdaki açıklamaya bak. */
    if (llSaltGorunumMu()) { llSaltGeriAl(); return; }
    // 1. Önce bilgisayara (Local) kaydet
    localStorage.setItem('schoolData', JSON.stringify(data));
    try { var _bk = llUygulamaMi() && firebase.auth().currentUser; if (_bk) localStorage.setItem(LL_BEKLEYEN, _bk.uid); } catch (e) { }
    renderSidebar();
    /* Profildeki "Kurumlarim & Siniflarim" binasi da guncel kalsin
       (sifre/onay pencereleri asenkron kapandigi icin zamanlayiciya
       guvenilmez). Kullanici bir alana yaziyorsa dokunma. */
    try {
        if (document.getElementById('tpOkullar')) {
            var _a = document.activeElement;
            if (!(_a && (_a.tagName === 'INPUT' || _a.tagName === 'SELECT' || _a.tagName === 'TEXTAREA')))
                renderTeacherProfile();
        }
    } catch (e) { }

    /* ANASAYFADAKİ "SINIFLARIM" KATEGORİSİ (06.10.2026): sınıf/kurum
       nereden değişirse değişsin (okul penceresi, sınıf seçici, kategori)
       anasayfadaki kart dizisi güncel kalsın. */
    try { if (window.KidefSiniflarim) window.KidefSiniflarim.ciz(); } catch (e) { }

    // 2. Eğer giriş yapılmışsa buluta (Firebase) gönder
    const user = firebase.auth().currentUser;
    if (user) {
        /* HESABIN KENDİ VERİSİ HENÜZ İNMEDİYSE BULUTA YAZMA (08.10.2026)
           Yeni bir cihazda sayfa açılır açılmaz yerel DEMO veri kuruluyor.
           O sırada yapılan herhangi bir kayıt, bulutta duran gerçek sınıf
           listesini demo veriyle eziyordu. Artık buluta yalnızca
           verileriGetir() bu hesabın verisini indirdikten SONRA yazılır;
           inmemişse indirme başlatılır, yazma atlanır. */
        var _indi = (window._llBulutGeldi === user.uid);
        /* İndirme hata verdiyse (çevrimdışı vb.) ve elimizdeki liste
           GERÇEK sınıflardan oluşuyorsa yazmaya izin ver; engel yalnız
           demo/boş verinin bulutu ezmesi içindir. */
        if (!_indi && window._llBulutHata === user.uid) {
            try { _indi = (llSinifSayisi(data) > 0 && !llDemoMu(data)); } catch (e) { }
        }
        if (!_indi) {
            console.warn('Bulut verisi henüz inmedi — buluta yazma atlandı.');
            try {
                if (typeof verileriGetir === 'function' && window._llLoadedUid !== user.uid) {
                    window._llLoadedUid = user.uid;
                    verileriGetir(user.uid);
                }
            } catch (e) { }
            return;
        }
        if (llUygulamaMi()) { llEsitle(); return; }          /* 25.12.2026: birleştirerek yazar, internetsizken bekletir */
        const _giden = JSON.stringify(data);
        db.collection("kullanicilar").doc(user.uid).set({
            userData: _giden,
            lastUpdate: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true })
        .then(() => { llEsitlendi(user.uid, _giden); console.log("Bulutla eşleşti ✅"); })
        .catch((error) => console.error("Bulut kayıt hatası:", error));
    }
}

/* ================= KODLA OGRENCI EKLE =================
   Sistemde KAYITLI bir ogrenci (or. baska sinifta) KODUYLA bu sinifa da
   eklenir: kimligi (ad, kod, bagli hesap) tasinir; yeni sinifta notlari
   sifirdan baslar. Ayni sinifa ikinci kez eklenemez.                        */
function kodlaOgrenciEkle() {
    if (!curLId || !curCId || !data.levels[curLId] || !data.levels[curLId].classes[curCId]) {
        llBilgi('Önce soldan bir sınıf seçin.'); return;
    }
    const el = document.getElementById('kodlaEkleKod');
    const kod = ((el && el.value) || '').replace(/[\s\u00A0]+/g, '').toUpperCase();
    if (!kod) { llBilgi('Lütfen öğrencinin kodunu yazın (örn. TCH-4582-X8B2).'); return; }

    /* aktif tum siniflarda ara */
    let bulunan = null, bulunduguSinif = '';
    Object.keys(data.levels).forEach(lId => {
        const lvl = data.levels[lId];
        Object.keys(lvl.classes || {}).forEach(cId => {
            (lvl.classes[cId].students || []).forEach(st => {
                if (((st.loginCode || '').toUpperCase() === kod) && !bulunan) {
                    bulunan = st;
                    bulunduguSinif = (lvl.name || lId) + ' / ' + (lvl.classes[cId].name || cId);
                }
            });
        });
    });

    const hedef = data.levels[curLId].classes[curCId];
    if (!Array.isArray(hedef.students)) hedef.students = [];

    if ((hedef.students || []).some(st => (st.loginCode || '').toUpperCase() === kod)) {
        llBilgi('Bu öğrenci zaten bu sınıfta kayıtlı.'); return;
    }
    if (!bulunan) {
        /* arsivde mi? */
        const arsivde = (data.arsiv || []).some(a =>
            ((a.veri && a.veri.students) || []).some(st => (st.loginCode || '').toUpperCase() === kod));
        llBilgi(arsivde
            ? 'Bu kod arşivlenmiş bir sınıfta bulundu. Önce 🗄 Arşiv bölümünden o sınıfı geri yükleyin.'
            : 'Bu kodla kayıtlı öğrenci bulunamadı. Kodu kontrol edin.'); 
        return;
    }

    llOnay('"' + (bulunan.name || 'Öğrenci') + '" (' + bulunduguSinif + ') bu sınıfa da eklensin mi?\n' +
        'Kimliği ve bağlı hesabı taşınır; bu sınıftaki notları sıfırdan başlar.', () => {
        hedef.students.push({
            name: bulunan.name || 'Öğrenci',
            loginCode: bulunan.loginCode,
            hesapUid: bulunan.hesapUid || undefined,
            hesapEmail: bulunan.hesapEmail || undefined,
            hw: [], ex: [], history: [], personalMissions: [],
            skills: { 'Konuşma': 5, 'Yazma': 5, 'Okuma': 5, 'Vezin': 5, 'Sözlük': 5, 'Tercüme': 5 },
            notes: '', behLog: [], noteLog: []
        });
        save();
        if (typeof renderStudents === 'function') renderStudents();
        if (el) el.value = '';
        llBilgi('"' + (bulunan.name || 'Öğrenci') + '" bu sınıfa eklendi. ✓');
    }, { evet: 'Sınıfa Ekle', ton: 'normal' });
}
window.kodlaOgrenciEkle = kodlaOgrenciEkle;

/* ================= SITE TASARIMLI UYARI & ONAY PENCERELERI =================
   Tarayicinin ham alert()/confirm() kutulari yerine site paletinde
   pencereler. llBilgi: tek tusla kapanan bilgi/uyari. llOnay: Evet/Vazgec.
   alert() SITE GENELINDE llBilgi'ye yonlendirilir.                          */
function llBilgi(mesaj, baslik) {
    let k = document.getElementById('llBilgiModal');
    if (!k) {
        k = document.createElement('div');
        k.id = 'llBilgiModal';
        k.setAttribute('style', 'display:none; position:fixed; inset:0; z-index:1000090; background:rgba(0,0,0,.55);' +
            'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
        k.innerHTML = `
            <div style="background:#fff; width:100%; max-width:420px; border-radius:16px; overflow:hidden; box-shadow:0 18px 46px rgba(0,0,0,.35);">
                <div id="llBilgiBaslik" style="background:linear-gradient(135deg,#F39C12,#D84315); color:#fff; padding:12px 16px; font-weight:700;"></div>
                <div style="padding:18px 16px;">
                    <p id="llBilgiMetin" style="margin:0 0 16px; color:#6B4A38; line-height:1.6; white-space:pre-line;"></p>
                    <button type="button" id="llBilgiTamam" style="width:100%; padding:12px; border:none; border-radius:11px;
                        cursor:pointer; font-family:inherit; font-weight:700; font-size:1rem; color:#fff;
                        background:linear-gradient(135deg,#F39C12,#D84315);">Tamam</button>
                </div>
            </div>`;
        document.body.appendChild(k);
        k.querySelector('#llBilgiTamam').onclick = () => { k.style.display = 'none'; };
    }
    k.querySelector('#llBilgiBaslik').textContent = baslik || '📢 Bilgi';
    k.querySelector('#llBilgiMetin').textContent = String(mesaj == null ? '' : mesaj);
    k.style.display = 'flex';
    setTimeout(() => { try { k.querySelector('#llBilgiTamam').focus(); } catch (e) { } }, 60);
}
window.llBilgi = llBilgi;
/* Tum ham alert'ler site tasarimina donusur (engellemesiz). */
window.alert = function (m) { llBilgi(m); };

function llOnay(mesaj, evet, ayar) {
    ayar = ayar || {};
    let k = document.getElementById('llOnayModal');
    if (!k) {
        k = document.createElement('div');
        k.id = 'llOnayModal';
        k.setAttribute('style', 'display:none; position:fixed; inset:0; z-index:1000090; background:rgba(0,0,0,.55);' +
            'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
        k.innerHTML = `
            <div style="background:#fff; width:100%; max-width:440px; border-radius:16px; overflow:hidden; box-shadow:0 18px 46px rgba(0,0,0,.35);">
                <div id="llOnayBaslik" style="color:#fff; padding:12px 16px; font-weight:700;"></div>
                <div style="padding:18px 16px;">
                    <p id="llOnayMetin" style="margin:0 0 16px; color:#6B4A38; line-height:1.6; white-space:pre-line;"></p>
                    <div style="display:flex; gap:9px;">
                        <button type="button" id="llOnayEvet" style="flex:1; padding:12px; border:none; border-radius:11px;
                            cursor:pointer; font-family:inherit; font-weight:700; font-size:1rem; color:#fff;"></button>
                        <button type="button" id="llOnayVazgec" style="padding:12px 18px; border:1px solid #F0DACA;
                            border-radius:11px; cursor:pointer; font-family:inherit; font-weight:700; color:#B34700;
                            background:#fff;">Vazgeç</button>
                    </div>
                </div>
            </div>`;
        document.body.appendChild(k);
    }
    const tehlike = ayar.ton !== 'normal';
    k.querySelector('#llOnayBaslik').textContent = ayar.baslik || (tehlike ? '⚠️ Emin misiniz?' : '❓ Onay');
    k.querySelector('#llOnayBaslik').style.background = tehlike
        ? 'linear-gradient(135deg,#E74C3C,#C0392B)' : 'linear-gradient(135deg,#F39C12,#D84315)';
    k.querySelector('#llOnayMetin').textContent = String(mesaj == null ? '' : mesaj);
    const ev = k.querySelector('#llOnayEvet');
    ev.textContent = ayar.evet || 'Evet';
    ev.style.background = tehlike
        ? 'linear-gradient(135deg,#E74C3C,#C0392B)' : 'linear-gradient(135deg,#20C997,#16A085)';
    ev.onclick = () => { k.style.display = 'none'; try { evet && evet(); } catch (e) { console.warn(e); } };
    k.querySelector('#llOnayVazgec').onclick = () => { k.style.display = 'none'; };
    k.style.display = 'flex';
    /* Esc = VAZGEÇ. Kaçış tuşu hiçbir zaman onaylamaz; yanlışlıkla silme/
       çıkış olmasın diye evet yalnız düğmeyle verilir. Perdeye tıklamak da
       kapatır. Dinleyici tek sefer bağlanır (k._llKacis işareti). */
    if (!k._llKacis) {
        k._llKacis = true;
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && k.style.display !== 'none') { k.style.display = 'none'; e.preventDefault(); }
        });
        k.addEventListener('click', (e) => { if (e.target === k) k.style.display = 'none'; });
    }
    setTimeout(() => { try { k.querySelector('#llOnayVazgec').focus(); } catch (e) { } }, 60);
}
window.llOnay = llOnay;

/* ================= KURUM (okul/kurs) KATMANI =================
   Kurumlar seviye+siniflari gruplar: data.kurumlar = {K..:{name}},
   seviyede lvl.kurumId tutulur. Kurumsuz seviyeler "Genel" bolumunde. */
function addKurum() {
    let name = prompt("Yeni Kurum Adı (Örn: Fatih Kur'an Kursu):");
    if (!name || !name.trim()) return;
    if (!data.kurumlar) data.kurumlar = {};
    data.kurumlar['K' + Date.now()] = { name: name.trim() };
    save();
}
window.addKurum = addKurum;

function kurumSecMenu() {
    /* Kurum varsa yeni seviyenin hangi kuruma bağlanacağını sorar. */
    const ks = data.kurumlar || {};
    const idler = Object.keys(ks);
    if (!idler.length) return null;
    if (idler.length === 1) return idler[0];
    let liste = idler.map((id, i) => (i + 1) + ') ' + ks[id].name).join('\n');
    const c = prompt('Bu seviye hangi kuruma eklensin?\n' + liste + '\n(numara yazın)', '1');
    if (c === null) return undefined;                 /* vazgecti */
    const i = parseInt(c) - 1;
    return idler[i] || idler[0];
}

function kurumSil(kId) {
    islemSifresiSor(function () {
        llOnay('Kurum silinsin mi? (Seviyeler silinmez, "Genel" bölümüne taşınır)', () => {
            Object.values(data.levels || {}).forEach(l => { if (l && l.kurumId === kId) delete l.kurumId; });
            if (data.kurumlar) delete data.kurumlar[kId];
            save();
        }, { evet: 'Kurumu Sil' });
    });
}
window.kurumSil = kurumSil;
function kurumAdDegistir(kId) {
    const k = data.kurumlar && data.kurumlar[kId];
    if (!k) return;
    const n = prompt('Kurum adı:', k.name);
    if (n && n.trim()) { k.name = n.trim(); save(); }
}
window.kurumAdDegistir = kurumAdDegistir;
var _kurumKapali = {};
function kurumAcKapa(kId) {
    _kurumKapali[kId] = !_kurumKapali[kId];
    renderSidebar();
}
window.kurumAcKapa = kurumAcKapa;

/* SEVİYE BİÇİMİ TEK YERDE (06.10.2026) — hem addLevel hem anasayfadaki
   "Sınıflarım" kategorisi (sistem/siniflarim.js) bu taslağı kullanıyor.
   İkisi ayrı yerde kurarsa ödev/sınav ağırlıkları olmayan yarım seviyeler
   oluşur; o yüzden nesne burada, tek kopya. */
function llSeviyeTaslak(ad, kurumId) {
    return {
        name: ad,
        kurumId: kurumId || undefined,
        classes: {},
        planText: {},
        config: {
            /* Yeni seviyede otomatik 4 ödev %25 */
            hw: [
                { n: '1. Ödev', w: 25 }, { n: '2. Ödev', w: 25 },
                { n: '3. Ödev', w: 25 }, { n: '4. Ödev', w: 25 }
            ],
            /* Yeni seviyede otomatik Sınav Ağırlıkları */
            ex: [
                { n: 'Dinleme', w: 25 },
                { n: 'Konuşma', w: 25 },
                { n: 'Yazılı', w: 50 }
            ]
        }
    };
}
window.llSeviyeTaslak = llSeviyeTaslak;
/* ======================================================================
   SEVİYE TANIMA (21.10.2026) — öğretmen: "seviye eklerken 5-10 arasındaki
   sınıflara basınca o seviyeden sınıf ekleneceğini anlamayıp + kısmına
   basıyor; oraya bastıktan sonra yine 5-10 arası bi sınıf tanımlamışsa da
   algılansın ve imam hatip kategorisindeki materyaller vs kullanabilsin".
   Addan sınıf numarası ve varsa şube harfi:
     "7. Sınıflar" → 7 · "5-A", "5A", "5/A", "5 A şubesi" → 5, A
     "Yedinci sınıflar", "yediler" → 7 · "VII. Sınıf" → 7
     "2026-2027 6. sınıf" → 6 (dört haneli sayılar yıl sayılıp atlanır)
   Addaki İLK sayı esas (eski davranış); sayı yoksa sıra sayısı sözcüğü,
   çoğul ya da Roma rakamı. 1–12 dışı / bulunamazsa 0. Seviye adı tanınmazsa
   SINIFIN adına bakılır (llSinifSeviyeNo): "Okulum" seviyesindeki 5-A → 5.
   Öbür dosyalar (sinifmateryal, kitaptakip, kazanimoneri, defterpop,
   sinifdefteri, yazisayfasi, siniflarim) aynı tanımayı kullanır.
   ====================================================================== */
var LL_HARF = 'A-Za-zÇĞİIÖŞÜçğıiöşü';
var LL_SIRA_SOZ = { 'birinci': 1, 'ikinci': 2, 'üçüncü': 3, 'ucuncu': 3, 'dördüncü': 4, 'dorduncu': 4,
    'beşinci': 5, 'besinci': 5, 'altıncı': 6, 'altinci': 6, 'yedinci': 7, 'sekizinci': 8,
    'dokuzuncu': 9, 'onuncu': 10 };
var LL_COGUL_SOZ = { 'beşler': 5, 'besler': 5, 'altılar': 6, 'altilar': 6, 'yediler': 7,
    'sekizler': 8, 'dokuzlar': 9 };
var LL_ROMA = { 'V': 5, 'VI': 6, 'VII': 7, 'VIII': 8, 'IX': 9, 'X': 10, 'XI': 11, 'XII': 12 };
function llSeviyeTani(metin) {
    var s = String(metin == null ? '' : metin).trim(), no = 0, sube = '', m;
    var harfSonra = new RegExp('^\\s*[-\\/.]?\\s*([' + LL_HARF + '])(?![' + LL_HARF + '])');
    var re = /\d+/g;
    while ((m = re.exec(s))) {
        if (m[0].length >= 4) continue;                                  /* yıl */
        no = parseInt(m[0], 10);
        var hm = s.slice(re.lastIndex).match(harfSonra);
        if (hm) sube = hm[1];
        break;
    }
    if (!no && !/\d/.test(s.replace(/\d{4,}/g, ''))) {
        var bol = new RegExp('[^' + LL_HARF + ']+');
        var tok = s.toLocaleLowerCase('tr-TR').split(bol).filter(Boolean);
        for (var i = 0; i < tok.length && !no; i++) {
            var t = tok[i];
            if (t === 'on' && (tok[i + 1] === 'birinci' || tok[i + 1] === 'ikinci')) no = tok[i + 1] === 'birinci' ? 11 : 12;
            else if (LL_SIRA_SOZ[t]) no = LL_SIRA_SOZ[t];
            else if (LL_COGUL_SOZ[t]) no = LL_COGUL_SOZ[t];
        }
        if (!no) {
            var ham = s.split(bol).filter(Boolean);
            for (var j = 0; j < ham.length && !no; j++) if (LL_ROMA[ham[j]]) no = LL_ROMA[ham[j]];
        }
    }
    if (no && !sube) {
        var sm = s.match(new RegExp('(?:^|[^' + LL_HARF + '])([' + LL_HARF + '])\\s*-?\\s*şube', 'i'));
        if (sm) sube = sm[1];
    }
    if (no < 1 || no > 12) no = 0;
    if (!no) sube = '';
    return { no: no, sube: sube ? sube.toLocaleUpperCase('tr-TR') : '' };
}
function llSeviyeNo(ad) { return llSeviyeTani(ad).no; }
function llSinifSeviyeNo(seviye, sinif) {
    var n = seviye ? llSeviyeNo(seviye.name) : 0;
    if (!n && sinif) n = llSeviyeNo(sinif.name);
    return n;
}
window.llSeviyeTani = llSeviyeTani;
window.llSeviyeNo = llSeviyeNo;
window.llSinifSeviyeNo = llSinifSeviyeNo;

/* Seviye kur: metin bir rakam (5) ya da yazılan ad ("5-A", "Hazırlık").
   Tanınan numarada seviye «N. sınıf» adıyla kurulur; aynı kurumda o numaralı
   seviye varsa ona eklenir. Şube yazıldıysa «5A» sınıfı da açılır. Okul
   penceresinde şube harfleri satırı açık gelir (_llHizliLid). */
function llSeviyeKur(kId, metin) {
    if (typeof data === 'undefined' || !data) return null;
    if (!data.levels) data.levels = {};
    var kurumId = (!kId || kId === 'GENEL') ? null : kId;
    if (kurumId && !(data.kurumlar && data.kurumlar[kurumId])) kurumId = null;
    var t = (typeof metin === 'number') ? { no: metin, sube: '' } : llSeviyeTani(metin);
    var ad = String(metin == null ? '' : metin).trim();
    if (!t.no && !ad) return null;
    var lId = null, yeni = false, cId = null;
    if (t.no) {
        Object.keys(data.levels).forEach(function (id) {
            var l = data.levels[id];
            if (!l || lId) return;
            if ((l.kurumId || null) === kurumId && llSeviyeNo(l.name) === t.no) lId = id;
        });
    }
    if (!lId) {
        lId = 'L' + Date.now();
        data.levels[lId] = llSeviyeTaslak(t.no ? (t.no + '. sınıf') : ad, kurumId);
        if (!data.levelOrder) data.levelOrder = [];
        data.levelOrder.push(lId);
        yeni = true;
    }
    if (t.no && t.sube) {
        var lvl = data.levels[lId], cad = t.no + t.sube;
        var sade = function (x) { return String(x || '').replace(/[\s\-\/.]/g, '').toLocaleUpperCase('tr-TR'); };
        if (!lvl.classes) lvl.classes = {};
        Object.keys(lvl.classes).forEach(function (c) { if (!cId && sade(lvl.classes[c].name) === sade(cad)) cId = c; });
        if (!cId) { cId = 'C' + Date.now(); lvl.classes[cId] = { name: cad, students: [] }; }
    }
    if (t.no) window._llHizliLid = lId;
    try { save(); } catch (e) { }
    return { lId: lId, cId: cId, no: t.no, sube: t.sube, yeni: yeni };
}
window.llSeviyeKur = llSeviyeKur;

/* «+» PENCERESİ — rakamlar + yazı alanı; yazarken ne kurulacağı söylenir */
function llSevEkleStil() {
    if (document.getElementById('llSevEkleStil')) return;
    var s = document.createElement('style');
    s.id = 'llSevEkleStil';
    s.textContent = [
        '#llSevEkle{position:fixed;inset:0;z-index:10080;display:flex;align-items:center;justify-content:center;padding:16px;',
        '  background:rgba(15,23,42,.45);backdrop-filter:blur(2px);animation:lsvAc .16s ease}',
        '@keyframes lsvAc{from{opacity:0}}',
        '#llSevEkle .lsv-kutu{position:relative;width:min(500px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#FFF8F2;',
        '  border-radius:20px;box-shadow:0 24px 64px rgba(15,23,42,.3);padding:18px 20px 16px;color:#3E2A20;font-family:inherit;box-sizing:border-box}',
        '#llSevEkle .lsv-ust{display:flex;align-items:center;gap:10px;margin:0 36px 6px 0}',
        '#llSevEkle .lsv-ust b{font-size:1.2rem;color:#5A3A28}',
        '#llSevEkle .lsv-kapat{position:absolute;top:12px;right:12px;width:34px;height:34px;border:0;border-radius:50%;background:#F3E6DA;',
        '  color:#6B4A38;font-size:20px;line-height:34px;cursor:pointer}',
        '#llSevEkle .lsv-soru{margin:0 0 10px;font-size:.95rem;line-height:1.45;color:#6B4A38}',
        '#llSevEkle .lsv-rakamlar{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:4px 0 8px}',
        '#llSevEkle .lsv-rakam{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:none;',
        '  padding:4px 4px 2px;border-radius:14px;cursor:pointer;font-family:inherit;color:#8B6A57;transition:transform .12s}',
        '#llSevEkle .lsv-rakam:hover{transform:translateY(-2px) scale(1.05)}',
        '#llSevEkle .lsv-rakam .ih-num svg{width:52px;height:52px;display:block}',
        '#llSevEkle .lsv-rakam small{font-size:.7rem;font-weight:800;line-height:1}',
        '#llSevEkle .lsv-rakam.var small{color:#16A085}',
        '#llSevEkle .lsv-not{margin:0 0 12px;padding:8px 11px;border-radius:12px;background:#EFFAF6;color:#0E7C66;font-size:.84rem;line-height:1.45}',
        '#llSevEkle .lsv-ayrac{display:flex;align-items:center;gap:10px;margin:4px 0 10px;color:#A08876;font-size:.8rem;font-weight:700}',
        '#llSevEkle .lsv-ayrac::before,#llSevEkle .lsv-ayrac::after{content:"";flex:1;height:1px;background:#EADCCF}',
        '#llSevEkle label{display:block;margin:0 0 6px;font-size:.88rem;font-weight:800;color:#5A3A28}',
        '#llSevEkle input{width:100%;box-sizing:border-box;border:1.6px solid #E6D3C3;border-radius:12px;padding:11px 12px;font:inherit;',
        '  font-size:1rem;background:#fff;color:#3E2A20}',
        '#llSevEkle input:focus{outline:none;border-color:#E67E22;box-shadow:0 0 0 3px rgba(230,126,34,.15)}',
        '#llSevEkle .lsv-tani{min-height:20px;margin:8px 2px 0;font-size:.88rem;line-height:1.45;color:#6B4A38}',
        '#llSevEkle .lsv-tani.ih{color:#0E7C66}',
        '#llSevEkle .lsv-tuslar{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}',
        '#llSevEkle .lsv-tuslar button{border:0;border-radius:11px;padding:10px 16px;font:inherit;font-weight:800;cursor:pointer}',
        '#llSevEkle .lsv-vazgec{background:#F3E6DA;color:#6B4A38}',
        '#llSevEkle .lsv-ekle{background:linear-gradient(135deg,#F39C12,#E67E22);color:#fff;box-shadow:0 4px 12px rgba(230,126,34,.3)}',
        '#llSevEkle .lsv-ekle[disabled]{opacity:.45;cursor:default;box-shadow:none}',
        /* okul penceresindeki «Seviye ekle» satırının ipucu */
        '#llOkulPopup .okul-hizli-ipucu{flex-basis:100%;margin:-2px 0 0;font-size:.8rem;line-height:1.4;color:#8B6A57;font-weight:600}',
        '#llOkulPopup .okul-hizli-ipucu b{color:#E67E22}'
    ].join('\n');
    document.head.appendChild(s);
}
function llSeviyeEkleKapat() {
    var k = document.getElementById('llSevEkle');
    if (k && k.parentNode) k.parentNode.removeChild(k);
    if (window._llSevEsc) { document.removeEventListener('keydown', window._llSevEsc, true); window._llSevEsc = null; }
}
window.llSeviyeEkleKapat = llSeviyeEkleKapat;
function llSeviyeEkleAc(kId, sonra) {
    if (!document.body) return;
    llSeviyeEkleKapat();
    llSevEkleStil();
    var kurumId = (!kId || kId === 'GENEL') ? null : kId;
    var var_ = {};
    Object.keys((data && data.levels) || {}).forEach(function (id) {
        var l = data.levels[id];
        if (l && (l.kurumId || null) === kurumId) { var n = llSeviyeNo(l.name); if (n) var_[n] = id; }
    });
    var rak = '';
    [5, 6, 7, 8, 9, 10].forEach(function (n) {
        rak += '<button type="button" class="lsv-rakam' + (var_[n] ? ' var' : '') + '" data-n="' + n + '"' +
            ' title="' + (var_[n] ? n + '. sınıf zaten var — şube eklemek için aç' : n + '. sınıf seviyesini kur') + '">' +
            llIhRakam(n) + '<small>' + (var_[n] ? 'kurulu' : '&nbsp;') + '</small></button>';
    });
    var kurumAd = (kurumId && data.kurumlar && data.kurumlar[kurumId]) ? data.kurumlar[kurumId].name : '';
    var k = document.createElement('div');
    k.id = 'llSevEkle';
    k.setAttribute('role', 'dialog');
    k.setAttribute('aria-modal', 'true');
    k.setAttribute('aria-labelledby', 'lsvBas');
    k.innerHTML = '<div class="lsv-kutu">' +
        '<button type="button" class="lsv-kapat" data-lsv="kapat" aria-label="Kapat">&times;</button>' +
        '<div class="lsv-ust"><b id="lsvBas">Seviye ekle' + (kurumAd ? ' · ' + behKacis(kurumAd) : '') + '</b></div>' +
        '<p class="lsv-soru">Hangi sınıf? <b>Rakama dokun</b>: o sınıf seviyesi kurulur, sonra şubeleri seçersin (5A, 5B…).</p>' +
        '<div class="lsv-rakamlar">' + rak + '</div>' +
        /* SİTE KİTAPLIĞI (02.12.2026): 5–10 dışındaki seviyenin sınıflarında sitenin materyalleri (sistem/sinifmateryal.js) */
        '<p class="lsv-not">5–10. sınıfların kitaplığı (ders kitabı, belgeler, etkinlik kartları, kitap takibi) kendiliğinden hazır gelir; ' +
        'başka seviyelerin kitaplığında sitenin bütün materyalleri olur (ders kitapları hariç).</p>' +
        '<div class="lsv-ayrac">ya da adını yaz</div>' +
        '<label for="lsvAd">Başka bir seviye ya da sınıf</label>' +
        '<input type="text" id="lsvAd" placeholder="Ör. 6-B, 11. sınıf, Hazırlık" autocomplete="off" maxlength="60">' +
        '<div class="lsv-tani" id="lsvTani" aria-live="polite"></div>' +
        '<div class="lsv-tuslar"><button type="button" class="lsv-vazgec" data-lsv="kapat">Vazgeç</button>' +
        '<button type="button" class="lsv-ekle" data-lsv="ekle" disabled>Ekle</button></div>' +
        '</div>';
    document.body.appendChild(k);
    var gir = document.getElementById('lsvAd'), tani = document.getElementById('lsvTani'), ekle = k.querySelector('.lsv-ekle');
    var bitir = function (sonuc) { llSeviyeEkleKapat(); try { if (sonra) sonra(sonuc); } catch (e) { } };
    var yazTani = function () {
        var v = gir.value.trim();
        ekle.disabled = !v;
        tani.className = 'lsv-tani';
        if (!v) { tani.innerHTML = ''; return; }
        var t = llSeviyeTani(v);
        if (t.no) {
            var ih = t.no >= 5 && t.no <= 10;
            if (ih) tani.className = 'lsv-tani ih';
            tani.innerHTML = '✓ <b>' + t.no + '. sınıf</b> olarak tanındı' +
                (var_[t.no] ? ' — var olan ' + t.no + '. sınıfa eklenir' : ' — seviye kurulur') +
                (t.sube ? ', <b>' + t.no + t.sube + '</b> sınıfı açılır' : '') + '.' +
                (ih ? ' Kitaplığı hazır.' : ' Kitaplığında sitenin bütün materyalleri olur (ders kitapları hariç).');
        } else {
            tani.innerHTML = '«' + behKacis(v) + '» adıyla yeni seviye kurulur. Kitaplığında sitenin bütün materyalleri olur (ders kitapları hariç).';
        }
    };
    gir.addEventListener('input', yazTani);
    gir.addEventListener('keydown', function (e) { if (e.key === 'Enter' && gir.value.trim()) { e.preventDefault(); bitir(llSeviyeKur(kId, gir.value.trim())); } });
    k.addEventListener('click', function (e) {
        if (e.target === k) { llSeviyeEkleKapat(); return; }
        var r = e.target.closest ? e.target.closest('.lsv-rakam') : null;
        if (r) { bitir(llSeviyeKur(kId, parseInt(r.getAttribute('data-n'), 10))); return; }
        var b = e.target.closest ? e.target.closest('[data-lsv]') : null;
        if (!b) return;
        var is = b.getAttribute('data-lsv');
        if (is === 'kapat') llSeviyeEkleKapat();
        else if (is === 'ekle' && gir.value.trim()) bitir(llSeviyeKur(kId, gir.value.trim()));
    });
    window._llSevEsc = function (e) { if (e.key === 'Escape') { e.stopPropagation(); llSeviyeEkleKapat(); } };
    document.addEventListener('keydown', window._llSevEsc, true);
    setTimeout(function () { try { gir.focus({ preventScroll: true }); } catch (e) { } }, 60);
}
window.llSeviyeEkleAc = llSeviyeEkleAc;


function addLevel(oncedenKurum) {
    /* 21.10.2026: ad doğrudan sorulmuyor — «Seviye ekle» penceresi (rakamlar +
       yazı; yazılan 5–10 ve şube tanınır: llSeviyeEkleAc / llSeviyeKur) */
    let kurumId;
    if (oncedenKurum === 'GENEL') kurumId = null;
    else if (oncedenKurum && data.kurumlar && data.kurumlar[oncedenKurum]) kurumId = oncedenKurum;
    else kurumId = kurumSecMenu();
    if (kurumId === undefined) return;                /* kurum seciminden vazgecti */
    if (document.body) { llSeviyeEkleAc(kurumId || 'GENEL'); return; }
    let name = prompt("Yeni Seviye Adı (Örn: 10. Sınıflar):");
    if (name && name.trim()) llSeviyeKur(kurumId || 'GENEL', name.trim());
}

    function addClass(lId) {
        let name = prompt("Yeni Sınıf Adı (Örn: 10A):");
        if(name && data.levels[lId]) {
            let id = 'C' + Date.now();
            if(!data.levels[lId].classes) data.levels[lId].classes = {};
            data.levels[lId].classes[id] = { name: name, students: [] };
            save();
        }
    }
    
    /* Sinif silme/duzenleme icin ISLEM SIFRESI. Ilk kullanımda belirlenir,
       veriyle birlikte kaydedilir. Giris MASKELI bir pencerede yapilir
       (type="password") — yazilirken ekranda gorunmez. Dogrulanirsa
       devam() calistirilir. */
    /* Sinif silme/duzenleme onayi: KAYIT OLURKEN KULLANILAN HESAP SIFRESI
       sorulur (maskeli). Firebase uzerinden gercekten dogrulanir
       (reauthenticateWithCredential). Hesap oturumu yoksa (cevrimdisi/mock)
       eski "islem sifresi" duzeni yedek olarak calisir. */
    function islemSifresiSor(devam) {
        const fu = (typeof firebase !== 'undefined' && firebase.auth) ? firebase.auth().currentUser : null;
        const hesapModu = !!(fu && fu.email && !fu.isAnonymous &&
            firebase.auth.EmailAuthProvider && fu.reauthenticateWithCredential);

        const kayitli = (data.ayarlar && data.ayarlar.islemSifresi) || '';
        const kurulum = !hesapModu && !kayitli;

        let k = document.getElementById('llSifreModal');
        if (!k) {
            k = document.createElement('div');
            k.id = 'llSifreModal';
            k.setAttribute('style', 'display:none; position:fixed; inset:0; z-index:1000080; background:rgba(0,0,0,.55);' +
                'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
            k.innerHTML = `
                <div style="background:#fff; width:100%; max-width:380px; border-radius:16px; overflow:hidden;">
                    <div id="llSifreBaslik" style="background:linear-gradient(135deg,#F39C12,#D84315); color:#fff;
                        padding:12px 16px; font-weight:700;">🔒 Şifre</div>
                    <div style="padding:16px; display:flex; flex-direction:column; gap:10px;">
                        <p id="llSifreAciklama" style="margin:0; font-size:.85rem; color:#6B4A38;"></p>
                        <input type="password" id="llSifre1" autocomplete="current-password" placeholder="Şifre"
                            style="padding:12px; border:1px solid #E8A87C; border-radius:10px; font-family:inherit; font-size:1rem;">
                        <input type="password" id="llSifre2" autocomplete="new-password" placeholder="Şifre (tekrar)"
                            style="display:none; padding:12px; border:1px solid #E8A87C; border-radius:10px; font-family:inherit; font-size:1rem;">
                        <p id="llSifreNot" style="min-height:17px; margin:0; font-size:.83rem; color:#E74C3C;"></p>
                        <div style="display:flex; gap:9px;">
                            <button type="button" id="llSifreOnay" style="flex:1; padding:11px; border:none; border-radius:10px;
                                cursor:pointer; font-family:inherit; font-weight:700; color:#fff;
                                background:linear-gradient(135deg,#F39C12,#D84315);">Onayla</button>
                            <button type="button" id="llSifreIptal" style="padding:11px 16px; border:1px solid #F0DACA;
                                border-radius:10px; cursor:pointer; font-family:inherit; font-weight:700; color:#B34700;
                                background:#fff;">İptal</button>
                        </div>
                    </div>
                </div>`;
            document.body.appendChild(k);
        }

        const v1 = k.querySelector('#llSifre1');
        const v2 = k.querySelector('#llSifre2');
        const not = k.querySelector('#llSifreNot');
        const aciklama = k.querySelector('#llSifreAciklama');
        const baslik = k.querySelector('#llSifreBaslik');
        const onayTus = k.querySelector('#llSifreOnay');
        v1.value = ''; v2.value = ''; not.textContent = '';
        onayTus.disabled = false; onayTus.textContent = 'Onayla';

        if (hesapModu) {
            baslik.textContent = '🔒 Hesap Şifreniz';
            aciklama.textContent = 'Bu işlem için siteye kayıt olurken belirlediğiniz hesap şifrenizi girin (' + fu.email + ').';
            v2.style.display = 'none';
            v1.placeholder = 'Hesap şifreniz';
        } else {
            baslik.textContent = kurulum ? '🔒 İşlem Şifresi Belirle (ilk kurulum)' : '🔒 İşlem Şifresi';
            aciklama.textContent = kurulum ? 'Çevrimdışı kullanım için bir işlem şifresi belirleyin.' : '';
            v2.style.display = kurulum ? '' : 'none';
            v1.placeholder = kurulum ? 'Yeni şifre' : 'Şifre';
        }

        const kapat = () => { k.style.display = 'none'; };
        const onayla = () => {
            const a = v1.value;
            if (hesapModu) {
                if (!a) { not.textContent = 'Şifre boş olamaz.'; return; }
                onayTus.disabled = true; onayTus.textContent = 'Kontrol ediliyor…';
                const cred = firebase.auth.EmailAuthProvider.credential(fu.email, a);
                fu.reauthenticateWithCredential(cred).then(() => {
                    kapat(); devam();
                }).catch((e) => {
                    onayTus.disabled = false; onayTus.textContent = 'Onayla';
                    const kod = (e && e.code) || '';
                    not.textContent = /too-many/.test(kod)
                        ? 'Çok fazla deneme — biraz bekleyip tekrar deneyin.'
                        : (/network/.test(kod) ? 'Bağlantı hatası — internetinizi kontrol edin.' : 'Şifre yanlış.');
                    v1.value = ''; v1.focus();
                });
                return;
            }
            const at = a.trim();
            if (kurulum) {
                if (!at) { not.textContent = 'Şifre boş olamaz.'; return; }
                if (at !== v2.value.trim()) { not.textContent = 'Şifreler uyuşmuyor.'; return; }
                if (!data.ayarlar) data.ayarlar = {};
                data.ayarlar.islemSifresi = at;
                save();
                kapat(); devam();
            } else {
                if (at !== kayitli) { not.textContent = 'Şifre yanlış.'; v1.value = ''; v1.focus(); return; }
                kapat(); devam();
            }
        };
        onayTus.onclick = onayla;
        k.querySelector('#llSifreIptal').onclick = kapat;
        v1.onkeydown = v2.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); onayla(); } };

        k.style.display = 'flex';
        setTimeout(() => { try { v1.focus(); } catch (e) { } }, 60);
    }
    window.islemSifresiSor = islemSifresiSor;

    // Silme ve Düzenleme Fonksiyonları
    function editLevelName(lId) {
        let n = prompt("Yeni İsim:", data.levels[lId].name);
        if(n) { data.levels[lId].name = n; save(); }
    }
    /* Seviye silme de sinif/kurum silme gibi ONCE SIFRE ister.
       Sira: sifre modali (z-index 1000080) -> onay modali (1000090). */
    function deleteLevel(lId) {
        islemSifresiSor(function () {
        llOnay("Seviyeyi ve TÜM sınıflarını silmek istiyor musunuz?\nBu işlem geri alınamaz.", () => {
            /* seviyedeki tum siniflarin ogrencilerinin bulut bagi da kopar */
            const kopanlar = [];
            try {
                const cls = (data.levels[lId] || {}).classes || {};
                Object.keys(cls).forEach(cId => {
                    ((cls[cId] || {}).students || []).forEach(st => kopanlar.push(st));
                });
            } catch (e) { }
            delete data.levels[lId];
            data.levelOrder = data.levelOrder.filter(id => id !== lId);
            if(curLId === lId) document.getElementById('content').style.display='none';
            save();
            bagDurumGuncelle(kopanlar, 'kopuk');
        }, { evet: 'Seviyeyi Sil' });
        });
    }
    function editClassName(lId, cId) {
        islemSifresiSor(function () {
            let n = prompt("Yeni İsim:", data.levels[lId].classes[cId].name);
            if(n) { data.levels[lId].classes[cId].name = n; save(); }
        });
    }
    function deleteClass(lId, cId) {
        islemSifresiSor(function () {
        llOnay("Sınıfı silmek istiyor musunuz?\n\nİpucu: Silmek yerine ARŞİVLEYEBİLİRSİNİZ (🗄) — tüm bilgiler saklanır.", () => {
            const kopanlar = ((data.levels[lId].classes[cId] || {}).students || []).slice();
            delete data.levels[lId].classes[cId];
            if(curCId === cId) document.getElementById('content').style.display='none';
            save();
            bagDurumGuncelle(kopanlar, 'kopuk');
        }, { evet: 'Sınıfı Sil' });
        });
    }

    /* Sinif silinir/arsivlenirken BAGLI ogrencilerin bulut kaydi da
       guncellenir; boylece ogrenci girisinde "hayalet sinif" gorunmez.
       kopuk  -> sinif silindi: ogrenci yeni kodla yeniden baglanabilir
                 (davet kodu yeniden kullanilabilir yapilir)
       arsiv  -> sinif arsivde: geri yuklenince otomatik tekrar baglanir   */
    function bagDurumGuncelle(ogrenciler, durum) {
        try {
            if (typeof db === 'undefined' || !db) return;
            if (typeof firebase === 'undefined' || !firebase.auth || !firebase.auth().currentUser) return;
            const _ogtUid = firebase.auth().currentUser.uid;
            (ogrenciler || []).forEach(st => {
                if (!st || !st.hesapUid) return;
                db.collection('ogrenciBaglari').doc(llBagKimlik(st.hesapUid, _ogtUid))
                    .set({ durum: durum, uid: st.hesapUid, guncelleme: Date.now() }, { merge: true })
                    .catch(() => { });
                if (durum === 'kopuk') {
                    /* Sinif SILINDI: ayna ozet de gitsin, yoksa ogrenci
                       ekraninda artik var olmayan sinifin notlari/gorevleri
                       bir sure daha durur. (Arsivde SILINMEZ: sinif geri
                       yuklenince ogrenci kaldigi yerden devam etsin.)     */
                    db.collection('ogrenciOzet').doc(llBagKimlik(st.hesapUid, _ogtUid))
                        .delete().catch(() => { });
                    if (st.loginCode) {
                        db.collection('davetler').doc(String(st.loginCode).toUpperCase())
                            .set({ kullanildi: false, ogrenciUid: null, guncelleme: Date.now() }, { merge: true })
                            .catch(() => { });
                    }
                }
            });
        } catch (e) { }
    }

    /* ============ SINIF ARSIVI ============
       Sene sonunda sinif SILINMEZ: tum verisiyle (ogrenciler, notlar,
       davranis, notlar defteri...) arsive kaldirilir; istenirse geri yuklenir. */
    function sinifArsivle(lId, cId) {
        islemSifresiSor(function () {
        const lvl = data.levels[lId];
        const cls = lvl && lvl.classes && lvl.classes[cId];
        if (!cls) return;
        llOnay('"' + (cls.name || cId) + '" sınıfı TÜM bilgileriyle arşive kaldırılsın mı?\n(Aktif listeden çıkar, hiçbir veri silinmez; Arşiv bölümünden geri yüklenebilir.)', () => {
        if (!Array.isArray(data.arsiv)) data.arsiv = [];
        const d = new Date(), iki = n => String(n).padStart(2, '0');
        data.arsiv.push({
            id: 'A' + Date.now(),
            ad: cls.name || cId,
            seviyeAd: lvl.name || lId,
            lId: lId,
            tarih: iki(d.getDate()) + '.' + iki(d.getMonth() + 1) + '.' + d.getFullYear(),
            ogrenciSayisi: (cls.students || []).length,
            veri: JSON.parse(JSON.stringify(cls))
        });
        delete lvl.classes[cId];
        if (curCId === cId) document.getElementById('content').style.display = 'none';
        save();
        bagDurumGuncelle((data.arsiv[data.arsiv.length - 1].veri || {}).students, 'arsiv');
        alert('Sınıf arşive kaldırıldı. Kenar çubuğunun altındaki 🗄 Arşiv bölümünden ulaşabilirsiniz.');
        }, { evet: 'Arşivle', ton: 'normal' });
        });
    }
    window.sinifArsivle = sinifArsivle;

    /* SEVIYE arsivle: seviye TUM siniflariyla tek kayit olarak arsive gider. */
    function seviyeArsivle(lId) {
        islemSifresiSor(function () {
            const lvl = data.levels[lId];
            if (!lvl) return;
            const siniflar = Object.values(lvl.classes || {});
            const ogrSay = siniflar.reduce((t, c) => t + ((c.students || []).length), 0);
            llOnay('"' + (lvl.name || lId) + '" seviyesi TÜM sınıflarıyla (' + siniflar.length + ' sınıf, ' +
                ogrSay + ' öğrenci) arşive kaldırılsın mı?\nHiçbir veri silinmez; Arşiv bölümünden geri yüklenir.', () => {
                if (!Array.isArray(data.arsiv)) data.arsiv = [];
                const d = new Date(), iki = n => String(n).padStart(2, '0');
                data.arsiv.push({
                    id: 'A' + Date.now(), tur: 'seviye',
                    ad: lvl.name || lId, lId: lId,
                    kurumAd: (lvl.kurumId && data.kurumlar && data.kurumlar[lvl.kurumId]) ? data.kurumlar[lvl.kurumId].name : '',
                    tarih: iki(d.getDate()) + '.' + iki(d.getMonth() + 1) + '.' + d.getFullYear(),
                    sinifSayisi: siniflar.length, ogrenciSayisi: ogrSay,
                    veri: JSON.parse(JSON.stringify(lvl))
                });
                siniflar.forEach(c => bagDurumGuncelle(c.students, 'arsiv'));
                delete data.levels[lId];
                data.levelOrder = (data.levelOrder || []).filter(id => id !== lId);
                if (curLId === lId) document.getElementById('content').style.display = 'none';
                save();
                llBilgi('Seviye tüm sınıflarıyla arşive kaldırıldı.');
            }, { evet: 'Arşivle', ton: 'normal' });
        });
    }
    window.seviyeArsivle = seviyeArsivle;

    /* KURUM (tum okul) arsivle: kurum + butun seviyeleri tek kayit. */
    function kurumArsivle(kId) {
        islemSifresiSor(function () {
            const kurum = data.kurumlar && data.kurumlar[kId];
            if (!kurum) return;
            const uyeIdler = (data.levelOrder || Object.keys(data.levels)).filter(l => data.levels[l] && data.levels[l].kurumId === kId);
            let sinifSay = 0, ogrSay = 0;
            uyeIdler.forEach(l => Object.values(data.levels[l].classes || {}).forEach(c => { sinifSay++; ogrSay += (c.students || []).length; }));
            llOnay('"' + kurum.name + '" kurumu TÜM okul olarak (' + uyeIdler.length + ' seviye, ' + sinifSay +
                ' sınıf, ' + ogrSay + ' öğrenci) arşive kaldırılsın mı?\nHiçbir veri silinmez; Arşiv bölümünden geri yüklenir.', () => {
                if (!Array.isArray(data.arsiv)) data.arsiv = [];
                const d = new Date(), iki = n => String(n).padStart(2, '0');
                const seviyeler = {};
                uyeIdler.forEach(l => { seviyeler[l] = JSON.parse(JSON.stringify(data.levels[l])); });
                data.arsiv.push({
                    id: 'A' + Date.now(), tur: 'kurum',
                    ad: kurum.name, kId: kId,
                    tarih: iki(d.getDate()) + '.' + iki(d.getMonth() + 1) + '.' + d.getFullYear(),
                    seviyeSayisi: uyeIdler.length, sinifSayisi: sinifSay, ogrenciSayisi: ogrSay,
                    veri: { kurum: { name: kurum.name }, levels: seviyeler, sira: uyeIdler.slice() }
                });
                uyeIdler.forEach(l => Object.values(data.levels[l].classes || {}).forEach(c => bagDurumGuncelle(c.students, 'arsiv')));
                uyeIdler.forEach(l => { delete data.levels[l]; });
                data.levelOrder = (data.levelOrder || []).filter(id => !uyeIdler.includes(id));
                delete data.kurumlar[kId];
                if (uyeIdler.includes(curLId)) document.getElementById('content').style.display = 'none';
                save();
                llBilgi('Kurum, tüm okul verisiyle arşive kaldırıldı.');
            }, { evet: 'Okulu Arşivle', ton: 'normal' });
        });
    }
    window.kurumArsivle = kurumArsivle;

    /* Geri yuklemede bagli hesaplari yeni koordinatlarla ONAYLIya cevirir. */
    function baglariOnayla(lId) {
        try {
            if (typeof db === 'undefined' || !db || !firebase.auth().currentUser) return;
            const lvl = data.levels[lId];
            if (!lvl) return;
            Object.keys(lvl.classes || {}).forEach(cId => {
                (lvl.classes[cId].students || []).forEach((st, ix) => {
                    if (!st || !st.hesapUid) return;
                    db.collection('ogrenciBaglari').doc(llBagKimlik(st.hesapUid, firebase.auth().currentUser.uid)).set({
                        durum: 'onayli', uid: st.hesapUid, lId: lId, cId: cId, sIdx: ix,
                        seviyeAd: lvl.name || lId, sinifAd: lvl.classes[cId].name || cId,
                        guncelleme: Date.now()
                    }, { merge: true }).catch(() => { });
                    if (st.loginCode) db.collection('davetler').doc(String(st.loginCode).toUpperCase())
                        .set({ kullanildi: true, ogrenciUid: st.hesapUid, lId: lId, cId: cId, sIdx: ix, guncelleme: Date.now() }, { merge: true })
                        .catch(() => { });
                });
            });
        } catch (e) { }
    }

    function arsivAc() {
        let k = document.getElementById('llArsivModal');
        if (!k) {
            k = document.createElement('div');
            k.id = 'llArsivModal';
            k.setAttribute('style', 'display:none; position:fixed; inset:0; z-index:10070; background:rgba(0,0,0,.55);' +
                'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
            k.innerHTML = '<div style="background:#fff; width:100%; max-width:620px; max-height:84vh; border-radius:16px;' +
                'overflow:hidden; display:flex; flex-direction:column;">' +
                '<div style="background:linear-gradient(135deg,#8B6A57,#6B4A38); color:#fff; padding:13px 17px;' +
                'display:flex; justify-content:space-between; align-items:center;"><strong>🗄 Sınıf Arşivi</strong>' +
                '<span style="cursor:pointer; font-size:24px;" onclick="document.getElementById(\'llArsivModal\').style.display=\'none\'">&times;</span></div>' +
                '<div id="llArsivGovde" style="flex:1; overflow-y:auto; padding:15px; background:#FBF6F1;"></div></div>';
            document.body.appendChild(k);
        }
        arsivCiz();
        k.style.display = 'flex';
    }
    window.arsivAc = arsivAc;

    function arsivCiz() {
        const g = document.getElementById('llArsivGovde');
        if (!g) return;
        const liste = data.arsiv || [];
        if (!liste.length) {
            g.innerHTML = '<p style="text-align:center; color:#8B6A57; padding:26px 10px;">Arşiv boş. Bir sınıfın yanındaki 🗄 tuşuyla, sene sonunda sınıfı tüm bilgileriyle buraya kaldırabilirsiniz.</p>';
            return;
        }
        g.innerHTML = liste.slice().reverse().map(a => {
            const tur = a.tur || 'sinif';
            const rozet = tur === 'kurum' ? '🏫 Kurum (tüm okul)' : (tur === 'seviye' ? '📁 Seviye' : '👥 Sınıf');
            const detay = tur === 'kurum'
                ? `${a.seviyeSayisi} seviye · ${a.sinifSayisi} sınıf · ${a.ogrenciSayisi} öğrenci`
                : (tur === 'seviye'
                    ? `${a.kurumAd ? behKacis(a.kurumAd) + ' · ' : ''}${a.sinifSayisi} sınıf · ${a.ogrenciSayisi} öğrenci`
                    : `${behKacis(a.seviyeAd || '')} · ${a.ogrenciSayisi} öğrenci`);
            return `
            <div style="background:#fff; border:1px solid #EADFD5; border-radius:12px; padding:12px 14px; margin-bottom:10px;
                display:flex; align-items:center; gap:10px;">
                <div style="flex:1; min-width:0;">
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <span style="font-weight:700; color:#6B4A38;">${behKacis(a.ad)}</span>
                        <span style="font-size:.7rem; font-weight:700; padding:2px 9px; border-radius:999px;
                            background:${tur === 'kurum' ? '#F4ECF7; color:#8e44ad' : (tur === 'seviye' ? '#FEF5E7; color:#B9770E' : '#EAF7F3; color:#16A085')};">${rozet}</span>
                    </div>
                    <div style="font-size:.78rem; color:#A6836E; margin-top:3px;">${detay} · ${a.tarih} tarihinde arşivlendi</div>
                </div>
                <button onclick="arsivGeriYukle('${a.id}')" style="padding:8px 14px; border:none; border-radius:9px; cursor:pointer;
                    font-family:inherit; font-weight:700; color:#fff; background:linear-gradient(135deg,#20C997,#16A085);">Geri Yükle</button>
            </div>`;
        }).join('');
    }

    function arsivGeriYukle(aId) {
        islemSifresiSor(function () {
        const i = (data.arsiv || []).findIndex(x => x.id === aId);
        if (i < 0) return;
        const a = data.arsiv[i];
        const tur = a.tur || 'sinif';

        /* ---- SEVIYE geri yukleme ---- */
        if (tur === 'seviye') {
            const hedefLId = data.levels[a.lId] ? ('L' + Date.now()) : a.lId;
            const lvl = JSON.parse(JSON.stringify(a.veri));
            if (lvl.kurumId && !(data.kurumlar && data.kurumlar[lvl.kurumId])) delete lvl.kurumId;
            data.levels[hedefLId] = lvl;
            if (!Array.isArray(data.levelOrder)) data.levelOrder = Object.keys(data.levels);
            if (!data.levelOrder.includes(hedefLId)) data.levelOrder.push(hedefLId);
            data.arsiv.splice(i, 1);
            save();
            baglariOnayla(hedefLId);
            arsivCiz();
            llBilgi('"' + a.ad + '" seviyesi tüm sınıflarıyla geri yüklendi.');
            return;
        }

        /* ---- KURUM (tum okul) geri yukleme ---- */
        if (tur === 'kurum') {
            if (!data.kurumlar) data.kurumlar = {};
            const hedefK = (data.kurumlar[a.kId]) ? ('K' + Date.now()) : a.kId;
            data.kurumlar[hedefK] = { name: (a.veri.kurum && a.veri.kurum.name) || a.ad };
            if (!Array.isArray(data.levelOrder)) data.levelOrder = Object.keys(data.levels);
            (a.veri.sira || Object.keys(a.veri.levels || {})).forEach(eskiL => {
                const lvl = JSON.parse(JSON.stringify(a.veri.levels[eskiL]));
                lvl.kurumId = hedefK;
                const hedefLId = data.levels[eskiL] ? ('L' + Date.now() + Math.floor(Math.random() * 999)) : eskiL;
                data.levels[hedefLId] = lvl;
                if (!data.levelOrder.includes(hedefLId)) data.levelOrder.push(hedefLId);
                baglariOnayla(hedefLId);
            });
            data.arsiv.splice(i, 1);
            save();
            arsivCiz();
            llBilgi('"' + a.ad + '" kurumu tüm okul verisiyle geri yüklendi.');
            return;
        }

        /* ---- TEK SINIF (eski davranis) ---- */
        let hedefL = data.levels[a.lId] ? a.lId : Object.keys(data.levels)[0];
        if (!hedefL) { alert('Geri yüklemek için önce bir seviye oluşturun.'); return; }
        const yeniC = 'C' + Date.now();
        data.levels[hedefL].classes[yeniC] = JSON.parse(JSON.stringify(a.veri));
        data.arsiv.splice(i, 1);
        save();
        /* bagli ogrencileri yeni koordinatlarla yeniden ONAYLI yap */
        try {
            if (typeof db !== 'undefined' && db && firebase.auth().currentUser) {
                (data.levels[hedefL].classes[yeniC].students || []).forEach((st, ix) => {
                    if (!st || !st.hesapUid) return;
                    db.collection('ogrenciBaglari').doc(llBagKimlik(st.hesapUid, firebase.auth().currentUser.uid)).set({
                        durum: 'onayli', uid: st.hesapUid, lId: hedefL, cId: yeniC, sIdx: ix,
                        seviyeAd: data.levels[hedefL].name || hedefL,
                        sinifAd: data.levels[hedefL].classes[yeniC].name || yeniC,
                        guncelleme: Date.now()
                    }, { merge: true }).catch(() => { });
                    if (st.loginCode) db.collection('davetler').doc(String(st.loginCode).toUpperCase())
                        .set({ kullanildi: true, ogrenciUid: st.hesapUid, lId: hedefL, cId: yeniC, sIdx: ix, guncelleme: Date.now() }, { merge: true })
                        .catch(() => { });
                });
            }
        } catch (e) { }
        arsivCiz();
        alert('"' + a.ad + '" sınıfı "' + (data.levels[hedefL].name || hedefL) + '" seviyesine geri yüklendi.');
        });
    }
    window.arsivGeriYukle = arsivGeriYukle;

function renderSidebar() {
    const nav = document.getElementById('levelNav');
    if (!nav) return; // Nav elementi yoksa çık
    /* Çizim bitince son açık sınıfı geri aç (kendi içinde "zaten açıksa
       dokunma" kontrolü var; sonsuz döngü olmaması için işaretle). */
    if (!window._llGeriAcmaBekliyor) {
        window._llGeriAcmaBekliyor = 1;
        setTimeout(function () { window._llGeriAcmaBekliyor = 0; try { llSonSinifAc(); } catch (e) { } }, 60);
    }
    nav.innerHTML = '';

    // KRİTİK HATA KORUMASI: data veya data.levels tanımsızsa fonksiyonu durdur
    if (!data || !data.levels) {
        console.warn("Sidebar render edilemedi: Veri henüz hazır değil.");
        return; 
    }

    // --- 0. KIMLIK KARTI (ogrenci profilindeki gibi bas harfli avatar) ---
    var pk = document.getElementById('llProfilKart');
    if (pk) {
        var pkAd = '';
        try {
            var pfu = (typeof firebase !== 'undefined' && firebase.auth) ? firebase.auth().currentUser : null;
            pkAd = (pfu && pfu.displayName) || (window.appState && (appState.userName || appState.userFullName)) || '';
        } catch (e) { }
        var pkRol = (window.appState && appState.userRole) || 'teacher';
        var pkRolYazi = pkRol === 'student' ? '🎓 Öğrenci' : (pkRol === 'admin' ? '😎 Yönetici' : '🧑‍🏫 Öğretmen');
        var pkBas = pkAd ? pkAd.trim().split(/\s+/).map(function (p) { return p.charAt(0); }).join('').slice(0, 2).toUpperCase() : 'Ö';
        pk.innerHTML = '<div class="ll-profil-kart">' +
            '<span class="ll-pk-avatar">' + behKacis(pkBas) + '</span>' +
            '<span class="ll-pk-metin"><b>' + behKacis(pkAd || 'Öğretmen') + '</b>' +
            '<small>' + pkRolYazi + '</small></span></div>';
    }

    // --- 1. ÖĞRETMEN KODU: gizli durur, TIKLANINCA görünür ---
    // Artik #levelNav'a degil, SOL SUTUN kabina (#teacher-code-display) cizilir;
    // masaustu perdesinde sol dar sutun = kisayollar + kod + bekleyen istekler.
    const staticCode = localStorage.getItem('teacher_static_code');
    const tkKap = document.getElementById('teacher-code-display');
    if (staticCode) {
        let codeHtml = `
        <details class="teacher-code-area" style="margin: 0 5px 12px 5px; padding: 8px 10px; border-radius: 8px;">
            <summary class="tk-etiket" style="cursor: pointer; list-style: none; display: flex; align-items: center; gap: 7px;
                font-size: 0.78rem; text-transform: uppercase; font-weight: bold; letter-spacing: 1px;"
                title="Kodu görmek için tıkla">🎫 Öğretmen Kodu <span class="tk-ok" style="margin-left:auto; transition: transform .2s;">▸</span></summary>
            <div class="tk-kod" style="font-size: 1.05rem; font-family: 'Nunito', sans-serif; font-weight: 700;
                margin-top: 7px; text-align: center;">${staticCode}</div>
        </details>`;
        if (tkKap) tkKap.innerHTML = codeHtml;
        else nav.innerHTML += codeHtml;   /* emniyet: kap yoksa eski yer */
    } else if (tkKap) {
        tkKap.innerHTML = '';
    }

    // --- 1a. PERDE KURUM SUZGECI (rozetten acilinca yalniz o kurum) ---
    let filtre = (window.llKurumFiltre === undefined) ? null : window.llKurumFiltre;
    if (filtre !== null && filtre !== '' && !(data.kurumlar && data.kurumlar[filtre])) filtre = '';
    const filtreAktif = (filtre !== null);

    // --- 1b. KURUM EKLE (gri/sonuk) + kurum YOKSA genel Seviye Ekle ---
    const kurumVarMi = Object.keys(data.kurumlar || {}).length > 0;
    if (filtreAktif) {
        const filtreAd = (filtre === '') ? 'Genel' : ((data.kurumlar[filtre] && data.kurumlar[filtre].name) || 'Kurum');
        nav.innerHTML += `
        <div style="display:flex; align-items:center; gap:8px; margin:0 5px 10px 5px; padding:7px 10px;
            border-radius:9px; background:#F6EEE9; border:1px dashed #D5BFAE; font-size:.78rem; color:#6B4A38;">
            <span style="flex:1;">Yalnız <b>${behKacis(filtreAd)}</b> görünüyor</span>
            <button type="button" onclick="llPerdeAc(null)" style="background:#fff; border:1px solid #D5BFAE;
                color:#6B4A38; border-radius:7px; cursor:pointer; padding:3px 9px; font-family:inherit;
                font-size:.75rem; font-weight:700;">Tümünü göster</button>
        </div>`;
    } else {
    nav.innerHTML += `
        <button type="button" class="btn-add ll-seviye-ekle-tus" onclick="addKurum()"
            style="width: calc(100% - 10px); margin: 0 5px 8px 5px; background:#F1F3F5;
            color:#7f8c8d; border:1px dashed #CBD3D9; box-shadow:none;
            font-size:.8rem; font-weight:600;">
            <svg class="lli" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.2l9.4 5.2v1.4H2.6V7.4z" fill="#95a5a6"/><path d="M4.4 8.8h15.2v12.6H4.4z" fill="#d5dbdf"/><rect x="10.2" y="14.4" width="3.6" height="7" fill="#7f8c8d"/><g fill="#95a5a6"><rect x="6" y="11.4" width="3" height="3" rx=".5"/><rect x="15" y="11.4" width="3" height="3" rx=".5"/></g><g stroke="#7f8c8d" stroke-width="2" stroke-linecap="round"><path d="M19.6 3.2v3.6M17.8 5h3.6"/></g></svg> Kurum Ekle
        </button>`;
    if (!kurumVarMi) {
        nav.innerHTML += `
        <button type="button" class="btn-add ll-seviye-ekle-tus" onclick="addLevel()"
            style="width: calc(100% - 10px); margin: 0 5px 12px 5px;">
            <svg class="lli" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6a2 2 0 0 1 2-2h4l2 2.4h8A2 2 0 0 1 21 8.4V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#f39c12"/><g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 10.6v6M9 13.6h6"/></g></svg> Seviye Ekle
        </button>`;
    }
    }

    // --- 2. KURUM GRUPLARI + SEVİYE VE SINIF LİSTESİ ---
    let levelIds = data.levelOrder || Object.keys(data.levels);
    const kurumlar = data.kurumlar || {};

    /* Seviye HTML'ini ureten ic fonksiyon (kurum gruplama tekrar kullanir) */
    const seviyeHtmlYap = (lId) => {
        let lvl = data.levels[lId];
        if(!lvl) return;
        
        let html = `
        <div class="level-container" draggable="true" data-id="${lId}" ondragstart="drag(event)" ondragover="allowDrop(event)" ondrop="drop(event)">
            <div class="level-head">
                <span onclick="handleLevelNameClick('${lId}', this)" title="Tek tik: ac/kapa · Cift tik: ismi degistir" style="cursor:pointer; flex:1; font-weight:bold;">${llIcon('sinif')} ${lvl.name}</span>
                <div class="level-actions">
                    <button class="ll-seviye-ayar" onclick="openLvlConfig('${lId}')" title="Seviye ayarları — ders, ağırlık, kura ve davranış başlıkları">${llIcon('disli')}</button>
                    <button onclick="editLevelName('${lId}')" title="İsmi Değiştir">${llIcon('kalem')}</button>
                    <button onclick="seviyeArsivle('${lId}')" title="Seviyeyi arşivle (tüm sınıflarıyla sakla)">🗄</button>
                    <button onclick="deleteLevel('${lId}')" title="Seviyeyi Sil">${llIcon('cop')}</button>
                    <button class="ll-sinif-ekle" onclick="addClass('${lId}')" title="Sınıf Ekle">+</button>
                </div>
            </div>
            <div class="class-list" id="list-${lId}">`;
        
        if (lvl.classes) {
            for(let cId in lvl.classes) {
                html += `
                <div class="class-item">
                    <button type="button" class="ll-rapor-ok"
                        title="Nerde Kalmıştık? — ders kitabında kalınan sayfa, oyun ve etkinlik kartları"
                        aria-label="Nerde Kalmıştık?"
                        onclick="event.stopPropagation(); if(window.KidefMateryalRapor) KidefMateryalRapor.ac('${lId}','${cId}');"
                    ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                    <a class="class-link" onclick="selectClass('${lId}','${cId}')">${lvl.classes[cId].name}</a>
                    <div class="class-actions">
                        <button onclick="editClassName('${lId}','${cId}')" title="İsmi Değiştir">${llIcon('kalem')}</button>
                        <button onclick="sinifArsivle('${lId}','${cId}')" title="Sınıfı arşivle (silmeden sakla)">🗄</button>
                        <button onclick="deleteClass('${lId}','${cId}')" title="Sınıfı Sil">${llIcon('cop')}</button>
                    </div>
                </div>`;
            }
        }
        
        html += `</div></div>`;
        return html;
    };

    /* kurum kurum ciz; kurumsuzlar "Genel" altinda */
    const gruplar = {};
    levelIds.forEach(lId => {
        const lvl = data.levels[lId];
        if (!lvl) return;
        const k = (lvl.kurumId && kurumlar[lvl.kurumId]) ? lvl.kurumId : '';
        if (!gruplar[k]) gruplar[k] = [];
        gruplar[k].push(lId);
    });
    const kurumSirasi = Object.keys(kurumlar);   /* BOS kurumlar da listelenir */
    const kurumBaslik = (kId, ad, adet) => `
        <div class="kurum-baslik" style="display:flex; align-items:center; gap:7px; margin:2px 5px 6px 5px;
            padding:7px 10px; border-radius:9px; background:linear-gradient(90deg,#8e44ad,#6c3483); color:#fff;
            font-weight:700; font-size:.92rem; cursor:pointer;" onclick="kurumAcKapa('${kId}')">
            <svg class="lli" viewBox="0 0 24 24" style="width:1.15em;height:1.15em;"><path d="M12 2.2l9.4 5.2v1.4H2.6V7.4z" fill="#f5eef8"/><path d="M4.4 8.8h15.2v12.6H4.4z" fill="#fff" opacity=".92"/><rect x="10.2" y="14.4" width="3.6" height="7" fill="#6c3483"/></svg>
            <span style="flex:1;">${behKacis(ad)} <small style="opacity:.75;">(${adet})</small></span>
            <button onclick="event.stopPropagation(); kurumAdDegistir('${kId}')" title="Kurum adını değiştir" style="background:rgba(255,255,255,.18); border:none; color:#fff; border-radius:6px; cursor:pointer; padding:2px 7px;">${llIcon('kalem')}</button>
            <button onclick="event.stopPropagation(); kurumArsivle('${kId}')" title="Tüm okulu arşivle (kurum + seviyeler + sınıflar)" style="background:rgba(255,255,255,.18); border:none; color:#fff; border-radius:6px; cursor:pointer; padding:2px 7px;">🗄</button>
            <button onclick="event.stopPropagation(); kurumSil('${kId}')" title="Kurumu sil (seviyeler Genel'e taşınır)" style="background:rgba(255,255,255,.18); border:none; color:#fff; border-radius:6px; cursor:pointer; padding:2px 7px;">${llIcon('cop')}</button>
            <span>${_kurumKapali[kId] ? '▸' : '▾'}</span>
        </div>`;

    /* Her kurumun altinda KENDI "Seviye Ekle" tusu (dogrudan o kuruma ekler) */
    const kurumSeviyeEkleTus = (kId) => `
        <button type="button" onclick="addLevel('${kId}')"
            style="display:block; width:calc(100% - 10px); margin:2px 5px 10px 5px; padding:8px 10px;
            border:1px dashed rgba(142,68,173,.5); border-radius:9px; background:rgba(142,68,173,.06);
            color:#8e44ad; cursor:pointer; font-family:inherit; font-size:.82rem; font-weight:700;">+ Seviye Ekle</button>`;

    (filtreAktif ? kurumSirasi.filter(k => k === filtre) : kurumSirasi).forEach(kId => {
        const uyeler = gruplar[kId] || [];
        nav.innerHTML += kurumBaslik(kId, kurumlar[kId].name, uyeler.length);
        if (filtreAktif || !_kurumKapali[kId]) {
            let ic = '';
            uyeler.forEach(lId => { ic += seviyeHtmlYap(lId); });
            if (!ic) {
                ic = `<div style="margin:0 5px 4px 5px; font-size:.78rem; color:#A6836E;">Bu kurumda henüz seviye yok.</div>`;
            }
            ic += kurumSeviyeEkleTus(kId);
            nav.innerHTML += `<div class="kurum-ic" style="margin-left:6px;">${ic}</div>`;
        }
    });
    if (gruplar[''] && (!filtreAktif || filtre === '')) {
        if (kurumVarMi) {
            nav.innerHTML += `<div style="margin:6px 5px 6px 5px; font-size:.8rem; font-weight:700; color:#8B6A57;
                display:flex; align-items:center; gap:6px;">${llIcon('klasor')} Genel</div>`;
        }
        let ic = '';
        gruplar[''].forEach(lId => { ic += seviyeHtmlYap(lId); });
        nav.innerHTML += ic;
        if (kurumVarMi) {
            nav.innerHTML += `
        <button type="button" onclick="addLevel('GENEL')"
            style="display:block; width:calc(100% - 10px); margin:2px 5px 10px 5px; padding:8px 10px;
            border:1px dashed #D5BFAE; border-radius:9px; background:#FBF6F1;
            color:#8B6A57; cursor:pointer; font-family:inherit; font-size:.82rem; font-weight:700;">+ Seviye Ekle (Genel)</button>`;
        }
    }

    /* --- ARSIV girisi (en altta, kucuk; suzgec acikken gizli) --- */
    if (filtreAktif) return;
    const arsivAdet = (data.arsiv && data.arsiv.length) || 0;
    nav.innerHTML += `
        <button type="button" onclick="arsivAc()" title="Arşivlenen sınıflar"
            style="display:flex; align-items:center; gap:8px; width:calc(100% - 10px); margin:10px 5px 6px 5px;
            padding:8px 11px; border-radius:9px; cursor:pointer; background:#fff; color:#6B4A38;
            border:1px dashed #D5BFAE; font-family:inherit; font-size:.85rem; font-weight:700;">
            🗄 <span style="flex:1; text-align:left;">Arşiv</span>
            ${arsivAdet ? `<span style="background:#8B6A57; color:#fff; border-radius:9px; padding:1px 8px; font-size:.75rem;">${arsivAdet}</span>` : ''}
        </button>`;
}
// Sidebar çizildikten sonra ilk sınıfı otomatik seçen fonksiyon
function selectFirstClassAutomatically() {
    // 1. İlk seviye konteynerini bul
    const firstLevel = document.querySelector('.level-container');
    if (!firstLevel) return;

    // 2. İlk seviyenin altındaki sınıf listesini (class-list) görünür yap
    const firstClassList = firstLevel.querySelector('.class-list');
    if (firstClassList) {
        firstClassList.classList.add('active');
    }

    // 3. İlk sınıfın linkini (class-link) bul ve ona tıkla
    const firstClassLink = firstLevel.querySelector('.class-link');
    if (firstClassLink) {
        firstClassLink.click();
    }
}

// Mevcut class seçme fonksiyonunuzu (muhtemelen showClass gibi bir isimdedir) 
// aktiflik sınıfını ekleyecek şekilde güncelleyin:
function updateActiveClassUI(clickedElement) {
    // Önce tüm aktif sınıfları temizle
    document.querySelectorAll('.class-item').forEach(item => {
        item.classList.remove('active-class');
    });
    
    // Tıklanan elemanın kapsayıcısına (class-item) aktiflik sınıfı ekle
    const classItem = clickedElement.closest('.class-item');
    if (classItem) {
        classItem.classList.add('active-class');
    }
}

let currentRole = 'teacher';
let llIsLoginMode = true;

function llSetRole(role) {
    currentRole = role;
    llIsLoginMode = true; 
    
    // UI Güncelleme: Butonların aktiflik durumunu değiştir
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active-role'));
    
    // HTML'deki buton ID'sine göre seçim
    const targetBtn = document.getElementById(role === 'student' ? 'btn-student' : 'btn-teacher');
    if(targetBtn) targetBtn.classList.add('active-role');
    
    const footer = document.getElementById('auth-footer-links');
    const passGroup = document.getElementById('password-main-group');
    const rePassGroup = document.getElementById('re-password-group');
    const primaryLabel = document.getElementById('primary-label');
    const actionBtn = document.getElementById('auth-action-btn');
    const authTitle = document.getElementById('auth-title');
    const guestArea = document.getElementById('guest-access-area');

    // Başlangıç ayarları
    if(rePassGroup) rePassGroup.style.display = 'none';
    actionBtn.innerText = "Giriş Yap";

    if (role === 'student') {
        authTitle.innerText = "Öğrenci Dünyası Girişi";
        primaryLabel.innerText = "Öğrenci Kodun";
        if(passGroup) passGroup.style.display = 'none';
        if(footer) footer.style.display = 'none';
        if(guestArea) guestArea.style.display = 'none';
        actionBtn.innerText = "Derslere Başla";
    } else {
        authTitle.innerText = "Öğretmen Yönetim Paneli";
        primaryLabel.innerText = "E-posta Adresi";
        if(passGroup) passGroup.style.display = 'flex';
        if(footer) footer.style.display = 'block';
        if(guestArea) guestArea.style.display = 'block';
        actionBtn.innerText = "Sisteme Gir";
    }
}

// Birden fazla öğretmen karmaşasını önlemek için veri çekme mantığı (Firebase Örneği)
function getMyData() {
    const user = firebase.auth().currentUser;
    if (!user) return;

    if (currentRole === 'teacher') {
        // Sadece bu öğretmene (UID) ait sınıfları getir
        return db.collection("classes").where("ogretmenId", "==", user.uid);
    } else if (currentRole === 'parent') {
        // Velinin eşleştiği öğrenciyi ve o öğrencinin öğretmeninin ödevlerini getir
        // Veri yapısında: { veliUid: "...", ogrenciId: "...", ogretmenId: "..." }
        return db.collection("homeworks").where("targetOgrenciId", "==", myChildId);
    }
}

// llAuthIslemi() fonksiyonunuzun en başına currentRole kontrolü eklemeyi unutmayın
// Örn: localStorage.setItem('user_role', currentRole);
let curNoteStuIdx = null;

function openNoteModal(idx) {
    curNoteStuIdx = idx;
    let s = data.levels[curLId].classes[curCId].students[idx];
    
    // Başlık ve içeriği doldur
    const titleEl = document.getElementById('noteModalTitle');
    if (titleEl) {
        titleEl.style.fontSize = "1.5rem"; // Başlığı büyüt
        titleEl.innerHTML = llIcon('not') + " " + behKacis(s.name || '');
    }
    
    const textarea = document.getElementById('studentNoteText');
    if (textarea) {
        textarea.value = s.notes || "";
        textarea.placeholder = "Öğrenciye dair özel notlarınızı buraya büyük ve okunaklı şekilde yazabilirsiniz...";
    }
    
    noteLogCiz();
    document.getElementById('noteModal').style.display = 'flex';
}

/* Özel Notlar penceresindeki otomatik kayıt defteri (artı/eksi geçmişi). */
function noteLogCiz() {
    const kutu = document.getElementById('noteLogListe');
    if (!kutu) return;
    const s = data.levels[curLId].classes[curCId].students[curNoteStuIdx];
    const kayitlar = (s && Array.isArray(s.noteLog)) ? s.noteLog.slice() : [];
    const ozet = document.getElementById('noteLogOzet');

    if (!kayitlar.length) {
        kutu.innerHTML = `<p class="note-log-bos">Henüz otomatik kayıt yok. Performans sekmesinde bir öğrenciye artı ya da eksi verdiğinizde sebebi ve notu burada birikir.</p>`;
        if (ozet) ozet.innerHTML = '';
        return;
    }

    kayitlar.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const net = kayitlar.reduce((t, k) => t + (parseInt(k.d) || 0), 0);
    const artiSayi = kayitlar.filter(k => (k.d || 0) > 0).length;
    const eksiSayi = kayitlar.filter(k => (k.d || 0) < 0).length;

    if (ozet) {
        ozet.innerHTML = `<span class="note-ozet-rozet arti">${llIcon('arti')} ${artiSayi} artı</span>
            <span class="note-ozet-rozet eksi">${llIcon('eksi')} ${eksiSayi} eksi</span>
            <span class="note-ozet-rozet net ${net > 0 ? 'arti' : (net < 0 ? 'eksi' : '')}">Net: ${net > 0 ? '+' : ''}${net}</span>`;
    }

    kutu.innerHTML = kayitlar.map(k => {
        const arti = (k.d || 0) > 0;
        return `<div class="note-log-kayit ${arti ? 'arti' : 'eksi'}">
            <div class="note-log-ust">
                <span class="note-log-puan">${arti ? '+' : ''}${k.d}</span>
                <span class="note-log-sebep">${behKacis(k.sebep || '')}</span>
                <span class="note-log-tarih">${behKacis(k.tarih || '')}</span>
            </div>
            ${k.not ? `<div class="note-log-not">${behKacis(k.not)}</div>` : ''}
        </div>`;
    }).join('');
}

function closeNoteModal() {
    let note = document.getElementById('studentNoteText').value;
    data.levels[curLId].classes[curCId].students[curNoteStuIdx].notes = note;
    save();
    document.getElementById('noteModal').style.display = 'none';
}

    function toggleClasses(lId) {
    const targetList = document.getElementById(`list-${lId}`);
    
    // Tıklanan listenin şu anki durumunu kontrol et (Açık mı kapalı mı?)
    const isAlreadyOpen = targetList.style.display === "block";

    // 1. Önce sayfadaki TÜM sınıf listelerini kapat
    document.querySelectorAll('.class-list').forEach(el => {
        el.style.display = 'none';
    });

    // 2. Eğer tıkladığımız liste önceden kapalıysa, şimdi aç
    // (Eğer zaten açıksa, yukarıdaki kodla kapandı ve öyle kalacak)
    if (!isAlreadyOpen) {
        targetList.style.display = "block";
    }
    if(typeof syncLevelActions==='function') syncLevelActions();
}

    // --- SÜRÜKLE BIRAK (SEVİYE SIRALAMA) ---
    function allowDrop(ev) { ev.preventDefault(); }
    function drag(ev) { ev.dataTransfer.setData("text", ev.target.getAttribute('data-id')); }
    function drop(ev) {
        ev.preventDefault();
        let draggedId = ev.dataTransfer.getData("text");
        let targetId = ev.target.closest('.level-container').getAttribute('data-id');
        if(draggedId === targetId) return;
        
        let order = data.levelOrder;
        order.splice(order.indexOf(draggedId), 1);
        order.splice(order.indexOf(targetId), 0, draggedId);
        data.levelOrder = order;
        save();
    }

/* ÇOK SEÇENEKLİ ONAY PENCERESİ.
   llOnay iki tuşludur (Evet / Vazgeç). Burada her seçenek kendi rengi ve
   açıklamasıyla ayrı bir tuş olur; "sil" ile "bağı kopar" gibi birbirine
   benzemeyen iki işlem aynı pencerede karışmadan sorulabilir.
   ayar: { baslik, mesaj, ton:'normal'|'tehlike', vazgec,
           secenekler:[{ etiket, aciklama, ton, calis }] }              */
function llSecim(ayar) {
    ayar = ayar || {};
    let k = document.getElementById('llSecimModal');
    if (!k) {
        k = document.createElement('div');
        k.id = 'llSecimModal';
        k.setAttribute('style', 'display:none; position:fixed; inset:0; z-index:1000095; background:rgba(0,0,0,.55);' +
            'backdrop-filter:blur(4px); align-items:center; justify-content:center; padding:16px;');
        k.innerHTML = `
            <div style="background:#fff; width:100%; max-width:470px; border-radius:16px; overflow:hidden; box-shadow:0 18px 46px rgba(0,0,0,.35);">
                <div id="llSecimBaslik" style="color:#fff; padding:12px 16px; font-weight:700;"></div>
                <div style="padding:18px 16px;">
                    <p id="llSecimMetin" style="margin:0 0 14px; color:#6B4A38; line-height:1.6; white-space:pre-line;"></p>
                    <div id="llSecimTuslar" style="display:flex; flex-direction:column; gap:9px;"></div>
                    <button type="button" id="llSecimVazgec" style="width:100%; margin-top:11px; padding:12px;
                        border:1px solid #F0DACA; border-radius:11px; cursor:pointer; font-family:inherit;
                        font-weight:700; color:#B34700; background:#fff;">Vazgeç</button>
                </div>
            </div>`;
        document.body.appendChild(k);
    }
    const tehlike = ayar.ton !== 'normal';
    k.querySelector('#llSecimBaslik').textContent = ayar.baslik || '❓ Ne yapılsın?';
    k.querySelector('#llSecimBaslik').style.background = tehlike
        ? 'linear-gradient(135deg,#E74C3C,#C0392B)' : 'linear-gradient(135deg,#F39C12,#D84315)';
    k.querySelector('#llSecimMetin').textContent = String(ayar.mesaj == null ? '' : ayar.mesaj);

    const kap = k.querySelector('#llSecimTuslar');
    kap.innerHTML = '';
    (ayar.secenekler || []).forEach(sec => {
        const t = document.createElement('button');
        t.type = 'button';
        const kirmizi = sec.ton === 'tehlike';
        t.setAttribute('style', 'width:100%; padding:12px 14px; border:none; border-radius:11px; cursor:pointer;' +
            'font-family:inherit; text-align:right; color:#fff; line-height:1.45; background:' +
            (kirmizi ? 'linear-gradient(135deg,#E74C3C,#C0392B)' : 'linear-gradient(135deg,#20C997,#16A085)') + ';');
        t.innerHTML = '<span style="font-weight:700; font-size:.98rem;">' + behKacis(sec.etiket || '') + '</span>' +
            (sec.aciklama ? '<span style="display:block; margin-top:3px; font-size:.78rem; opacity:.92;">' +
                behKacis(sec.aciklama) + '</span>' : '');
        t.onclick = () => { k.style.display = 'none'; try { sec.calis && sec.calis(); } catch (e) { console.warn(e); } };
        kap.appendChild(t);
    });

    const vz = k.querySelector('#llSecimVazgec');
    vz.textContent = ayar.vazgec || 'Vazgeç';
    vz.onclick = () => { k.style.display = 'none'; };
    k.style.display = 'flex';
    /* Esc ve perdeye tıklamak = VAZGEÇ; hiçbir seçeneği çalıştırmaz. */
    if (!k._llKacis) {
        k._llKacis = true;
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && k.style.display !== 'none') { k.style.display = 'none'; e.preventDefault(); }
        });
        k.addEventListener('click', (e) => { if (e.target === k) k.style.display = 'none'; });
    }
    setTimeout(() => { try { vz.focus(); } catch (e) { } }, 60);
}
window.llSecim = llSecim;

/* HESAP ROZETİ — öğretmen listede kimin HESAPLA girdiğini görsün.
   hesapUid varsa öğrenci gerçek bir hesapla bağlanmıştır: görevler,
   sonuçlar ve mesajlaşma bulut üzerinden çalışır. Yoksa öğrenci listede
   yalnız bir isimdir; sınıfa ancak giriş koduyla girer, bulutta kaydı
   yoktur (bu yüzden "girdi mi" bilgisi de tutulmaz).                   */
function llHesapRozeti(s) {
    const ortak = 'flex:none; display:inline-block; padding:2px 9px; border-radius:999px;' +
        'font-size:.68rem; font-weight:700; white-space:nowrap; cursor:default;';
    if (s && s.hesapUid) {
        const eposta = s.hesapEmail ? String(s.hesapEmail) : '';
        return '<span title="' + behKacis('Hesapla bağlı' + (eposta ? ' — ' + eposta : '') +
            '. Görevler, sonuçlar ve mesajlaşma bu öğrencide çalışır.') + '" style="' + ortak +
            ' background:#E8F8F0; color:#16A085; border:1px solid #A9DFCB;">✓ Hesaplı</span>';
    }
    return '<span title="' + behKacis('Hesap bağlı değil — listede yalnız isim olarak duruyor. ' +
        'Sınıfa giriş koduyla girer; bulut görevleri ve mesajlaşma çalışmaz.') + '" style="' + ortak +
        ' background:#F4F1EE; color:#9B8577; border:1px solid #E6DCD3;">Kod ile</span>';
}
window.llHesapRozeti = llHesapRozeti;

/* ÖĞRENCİ–ÖĞRETMEN BAĞINI KOPARIR (bulut + yerel).
   İki yerden çağrılır: öğrenci silinirken ve "yalnız bağı kopar" denince.
     1) ogrenciBaglari/{ogrenci__ogretmen} -> durum 'kopuk'
     2) ogrenciOzet (ayna kayıt) silinir   -> öğrenci eski sınıfı görmez
     3) davet kodu yeniden kullanılabilir olur
     4) YEREL satırdaki hesapUid/hesapEmail temizlenir
   4. madde ŞART: OH.bagTemizligi öğretmen girişinde "kopuk ama öğrenci
   hâlâ sınıfta" gördüğünde bağı KENDİLİĞİNDEN ONARIYOR. hesapUid satırda
   kalırsa kopardığımız bağ bir sonraki girişte geri bağlanır.
   Bulut yazması başarısız olsa bile yerel temizlik yapılır; o durumda
   bagTemizligi bir sonraki girişte aynı sonuca götürür.
   ESKİ TEK KİMLİKLİ kayda yalnız ogretmenUid'si BİZ isek dokunulur —
   o kimlik eskiden öğrenci başına tekti, başka öğretmenin bağı olabilir. */
function llBagiKopar(st) {
    if (!st || !st.hesapUid) return;
    const ogrUid = String(st.hesapUid), kod = st.loginCode;
    delete st.hesapUid;
    delete st.hesapEmail;
    try {
        if (typeof db === 'undefined' || !db) return;
        if (typeof firebase === 'undefined' || !firebase.auth || !firebase.auth().currentUser) return;
        const ogtUid = firebase.auth().currentUser.uid;
        const bagId = llBagKimlik(ogrUid, ogtUid);

        db.collection('ogrenciBaglari').doc(bagId).set(
            { durum: 'kopuk', uid: ogrUid, ogretmenUid: ogtUid, guncelleme: Date.now() },
            { merge: true }).catch(() => { });
        db.collection('ogrenciOzet').doc(bagId).delete().catch(() => { });

        if (bagId !== ogrUid) {
            /* Eski kimlik: BAŞKA öğretmenin bağı olabilir, önce bakılır. */
            db.collection('ogrenciBaglari').doc(ogrUid).get().then(d => {
                if (!d.exists) return;
                const v = d.data() || {};
                if (String(v.ogretmenUid || '') !== String(ogtUid)) return;
                return db.collection('ogrenciBaglari').doc(ogrUid)
                    .set({ durum: 'kopuk', guncelleme: Date.now() }, { merge: true });
            }).catch(() => { });
            db.collection('ogrenciOzet').doc(ogrUid).get().then(d => {
                if (!d.exists) return;
                const v = d.data() || {};
                if (String(v.ogretmenUid || '') !== String(ogtUid)) return;
                return db.collection('ogrenciOzet').doc(ogrUid).delete();
            }).catch(() => { });
        }

        /* Giriş kodu yeniden kullanılabilir olsun: öğrenci isterse aynı
           kodla yeniden bağlanabilir, öğretmen de kodu başkasına verebilir. */
        if (kod) db.collection('davetler').doc(String(kod).toUpperCase())
            .set({ kullanildi: false, ogrenciUid: null, guncelleme: Date.now() }, { merge: true })
            .catch(() => { });
    } catch (e) { console.warn('bağ koparma:', e && (e.code || e.message)); }
}
window.llBagiKopar = llBagiKopar;

function renderStudents() {
    if (!curLId || !curCId || !data.levels[curLId] || !data.levels[curLId].classes[curCId]) return;
    
    let students = data.levels[curLId].classes[curCId].students || [];
    let table = document.getElementById('stuTable');
    if (!table) return;
    
    /* OKUL NO SOLDA (01.11.2026) — öğretmen: "listede okul no kısmını sıra numarasının sağına alalım":
       # · Okul No · Öğrenci Adı · Giriş Kodu · İşlemler · Sil */
    table.innerHTML = `
        <thead>
            <tr>
                <th width="50">#</th>
                <th width="90" style="text-align:center;" title="Okuldaki numarası — takım kurarken kullanılır">Okul No</th>
                <th style="text-align:left; padding-left:15px;">Öğrenci Adı</th>
                <th width="140" style="text-align:center;">Giriş Kodu</th>
                <th width="210" style="text-align:center;">İşlemler</th>
                <th width="80" style="text-align:center;">Sil</th>
            </tr>
        </thead>
        <tbody id="stuTableBody"></tbody>`;
    
    const tableBody = document.getElementById('stuTableBody');

    students.forEach((s, i) => {
        let row = tableBody.insertRow();
        
        row.setAttribute('draggable', 'true');
        row.ondragstart = (e) => e.dataTransfer.setData("text/plain", i);
        row.ondragover = (e) => e.preventDefault();
        row.ondrop = (e) => {
            e.preventDefault();
            let from = parseInt(e.dataTransfer.getData("text/plain"));
            let moved = students.splice(from, 1)[0];
            students.splice(i, 0, moved);
            save(); renderStudents();
        };

        row.innerHTML = `
            <td style="text-align:center; font-weight:bold; font-size:1.2rem;">${i + 1}</td>
            <td style="text-align:center;">
                <input type="text" value="${behKacis(s.numara == null ? '' : String(s.numara))}"
                       onchange="updateStudentNo(${i}, this.value)"
                       class="student-no-input" placeholder="—" inputmode="numeric" maxlength="6"
                       title="Okul numarası (isteğe bağlı) — takım kurarken numarayla çağırabilirsin">
            </td>
            <td>
                <div style="display:flex; align-items:center; gap:7px;">
                    <input type="text" value="${behKacis(s.name || '')}"
                           onchange="updateStudentName(${i}, this.value)"
                           class="student-name-input"
                           placeholder="Öğrenci Adı"
                           style="flex:1; min-width:60px;">
                    ${llHesapRozeti(s)}
                </div>
            </td>
            <td style="text-align:center;">
                <code class="secure-code" 
                      onclick="this.classList.toggle('revealed')" 
                      title="Görmek için tıklayın"
                      style="background:#eee; color:#eee; padding:6px 12px; border-radius:8px; cursor:pointer; font-family:monospace; user-select:none; transition:0.3s; display:inline-block; min-width:100px; font-weight:bold;">
                    ${s.loginCode || '---'}
                </code>
            </td>
            <td>
                <div class="action-cell">
                    <button class="big-action-btn" onclick="openNoteModal(${i})" title="Özel Notlar">${llIcon('not')}</button>
                    <button class="big-action-btn" onclick="openSkillModal(${i})" title="Beceriler">${llIcon('grafik')}</button>
                </div>
            </td>
            <td>
                <div class="action-cell">
                    <button class="big-action-btn delete-btn" onclick="deleteStu(${i})" title="Sil">${llIcon('cop')}</button>
                </div>
            </td>
        `;
    });

    llBosSatirStu(table, students.length);                     /* BOŞ SATIR (02.11.2026): en altta hep bir boş satır */
    /* Takim araci acikken liste degisirse katilimci seridi de tazelensin. */
    if (typeof llTakimCiz === 'function') llTakimCiz();
    /* LİSTE MENÜSÜ: Performans / Sınavlar açıkken eklenen, silinen öğrenci not listesinde de hemen görünsün */
    if (typeof llNotModu !== 'undefined' && (llNotModu === 'hw' || llNotModu === 'ex')) renderGrades(llNotModu);
}

function addSingleStudent() {
    let val = document.getElementById('singleStuName').value.trim();
    
    // Öğretmenin sabit kodunu alıyoruz (Örn: TCH-4582)
    const teacherCode = localStorage.getItem('teacher_static_code') || "TCH";

    if (val) {
        const currentClass = data.levels[curLId].classes[curCId];
        
        // --- GÜVENLİK GÜNCELLEMESİ: Rastgele Karma Kod Üretimi ---
        // Okunabilirliği artırmak için benzer karakterleri (0, O, 1, I, L) hariç tuttuk
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; 
        let secureHash = '';
        for (let i = 0; i < 4; i++) {
            secureHash += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        // Yeni format: ÖğretmenKodu-RastgeleKod (Örn: TCH-4582-X8B2)
        const sCode = `${teacherCode}-${secureHash}`; 

        // Yeni öğrenci objesini oluştur
        const newStudent = { 
            name: val, 
            loginCode: sCode.toUpperCase(), 
            hw: [], 
            ex: [], 
            history: [], 
            personalMissions: [], 
            skills: { 'Konuşma': 5, 'Yazma': 5, 'Okuma': 5, 'Vezin': 5, 'Sözlük': 5, 'Tercüme': 5 },
            notes: ""
        };

        currentClass.students.push(newStudent);

        // Giriş kutusunu temizle
        document.getElementById('singleStuName').value = "";
        
        // Veriyi kaydet ve listeyi yenile
        save(); 
        renderStudents();
        
        console.log(`Güvenli Kod Oluşturuldu: ${val} -> ${sCode}`);
    } else {
        alert("Lütfen öğrenci adı giriniz!");
    }
}

function updateStudentName(i, val) {
    if (val.trim()) {
        data.levels[curLId].classes[curCId].students[i].name = val.trim();
        save();
    }
}

/* Okul numarasi (istege bagli). Bos birakilirsa alan tamamen silinir.
   Sadece rakam kabul edilir; takim kurarken numarayla cagirmak icin kullanilir. */
function updateStudentNo(i, val) {
    try {
        var ogr = data.levels[curLId].classes[curCId].students[i];
        if (!ogr) return;
        var temiz = String(val == null ? '' : val).replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '').slice(0, 6);
        if (!temiz) { delete ogr.numara; }
        else { ogr.numara = temiz; }
        save();
        if (typeof llTakimCiz === 'function') llTakimCiz();
    } catch (e) { console.warn('updateStudentNo', e); }
}
window.updateStudentNo = updateStudentNo;

/* Ogrenci silme de sifre ister (kurum/seviye/sinif silme ile ayni kural). */
/* SİLME: satır ile BAĞ ayrı şeylerdir.
   - Hesapsız öğrenci: eski sade onay penceresi (değişmedi).
   - Hesaplı öğrenci: öğretmen ikisini ayrı ayrı seçer —
       * "Bağı kopar"   -> satır ve notlar kalır, bulut bağı kesilir
       * "Tamamen sil"  -> satır gider, bağ da kesilir
   Eskiden satır silinince bulut bağı OLDUĞU GİBİ kalıyordu; öğrenci
   silindiği sınıfı görmeye devam ediyordu (ancak bir sonraki öğretmen
   girişinde OH.bagTemizligi fark edip koparıyordu).                    */
function deleteStu(i) {
    const devam = function () {
        const liste = (((data.levels[curLId] || {}).classes || {})[curCId] || {}).students;
        if (!Array.isArray(liste)) return;
        const st = liste[i];
        const ad = (st && st.name) ? st.name : 'Bu öğrenci';

        if (!st || !st.hesapUid) {
            showConfirm("Öğrenci Sil", "Bu öğrenciyi silmek istediğinize emin misiniz?", llIcon('cop','lli-xl'), () => {
                liste.splice(i, 1);
                save();
                renderStudents();
            });
            return;
        }

        llSecim({
            baslik: '⚠️ ' + ad,
            mesaj: 'Bu öğrencinin bağlı bir hesabı var' +
                   (st.hesapEmail ? ' (' + st.hesapEmail + ')' : '') + '. Ne yapılsın?',
            secenekler: [
                {
                    etiket: 'Bağı kopar — öğrenci listede kalsın',
                    aciklama: 'Notları, davranış kayıtları ve giriş kodu durur. Öğrenci bu sınıfı artık görmez; ' +
                              'isterse aynı kodla yeniden bağlanabilir.',
                    ton: 'normal',
                    calis: function () {
                        llBagiKopar(st);
                        save(); renderStudents();
                        llBilgi('"' + ad + '" hesap bağı koparıldı. Öğrenci listede duruyor.');
                    }
                },
                {
                    etiket: 'Öğrenciyi tamamen sil',
                    aciklama: 'Satır listeden kalkar, bu sınıftaki notları da gider. Hesap bağı da koparılır.',
                    ton: 'tehlike',
                    calis: function () {
                        llBagiKopar(st);
                        liste.splice(i, 1);
                        save(); renderStudents();
                        llBilgi('"' + ad + '" silindi; hesap bağı da koparıldı.');
                    }
                }
            ]
        });
    };
    if (typeof islemSifresiSor === 'function') islemSifresiSor(devam); else devam();
}

// --- NOTLAR VE SONUÇLAR ---

/* ==========================================================================
   DÖNEM SİSTEMİ — notlar dönem dönem tutulur (1. Dönem, 2. Dönem, ...)
   --------------------------------------------------------------------------
   - Dönem listesi seviyede saklanır: lvl.config.donemler / aktifDonem
   - 1. Dönem notları ESKİ alanlarda kalır (s.hw / s.ex) -> geriye uyumlu.
     Sonraki dönemler s.hwD[d] / s.exD[d] altındadır.
   - Performans / Sınavlar / Genel Sonuç sekmelerinin üstünde dönem şeridi
     görünür; Genel Sonuç ayrıca "Genel (Tümü)" görünümü sunar.
   ========================================================================== */

function donemler(lId) {
    const lvl = data.levels[lId];
    if (!lvl) return ['1. Dönem'];
    if (!lvl.config) lvl.config = {};
    if (!Array.isArray(lvl.config.donemler) || !lvl.config.donemler.length) lvl.config.donemler = ['1. Dönem'];
    let a = parseInt(lvl.config.aktifDonem);
    if (!isFinite(a) || a < 0 || a >= lvl.config.donemler.length) lvl.config.aktifDonem = 0;
    return lvl.config.donemler;
}
function aktifDonem(lId) { donemler(lId); return parseInt(data.levels[lId].config.aktifDonem) || 0; }

/* Ogrencinin ilgili donemdeki not dizisi (yoksa acilir). */
function donemNotlari(s, type, di) {
    if (!di) { if (!Array.isArray(s[type])) s[type] = []; return s[type]; }
    const k = type + 'D';
    if (!s[k]) s[k] = {};
    if (!Array.isArray(s[k][di])) s[k][di] = [];
    return s[k][di];
}
window.llDonemNotlari = donemNotlari;
window.llAktifDonem = aktifDonem;

var resGenelAcik = false;      /* Genel Sonuç: tek dönem mi, tümü mü */

function donemSec(di) {
    donemler(curLId);
    data.levels[curLId].config.aktifDonem = di;
    resGenelAcik = false;
    save();
    renderGrades('hw'); renderGrades('ex');
    if (typeof renderResults === 'function') renderResults();
}
window.donemSec = donemSec;
function donemGenelSec() {
    resGenelAcik = true;
    renderResults();
}
window.donemGenelSec = donemGenelSec;
function donemEkle() {
    const ds = donemler(curLId);
    const ad = prompt('Yeni dönemin adı:', (ds.length + 1) + '. Dönem');
    if (!ad || !ad.trim()) return;
    ds.push(ad.trim());
    donemSec(ds.length - 1);
}
window.donemEkle = donemEkle;

/* Tablonun ustune donem seridi cizer. tip: 'hw' | 'ex' | 'res' */
function donemSeritCiz(tableEl, tip) {
    if (!tableEl || !tableEl.parentElement) return;
    let kutu = document.getElementById('donemSerit_' + tip);
    if (!kutu || kutu.parentElement !== tableEl.parentElement) {
        if (kutu) kutu.remove();
        kutu = document.createElement('div');
        kutu.id = 'donemSerit_' + tip;
        kutu.setAttribute('style', 'display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin:0 0 12px;');
        tableEl.parentElement.insertBefore(kutu, tableEl);
    }
    const ds = donemler(curLId);
    const akt = (tip === 'res' && resGenelAcik) ? -1 : aktifDonem(curLId);
    const hap = (etkin, ic, oc, baslik) =>
        `<button type="button" onclick="${oc}" title="${baslik || ''}" style="padding:6px 16px; border-radius:999px;` +
        `cursor:pointer; font-family:inherit; font-weight:700; font-size:.85rem; border:1px solid ` +
        (etkin ? '#16A085; background:#16A085; color:#fff;' : '#D5E3E0; background:#fff; color:#5c7a74;') +
        `">${ic}</button>`;
    let h = ds.map((ad, i) => hap(akt === i, behKacis(ad), 'donemSec(' + i + ')', ad + ' notları')).join('');
    if (tip === 'res' && ds.length > 1)
        h += hap(akt === -1, 'Genel (Tümü)', 'donemGenelSec()', 'Bütün dönemlerin sonucu');
    h += hap(false, '+ Dönem', 'donemEkle()', 'Yeni dönem ekle');
    kutu.innerHTML = h;
}

function renderGrades(type) {
    let config = data.levels[curLId].config[type];
    let table = document.getElementById(type + 'Table');
    if (!table) return;

    donemSeritCiz(table, type);          /* donem secici tablo ustunde */
    const dnm = aktifDonem(curLId);      /* gosterilen donem */

    // Davranış puanı yalnızca Performans sekmesinde (hw) ve seviye ayarında
    // açıldıysa görünür. Kapalıysa tablo eskisi gibi kalır.
    const beh = (type === 'hw') ? behAyar(curLId) : null;
    const behAcik = !!(beh && beh.aktif);
    if (type === 'hw') behBilgiCiz(beh);

    // Tablo başlıklarını oluştur
    const ortEtki = !!(behAcik && beh.ortEtki);
    /* Ayri "Davranış" / "Davranışlı ORT" sutunu YOK: sayilar isim yanindaki
       arti/eksi tuslarinin USTUNDE, etki dogrudan Ağ. ORT'un icindedir. */
    table.innerHTML = `<tr><th>Öğrenci</th>${config.map(c => `<th>${c.n} (%${c.w})</th>`).join('')} <th title="${ortEtki ? 'Davranış puanı katılmış ağırlıklı ortalama' : 'Ağırlıklı ortalama'}">Ağ. ORT</th><th class="ll-not-sil-bas" title="Öğrenciyi listeden sil">Sil</th></tr>`;

    data.levels[curLId].classes[curCId].students.forEach((s, si) => {
        let row = table.insertRow();
        const nameCell = row.insertCell();
        if (type === 'hw' && beh) {
            /* +/- tuslari OGRENCI ISMININ YANINDA; ustlerinde KAC ARTI /
               KAC EKSI alindigi yazar (yatay hap bicimi). Davranis puani
               seviyede ACIK degilse tuslar gri ve pasif gorunur. */
            const eksiN = (s.behLog || []).filter(k => (parseInt(k.d) || 0) < 0).length;
            const artiN = (s.behLog || []).filter(k => (parseInt(k.d) || 0) > 0).length;
            const hapStil = 'display:inline-flex; align-items:center; justify-content:center; gap:5px;' +
                'min-width:44px; padding:3px 11px; border-radius:999px; font-weight:800; line-height:1.25;';
            const pasifStil = ' opacity:.35; filter:grayscale(1); cursor:default; pointer-events:none;';
            const eksiT = behAcik
                ? `onclick="behAc(${si},-1)" title="Eksi ver (-${beh.adim}) — şimdiye dek ${eksiN} eksi" style="${hapStil}"`
                : `disabled title="Davranış puanı kapalı — Seviye Ayarları penceresinden açabilirsiniz" style="${hapStil}${pasifStil}"`;
            const artiT = behAcik
                ? `onclick="behAc(${si},1)" title="Artı ver (+${beh.adim}) — şimdiye dek ${artiN} artı" style="${hapStil}"`
                : `disabled title="Davranış puanı kapalı — Seviye Ayarları penceresinden açabilirsiniz" style="${hapStil}${pasifStil}"`;
            nameCell.innerHTML =
                `<div style="display:flex; align-items:center; gap:7px;">` +
                `<button type="button" class="beh-tus eksi" ${eksiT}>&minus;${behAcik ? `<span style="font-size:.82em;">${eksiN}</span>` : ''}</button>` +
                `<button type="button" class="beh-tus arti" ${artiT}>+${behAcik ? `<span style="font-size:.82em;">${artiN}</span>` : ''}</button>` +
                `<input type="text" class="student-name-input ll-not-isim" value="${behKacis(s.name || '')}" onchange="llNotIsimDegis(${si}, this.value)" placeholder="Öğrenci Adı" aria-label="Öğrencinin adı" style="flex:1;">` +   /* LİSTE MENÜSÜ: isim yerinde */
                (behAcik ? `<button type="button" class="beh-gecmis-tus" onclick="behGecmis(${si})" title="Davranış geçmişi">${llIcon('saat')}</button>` : '') +
                `</div>`;
        } else {
            nameCell.innerHTML = '<input type="text" class="student-name-input ll-not-isim" value="' + behKacis(s.name || '') + '" onchange="llNotIsimDegis(' + si + ', this.value)" placeholder="Öğrenci Adı" aria-label="Öğrencinin adı">';   /* LİSTE MENÜSÜ: isim yerinde */
        }

        let weightedTotal = 0;

        const notlar = donemNotlari(s, type, dnm);
        config.forEach((c, ci) => {
            // Veri varsa al, yoksa 0 kabul et (AKTIF DONEMIN notlari)
            let val = notlar[ci] ? parseFloat(notlar[ci]) : 0;
            let weight = parseFloat(c.w || 0) / 100;
            weightedTotal += (val * weight);

            row.insertCell().innerHTML = `
                <input type="number"
                       value="${val}"
                       onfocus="if(this.value=='0'){this.value='';} this.select();"
                       onblur="if(this.value.trim()==''){this.value='0';}"
                       onchange="updateGrade('${type}',${si},${ci},this.value)"
                       style="width:60px; text-align:center; border-radius:4px; border:1px solid #ddd;">`;
        });

        // Ağırlıklı ortalama: davranış etkisi (net × katsayı) DOĞRUDAN içinde.
        // Artı puanlar ekler, eksi puanlar ortalamadan DÜŞER; fark rozetle görünür.
        let avgCell = row.insertCell();
        avgCell.style.fontWeight = "bold";
        if (type === 'hw' && ortEtki) {
            const r = behOrtUygula(weightedTotal, beh, s);
            avgCell.className = 'beh-ort-hucre ' + (r.etki > 0 ? 'arti' : (r.etki < 0 ? 'eksi' : ''));
            if (!r.etki) avgCell.style.color = "var(--primary)";
            avgCell.innerHTML = `${r.son.toFixed(2)}${r.etki ? `<span class="beh-ort-fark">${r.etki > 0 ? '+' : ''}${r.etki.toFixed(2)}</span>` : ''}`;
            avgCell.title = `Ödev ortalaması ${weightedTotal.toFixed(2)} ${r.etki >= 0 ? '+' : '−'} ${Math.abs(r.etki).toFixed(2)} davranış = ${r.son.toFixed(2)}`;
        } else {
            avgCell.style.color = "var(--primary)";
            avgCell.innerText = weightedTotal.toFixed(2);
        }
        llNotSilHucre(row, si);                                       /* LİSTE MENÜSÜ: satırda sil */
    });
    llBosSatirNot(table, type, config.length);                         /* BOŞ SATIR (02.11.2026): en altta hep bir boş satır */
    llIsimEkleSatiri(type, table);                                     /* LİSTE MENÜSÜ: üstte isim ekleme (hep açık) */
}

/* ==========================================================================
   DAVRANIŞ PUANI — PERFORMANS SEKMESİ İŞLEYİŞİ
   ========================================================================== */

/* Öğrencinin net davranış puanı: kayıtların toplamı.
   Toplamı ayrıca saklamıyoruz ki bir kayıt silinince puan kendiliğinden düzelsin. */
function behNet(s) {
    if (!s || !Array.isArray(s.behLog)) return 0;
    return s.behLog.reduce((t, k) => t + (parseInt(k.d) || 0), 0);
}

/* Performans sekmesinin üstündeki bilgi/uyarı şeridi. */
function behBilgiCiz(beh) {
    const kutu = document.getElementById('behBilgi');
    if (!kutu) return;
    if (!beh || !beh.aktif) {
        kutu.innerHTML = `<div class="beh-uyari">${llIcon('terazi')} <strong>Davranış puanı kapalı.</strong>
            Öğrencilere artı/eksi verebilmek için soldaki seviyenin <strong>${llIcon('ayar')} Seviye Ayarları</strong> penceresinden
            “Davranış Puanı” bölümünü açmanız yeterli.</div>`;
    } else {
        kutu.innerHTML = `<div class="beh-uyari" style="border-left-color:#27ae60; background:#f2fbf5; color:#1e8449;">
            ${llIcon('terazi')} <strong>Davranış puanı açık.</strong> Her basış <strong>${beh.adim}</strong> puan değerinde;
            artı veya eksiye bastığınızda sebep sorulur, sisteme ve öğrencinin <strong>Özel Notlar</strong>ına kaydedilir.
            ${beh.ortEtki
                ? `<br>${llIcon('grafik')} Ortalamaya <strong>yansıyor</strong>: net puan × <strong>${beh.ortKat}</strong> katsayısı ağırlıklı ortalamaya eklenir (0–100 arasında tutulur).`
                : `<br>${llIcon('grafik')} Ortalamaya <strong>yansımıyor</strong>. İsterseniz Seviye Ayarları’ndan “Ödev ortalamasına yansısın” seçeneğini açabilirsiniz.`}
            </div>`;
    }
}

let behSecim = null;   // { si, yon, adim, sebep }

/* + veya - tuşuna basılınca sebep popup'ını açar. */
function behAc(si, yon) {
    const beh = behAyar(curLId);
    if (!beh || !beh.aktif) return;
    const s = data.levels[curLId].classes[curCId].students[si];
    if (!s) return;

    behSecim = { si: si, yon: (yon < 0 ? -1 : 1), adim: beh.adim, sebep: null };

    const modal = document.getElementById('behModal');
    const arti = behSecim.yon > 0;
    modal.classList.toggle('yon-arti', arti);
    modal.classList.toggle('yon-eksi', !arti);

    document.getElementById('behBaslik').innerHTML = arti ? llIcon('arti')+' Artı Puan' : llIcon('eksi')+' Eksi Puan';
    document.getElementById('behOgrenci').innerText = s.name;
    document.getElementById('behMiktar').innerText = (arti ? '+' : '−') + beh.adim;
    document.getElementById('behSoru').innerText = arti
        ? 'Hangi davranışı için artı veriyorsunuz?'
        : 'Hangi davranışı için eksi veriyorsunuz?';

    const liste = arti ? beh.arti : beh.eksi;
    document.getElementById('behSecenekler').innerHTML = liste.map((t, i) =>
        `<button type="button" class="beh-sec" onclick="behSebepSec(this, ${i})">${behKacis(t)}</button>`
    ).join('');

    document.getElementById('behNot').value = '';
    document.getElementById('behOnay').disabled = true;
    modal.style.display = 'flex';
}

/* Popup'ta bir sebep başlığı seçilir. */
function behSebepSec(el, i) {
    if (!behSecim) return;
    const beh = behAyar(curLId);
    const liste = behSecim.yon > 0 ? beh.arti : beh.eksi;
    behSecim.sebep = liste[i];
    document.querySelectorAll('#behSecenekler .beh-sec').forEach(b => b.classList.remove('secili'));
    el.classList.add('secili');
    document.getElementById('behOnay').disabled = false;
}

function behKapat() {
    behSecim = null;
    const m = document.getElementById('behModal');
    if (m) m.style.display = 'none';
}

/* Sebebiyle birlikte puanı kaydeder (localStorage + Firestore -> save()). */
function behKaydet() {
    if (!behSecim || !behSecim.sebep) return;
    const s = data.levels[curLId].classes[curCId].students[behSecim.si];
    if (!s) return;
    if (!Array.isArray(s.behLog)) s.behLog = [];

    const d = new Date();
    const ikili = n => String(n).padStart(2, '0');
    const kayit = {
        d: behSecim.yon * behSecim.adim,                 // +2 / -1 gibi
        sebep: behSecim.sebep,                           // seçilen başlık
        not: (document.getElementById('behNot').value || '').trim(),
        tarih: `${ikili(d.getDate())}.${ikili(d.getMonth() + 1)}.${d.getFullYear()} ${ikili(d.getHours())}:${ikili(d.getMinutes())}`,
        ts: d.getTime()
    };
    s.behLog.push(kayit);

    // Aynı kayıt öğrencinin "Özel Notlar" defterine de düşsün.
    if (!Array.isArray(s.noteLog)) s.noteLog = [];
    s.noteLog.push({
        tur: 'davranis',
        d: kayit.d,
        baslik: (kayit.d > 0 ? 'Artı puan' : 'Eksi puan') + ' (' + (kayit.d > 0 ? '+' : '') + kayit.d + ')',
        sebep: kayit.sebep,
        not: kayit.not,
        tarih: kayit.tarih,
        ts: kayit.ts
    });

    if (typeof llPuanSesi === 'function') llPuanSesi(behSecim.yon > 0);
    save();
    behKapat();
    renderGrades('hw');
}

/* Bir öğrencinin davranış geçmişini gösterir. */
let behLogStu = null;
function behGecmis(si) {
    behLogStu = si;
    const s = data.levels[curLId].classes[curCId].students[si];
    if (!s) return;
    document.getElementById('behLogOgrenci').innerText = s.name;
    behLogCiz();
    document.getElementById('behLogModal').style.display = 'flex';
}

function behLogCiz() {
    const s = data.levels[curLId].classes[curCId].students[behLogStu];
    const kayitlar = (s && Array.isArray(s.behLog)) ? s.behLog : [];
    const artiT = kayitlar.filter(k => k.d > 0).reduce((t, k) => t + k.d, 0);
    const eksiT = kayitlar.filter(k => k.d < 0).reduce((t, k) => t + k.d, 0);

    document.getElementById('behLogOzet').innerHTML = `
        <div><span style="color:#1e8449;">+${artiT}</span><small>Artı</small></div>
        <div><span style="color:#c0392b;">${eksiT}</span><small>Eksi</small></div>
        <div><span>${artiT + eksiT > 0 ? '+' : ''}${artiT + eksiT}</span><small>Net</small></div>`;

    const kap = document.getElementById('behLogListe');
    if (!kayitlar.length) {
        kap.innerHTML = `<div class="beh-bos">Henüz kayıt yok.</div>`;
        return;
    }
    // En yeni kayıt en üstte
    kap.innerHTML = kayitlar.map((k, i) => ({ k: k, i: i })).reverse().map(o => `
        <div class="beh-kayit">
            <div class="beh-d ${o.k.d > 0 ? 'arti' : 'eksi'}">${o.k.d > 0 ? '+' : ''}${o.k.d}</div>
            <div class="beh-sebep">${behKacis(o.k.sebep)}
                <small>${behKacis(o.k.tarih || '')}${o.k.not ? ' • ' + behKacis(o.k.not) : ''}</small>
            </div>
            <button class="beh-kaldir" onclick="behKayitSil(${o.i})" title="Bu kaydı sil">${llIcon('cop')}</button>
        </div>`).join('');
}

/* Yanlışlıkla verilen bir puanı sebebiyle birlikte kaldırır. */
function behKayitSil(i) {
    const s = data.levels[curLId].classes[curCId].students[behLogStu];
    if (!s || !Array.isArray(s.behLog)) return;
    llOnay("Bu davranış kaydı silinsin mi? Puan da geri alınacak.", () => {
        const silinen = s.behLog[i];
        s.behLog.splice(i, 1);
        // Özel Notlar defterindeki eşi de kaldırılsın.
        if (silinen && Array.isArray(s.noteLog)) {
            const j = s.noteLog.findIndex(n => n.tur === 'davranis' && n.ts === silinen.ts && n.sebep === silinen.sebep);
            if (j > -1) s.noteLog.splice(j, 1);
        }
        save();
        behLogCiz();
        renderGrades('hw');
    }, { evet: 'Kaydı Sil' });
}

function behLogKapat() {
    const m = document.getElementById('behLogModal');
    if (m) m.style.display = 'none';
    behLogStu = null;
}

    function updateGrade(t, si, ci, v) {
        let s = data.levels[curLId].classes[curCId].students[si];
        /* Not, AKTIF DONEMIN dizisine yazilir (1. Donem = eski s.hw/s.ex). */
        donemNotlari(s, t, aktifDonem(curLId))[ci] = v;
        save(); renderGrades(t);
    }


    // --- BECERİ (SKILLS) YÖNETİMİ ---
    const skillTypes = [
        {n: 'Konuşma', c: '#3498db'}, {n: 'Yazma', c: '#e74c3c'}, 
        {n: 'Okuma', c: '#2ecc71'}, {n: 'Vezin', c: '#f1c40f'}, 
        {n: 'Sözlük', c: '#9b59b6'}, {n: 'Tercüme', c: '#e67e22'}
    ];
    let curSkillStuIdx = null;

    function openSkillModal(idx) {
        curSkillStuIdx = idx;
        let s = data.levels[curLId].classes[curCId].students[idx];
        if(!s.skills) s.skills = {};
        document.getElementById('skillModalTitle').innerText = s.name + " - Beceriler";
        let c = document.getElementById('skillSliders');
        c.innerHTML = '';
        skillTypes.forEach(sk => {
            let val = s.skills[sk.n] || 1;
            c.innerHTML += `
                <div style="margin-bottom:15px;">
                    <div style="display:flex; justify-content:space-between;">
                        <span>${sk.n}</span><span style="color:${sk.c}; font-weight:bold;">${val}/10</span>
                    </div>
                    <input type="range" min="1" max="10" value="${val}" class="skill-slider"
                    style="background: linear-gradient(to right, ${sk.c} ${(val-1)*11.1}%, #e0e0e0 ${(val-1)*11.1}%);"
                    oninput="this.previousElementSibling.children[1].innerText=this.value+'/10'; this.style.background='linear-gradient(to right, ${sk.c} '+(this.value-1)*11.1+'%, #e0e0e0 '+(this.value-1)*11.1+'%)'; updateSkillVal('${sk.n}', this.value)">
                </div>`;
        });
        document.getElementById('skillModal').style.display = 'flex';
    }
    
    function updateSkillVal(n, v) {
        data.levels[curLId].classes[curCId].students[curSkillStuIdx].skills[n] = parseInt(v);
    }
    function closeSkillModal() { save(); document.getElementById('skillModal').style.display = 'none'; }

    // --- ETKİNLİK VE KURA ---
    function pick(type, color) {
        if(!curCId) return alert("Sınıf seçin!");
        let cls = data.levels[curLId].classes[curCId];
        const kn = kuraNoDurum(cls);                                   /* KURA NUMARAYLA: isimsiz sınıf ya da «Numarayla çek» */
        if (kn.acik) return kuraNoCek(cls, kn, type, color);
        if(!cls.students.length) return alert("Öğrenci yok!");
        const hk = kuraHavuzAnah(type);                                /* havuz sınıf başına */
        if (pools[hk]) pools[hk] = pools[hk].filter(i => i < cls.students.length);

        if(!pools[hk] || !pools[hk].length) pools[hk] = [...Array(cls.students.length).keys()];
        
        let disp = document.getElementById('luckyStudent');
        let count = 0;
        let int = setInterval(() => {
            disp.innerText = cls.students[Math.floor(Math.random()*cls.students.length)].name;
            if(++count > 20) {
                clearInterval(int);
                let pIdx = Math.floor(Math.random()*pools[hk].length);
                let sIdx = pools[hk].splice(pIdx, 1)[0];
                let stu = cls.students[sIdx];
                disp.innerText = stu.name;
                document.getElementById('activityType').innerHTML = llIcon('hedef') + " " + behKacis(type || '');
                if(!stu.history) stu.history = [];
                stu.history.push(color);
                llKuraSesi();
                save(); renderActivityStatus();
            }
        }, 80);
    }

function renderActivityButtons() {
    const grid = document.querySelector('.activity-grid'); 
    if (!grid || !curLId || !data.levels[curLId]) return;

    let level = data.levels[curLId];
    
    // Eğer kura listesi boşsa (ilk kez açılıyorsa) varsayılanları kullan
    let kuraList = level.config.kura || [
        {n: 'Konuşma'}, {n: 'Yazma'}, {n: 'Okuma'},
        {n: 'Vezin'}, {n: 'Sözlük'}, {n: 'Tercüme'}
    ];

    grid.innerHTML = ''; 
    const colors = ['#3498db', '#e74c3c', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22'];

    kuraList.forEach((item, index) => {
        const color = colors[index % colors.length];
        const wrapper = document.createElement('div');
        wrapper.className = 'act-btn-wrapper';
        wrapper.style.width = "100%";
        
        wrapper.innerHTML = `
            <button class="act-btn" style="background:${color}; width:100%; min-height:95px; border-radius:12px; border:none; color:white; font-weight:bold; cursor:pointer; font-family:'Marhey', sans-serif; font-size:1.1rem;" 
                    onclick="pick('${item.n}', '${color}')">
                ${item.n}
            </button>
        `;
        grid.appendChild(wrapper);
    });

    /* + Baslik Ekle karosu: yeni kura basligi buradan eklenir; Seviye
       Ayarlari listesi ayni config'ten okudugu icin OTOMATIK guncellenir. */
    const ekle = document.createElement('div');
    ekle.className = 'act-btn-wrapper';
    ekle.style.width = "100%";
    ekle.innerHTML = `
        <button class="act-btn" onclick="kuraBaslikEkle()" title="Yeni kura başlığı ekle"
            style="background:#fff; width:100%; min-height:95px; border-radius:12px; border:2px dashed #E8A87C;
            color:#B34700; font-weight:bold; cursor:pointer; font-family:'Marhey', sans-serif; font-size:1.05rem;">+ Başlık Ekle</button>`;
    grid.appendChild(ekle);
}

function kuraBaslikEkle() {
    if (!curLId || !data.levels[curLId]) return;
    const ad = prompt('Yeni kura başlığı (Örn: Ezber):');
    if (!ad || !ad.trim()) return;
    const lvl = data.levels[curLId];
    if (!Array.isArray(lvl.config.kura) || !lvl.config.kura.length) {
        lvl.config.kura = [
            {n: 'Konuşma'}, {n: 'Yazma'}, {n: 'Okuma'},
            {n: 'Vezin'}, {n: 'Sözlük'}, {n: 'Tercüme'}
        ];
    }
    if (lvl.config.kura.some(k => (k.n || '').toLowerCase() === ad.trim().toLowerCase())) {
        alert('Bu başlık zaten var.'); return;
    }
    lvl.config.kura.push({ n: ad.trim() });
    save();
    renderActivityButtons();
    if (typeof renderActivityStatus === 'function') renderActivityStatus();
}
window.kuraBaslikEkle = kuraBaslikEkle;


function addKuraRow(name = "") {
    const container = document.getElementById('lvlKuraList');
    const div = document.createElement('div');
    div.style = "margin-bottom:8px; display:flex; gap:5px;";
    div.innerHTML = `
        <input type="text" class="kura-n" value="${name}" placeholder="Kura Başlığı" style="flex:1; padding:8px; border:1px solid #ddd; border-radius:8px;">
        <span title="Kura başlıkları buradan silinemez (kura geçmişi ve havuzlar korunur)" style="display:inline-flex; align-items:center; padding:0 10px; color:#B9A08D; font-size:1rem;">🔒</span>
    `;
    container.appendChild(div);
}

    /* Havuz durumu sütunu, kura düğmeleriyle aynı listeden beslenir; başlık
       değişince "Havuz Durumu" da yeni adları gösterir (eski sabit liste
       yeniden adlandırmalarda geride kalıyordu). */
    function llKuraListesi() {
        const lvl = curLId && data.levels ? data.levels[curLId] : null;
        const kura = lvl && lvl.config && lvl.config.kura;
        if (!kura || !kura.length) return skillTypes;
        const renk = ['#3498db', '#e74c3c', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22'];
        return kura.map((k, i) => ({ n: k.n, c: renk[i % renk.length] }));
    }

    function renderActivityStatus() {
        if(!curCId) return;
        kuraNoCiz();                                                    /* KURA NUMARAYLA (01.11.2026): vurgulu kart */
        { const kn = kuraNoDurum(); kuraNoDurumCiz(kn, data.levels[curLId].classes[curCId]); if (kn.acik) return; }
        let table = document.getElementById('activityStatusTable');
        table.innerHTML = `<tr><th>Öğrenci</th><th>Geçmiş (Silmek için tıkla)</th><th>Havuz Durumu</th></tr>`;
        data.levels[curLId].classes[curCId].students.forEach((s, idx) => {
            let hist = (s.history||[]).map((c, hi) => `<span class="marker" style="background:${c}; cursor:pointer;" onclick="delHist(${idx},${hi})"></span>`).join('');
            let poolSt = llKuraListesi().map(st => {
                let exist = !pools[kuraHavuzAnah(st.n)] || pools[kuraHavuzAnah(st.n)].includes(idx);
                return `<span style="font-size:0.8em; color:${exist?'#2ecc71':'#e74c3c'}; ${!exist?'text-decoration:line-through':''}">${llIcon('nokta')} ${st.n}</span>`;
            }).join(' ');
            table.insertRow().innerHTML = `<td>${s.name}</td><td>${hist}</td><td>${poolSt}</td>`;
        });
    }

    function delHist(si, hi) {
        llOnay("Silinsin mi?", () => {
            data.levels[curLId].classes[curCId].students[si].history.splice(hi, 1);
            save(); renderActivityStatus();
        });
    }
    function resetPools() {
        llOnay("Tüm geçmiş ve havuzlar sıfırlansın mı?", () => {
            pools = {};
            data.levels[curLId].classes[curCId].students.forEach(s => s.history = []);
            { const c = data.levels[curLId].classes[curCId]; if (c && c.kuraNo) c.kuraNo.gecmis = {}; }   /* KURA NUMARAYLA */
            save(); renderActivityStatus();
        });
    }

    // --- SEVİYE AYARLARI ---

/* ==========================================================================
   DAVRANIŞ PUANI (ARTI / EKSİ) — VARSAYILANLAR
   Bu bölüm seviye ayarlarında HER ZAMAN görünür, ama varsayılan olarak
   PASİFTİR. Öğretmen isterse anahtarı açar; ancak o zaman Performans
   sekmesinde öğrencilere +/- verilebilir.
   ========================================================================== */
const BEH_VARSAYILAN_EKSI = [
    "Sınıf düzenini bozmak",
    "Saygısızlık",
    "Ödevini yapmamak",
    "Derse geç kalmak",
    "İzinsiz konuşmak",
    "Arkadaşını rahatsız etmek",
    "Ders malzemesi getirmemek",
    "Derste telefonla ilgilenmek",
    "Ders dışı işle uğraşmak",
    "Sıra ve temizlik kurallarına uymamak"
];
const BEH_VARSAYILAN_ARTI = [
    "Çalışkan",
    "Örnek davranış",
    "Derse aktif katılım",
    "Ödevini eksiksiz yapmak",
    "Arkadaşına yardım etmek",
    "Nazik ve saygılı",
    "Sorumluluk almak",
    "Defteri temiz ve düzenli",
    "Gönüllü söz almak",
    "Belirgin gelişme gösterdi"
];

/* Seviyenin davranış ayarını getirir; yoksa varsayılanı kurar. */
function behAyar(lId) {
    const lvl = data.levels[lId];
    if (!lvl) return null;
    if (!lvl.config) lvl.config = {};
    if (!lvl.config.beh) {
        lvl.config.beh = {
            aktif: false,                        // varsayılan: PASİF
            adim: 1,                             // bir basışta verilen puan (1-3)
            arti: BEH_VARSAYILAN_ARTI.slice(),
            eksi: BEH_VARSAYILAN_EKSI.slice(),
            ortEtki: true,                       // ödev ortalamasına yansısın mı? — VARSAYILAN AÇIK
            ortKat: 1                            // net puan × katsayı
        };
    }
    const b = lvl.config.beh;
    if (typeof b.aktif !== 'boolean') b.aktif = false;
    b.adim = Math.min(3, Math.max(1, parseInt(b.adim) || 1));   // en az 1, en fazla 3
    if (typeof b.ortEtki !== 'boolean') b.ortEtki = true;
    /* GEÇİŞ: "ortalamaya yansısın" artık VARSAYILAN AÇIK. Öğretmen bu ayarı
       Seviye Ayarları penceresinden hiç kaydetmediyse (ortEtkiSecildi yok),
       eski kayıtlardaki otomatik false değeri açığa çevrilir. Öğretmen
       kutuyu bilerek kapatıp kaydederse ortEtkiSecildi=true olur ve
       tercihi bir daha ezilmez. */
    if (!b.ortEtkiSecildi && !b.ortEtki) b.ortEtki = true;
    let k = parseFloat(b.ortKat);
    if (!isFinite(k) || k < 0) k = 1;
    b.ortKat = Math.min(10, Math.round(k * 100) / 100);
    if (!Array.isArray(b.arti) || !b.arti.length) b.arti = BEH_VARSAYILAN_ARTI.slice();
    if (!Array.isArray(b.eksi) || !b.eksi.length) b.eksi = BEH_VARSAYILAN_EKSI.slice();
    return b;
}

/* Davranışın ödev ortalamasına etkisi: net × katsayı, sonuç 0-100 arasına sıkıştırılır. */
function behOrtEtkisi(beh, s) {
    if (!beh || !beh.aktif || !beh.ortEtki) return 0;
    return behNet(s) * (parseFloat(beh.ortKat) || 0);
}
function behOrtUygula(ort, beh, s) {
    const e = behOrtEtkisi(beh, s);
    if (!e) return { son: ort, etki: 0 };
    return { son: Math.max(0, Math.min(100, ort + e)), etki: e };
}

/* HTML'e güvenli yazdırma (sebep başlıkları kullanıcıdan geliyor). */
function behKacis(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// 1. Ayar Penceresini Açan Ana Fonksiyon
/* odak: 'hw' | 'ex' | 'kura' | 'beh' — sekmedeki ayar düğmesinden gelince
   ilgili kart öne çıkar (bk. llAyarAc). Boş bırakılırsa pencere normal açılır. */
/* cId (25.12.2026): pencere bir şubeden açıldıysa o sınıfın ayarları en üstte, seviye ayarları altında. */
function openLvlConfig(lId, odak, cId) {
    curLId = lId;
    const lvl = data.levels[lId];
    if (!lvl) return;
    const sinif = (cId && lvl.classes && lvl.classes[cId]) || null;
    window._lvlSinif = sinif ? cId : null;
    lvlBekle(lId, window._lvlSinif);

    llGovdeyeAl('lvlModal');   /* profilden acilinca da gorunsun (gizli bolumden cikar) */
    const modal = document.getElementById('lvlModal');
    if (!modal) return;

    // 1. Veri Yapısı Kontrolü (Eğer yoksa varsayılanları ata)
    if (!lvl.config) lvl.config = {};
    if (!lvl.config.hw) lvl.config.hw = [{n: '1. Ödev', w: 25}, {n: '2. Ödev', w: 25}, {n: '3. Ödev', w: 25}, {n: '4. Ödev', w: 25}];
    if (!lvl.config.ex) lvl.config.ex = [{n: 'Dinleme', w: 25}, {n: 'Konuşma', w: 25}, {n: 'Yazılı', w: 50}];
    if (!lvl.config.kura) lvl.config.kura = [{n: 'Konuşma'}, {n: 'Yazma'}, {n: 'Okuma'}, {n: 'Vezin'}, {n: 'Sözlük'}, {n: 'Tercüme'}];
    const beh = behAyar(lId);

    // Pencere artık ekranın %80'ini kaplıyor: başlık + kaydırılan gövde + alt bar
    modal.style.display = 'flex';

    // Modal içeriğini her açılışta sıfırdan ve düzenli bir yapıyla kuralım
    modal.innerHTML = `
        <div class="lvl-bas">
            <div>
                <h3>${llIcon('ayar')} ${sinif ? 'Sınıf ve Seviye Ayarları' : 'Seviye Ayarları'}</h3>
                <div class="lvl-ad" id="lvlBasAd">${behKacis((sinif ? sinif.name + ' · ' : '') + (lvl.name || ''))}</div>
            </div>
            <button class="lvl-kapat" onclick="lvlKapat()" title="Kapat">&times;</button>
        </div>

        <div class="lvl-govde">
            ${sinif ? `
            <div class="lvl-kart lvl-kimlik" id="lvlKartSinif">
                <h4>${llIcon('sinif')} Sınıf: <span id="lvlSinifBas">${behKacis(sinif.name)}</span></h4>
                <div class="lvl-ad-satir">
                    <label for="lvlSinifAd">Sınıfın adı</label>
                    <input type="text" id="lvlSinifAd" value="${behKacis(sinif.name)}" autocomplete="off"
                        onkeydown="if(event.key==='Enter'){event.preventDefault();lvlSinifAdKaydet();}">
                    <button type="button" class="lvl-islem" onclick="lvlSinifAdKaydet()">${llIcon('kalem')} Adı Değiştir</button>
                </div>
                <div class="lvl-islemler">
                    <button type="button" class="lvl-islem" onclick="sinifArsivle('${lId}','${cId}')">${llIcon('klasor')} Arşivle</button>
                    <button type="button" class="lvl-islem sil" onclick="deleteClass('${lId}','${cId}')">${llIcon('cop')} Sınıfı Sil</button>
                </div>
            </div>
            <div class="lvl-ayrac"><span>Seviye ayarları: ${behKacis(lvl.name || '')}</span></div>` : ''}
            <div class="lvl-kart lvl-kimlik" id="lvlKartSeviye">
                <div class="lvl-ad-satir">
                    <label for="lvlSeviyeAd">Seviyenin adı</label>
                    <input type="text" id="lvlSeviyeAd" value="${behKacis(lvl.name || '')}" autocomplete="off">
                    <button type="button" class="lvl-islem sil" onclick="deleteLevel('${lId}')">${llIcon('cop')} Seviyeyi Sil</button>
                </div>
            </div>
            <div class="lvl-bilgi">
                <div style="font-weight: bold; margin-bottom: 3px;">${llIcon('duyuru')} Kapsam Bilgilendirmesi:</div>
                Bu seviyede yapacağınız isim ve ağırlık (%) değişiklikleri, bu seviyeye bağlı <strong>tüm sınıflarda</strong> otomatik olarak güncellenir. Değişiklikler Ödev, Sınav ve Kura sekmelerinin tamamını etkiler.
            </div>

            <div class="lvl-izgara">
                <div class="lvl-kart" id="lvlKartHw">
                    <h4>${llIcon('kitap')} Ödevler (Ağırlık %)</h4>
                    <div id="lvlHwList"></div>
                    <button class="btn-add" onclick="llOdevOneriAc()" style="width:100%; margin-top:10px;">+ Ödev Ekle</button>
                    <div id="lvlHwToplam" style="margin-top:10px; padding:8px 12px; border-radius:9px; border:1px solid #A7E8CF; background:#EAFBF4; color:#0E7C66; font-weight:700; font-size:.84rem; text-align:center; line-height:1.35;"></div>
                </div>
                <div class="lvl-kart" id="lvlKartEx">
                    <h4 style="border-bottom-color: var(--danger);">${llIcon('not')} Sınavlar (Ağırlık %)</h4>
                    <div id="lvlExList"></div>
                    <button class="btn-add" onclick="addConfigRow('ex')" style="width:100%; margin-top:10px; background:var(--secondary);">+ Sınav Ekle</button>
                </div>
                <div class="lvl-kart" id="lvlKartKura">
                    <h4 style="border-bottom-color: #2ecc71;">${llIcon('hedef')} Kura Kategorileri</h4>
                    <div id="lvlKuraList"></div>
                    <button class="btn-add" onclick="addKuraRow()" style="width:100%; margin-top:10px; background:#2ecc71;">+ Yeni Kura Kutusu Ekle</button>
                </div>

                <div class="lvl-kart lvl-genis" id="lvlKartBeh">
                    <h4 style="border-bottom-color:#27ae60;">${llIcon('terazi')} Davranış Puanı (Artı / Eksi)</h4>
                    <div class="beh-ust">
                        <div class="beh-tanim">
                            Bu bölüm her seviyede hazır bulunur ve <strong>varsayılan olarak kapalıdır</strong>.
                            Açarsanız <strong>Performans</strong> sekmesinde her öğrencinin yanında artı/eksi tuşları belirir.
                            Her basışta sebep sorulur ve seçilen sebep tarihiyle birlikte sisteme kaydedilir.
                        </div>
                        <label class="beh-anahtar">
                            <input type="checkbox" id="behAktif" ${beh.aktif ? 'checked' : ''} onchange="behAktifDegisti(this)">
                            <span class="beh-ray"></span>
                            <span class="beh-durum" id="behDurumYazi">${beh.aktif ? 'Açık' : 'Kapalı'}</span>
                        </label>
                    </div>

                    <div class="beh-icerik ${beh.aktif ? '' : 'pasif'}" id="behIcerik">
                        <div class="beh-satir">
                            <label>Bir basışta verilecek puan:</label>
                            <div class="beh-adim" id="behAdim">
                                <button type="button" class="${beh.adim === 1 ? 'secili' : ''}" onclick="behAdimSec(1)">1</button>
                                <button type="button" class="${beh.adim === 2 ? 'secili' : ''}" onclick="behAdimSec(2)">2</button>
                                <button type="button" class="${beh.adim === 3 ? 'secili' : ''}" onclick="behAdimSec(3)">3</button>
                            </div>
                            <span class="beh-ornek" id="behOrnek">Örnek: bir artı <strong>+${beh.adim}</strong>, bir eksi <strong>-${beh.adim}</strong> puan.</span>
                        </div>

                        <div class="beh-satir beh-ort-satir">
                            <label class="beh-anahtar">
                                <input type="checkbox" id="behOrtEtki" ${beh.ortEtki ? 'checked' : ''} onchange="behOrtDegisti(this)">
                                <span>Ödev ortalamasına yansısın</span>
                            </label>
                            <div class="beh-kat-kutu ${beh.ortEtki ? '' : 'pasif'}" id="behKatKutu">
                                <label for="behOrtKat">Katsayı:</label>
                                <input type="number" id="behOrtKat" min="0" max="10" step="0.25" value="${beh.ortKat}" oninput="behOrnekGuncelle()">
                                <span class="beh-ornek" id="behOrtOrnek"></span>
                            </div>
                        </div>

                        <div class="beh-sebep-kolon">
                            <div class="beh-kutu arti">
                                <h5>${llIcon('arti')} Artı sebepleri (örnek alınacak davranışlar)</h5>
                                <div class="beh-liste" id="behArtiListe"></div>
                                <button type="button" class="beh-ekle" onclick="behSebepEkle('arti')">+ Yeni başlık ekle</button>
                            </div>
                            <div class="beh-kutu eksi">
                                <h5>${llIcon('eksi')} Eksi sebepleri (sık görülen hatalar)</h5>
                                <div class="beh-liste" id="behEksiListe"></div>
                                <button type="button" class="beh-ekle" onclick="behSebepEkle('eksi')">+ Yeni başlık ekle</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="lvl-alt">
            <span class="lvl-not">* Tüm sınıflar ve sekmeler güncellenecektir.</span>
            <button class="lvl-iptal" onclick="lvlKapat()">İptal</button>
            <button class="lvl-kaydet" onclick="saveLvlConfig()">Değişiklikleri Kaydet</button>
        </div>
    `;

    // 2. Ödevleri yükle
    lvl.config.hw.forEach(item => addConfigRowWithData('hw', item.n, item.w));
    llHwToplamGuncelle();   // ağırlık toplamı göstergesini kur (tek ödev → otomatik 100)

    // 3. Sınavları yükle
    lvl.config.ex.forEach(item => addConfigRowWithData('ex', item.n, item.w));

    // 4. Kura başlıklarını yükle (Sınavdan bağımsız kendi dizisinden çeker)
    lvl.config.kura.forEach(item => {
        addKuraRowWithData(item.n);
    });

    // 5. Davranış sebep başlıklarını yükle
    beh.arti.forEach(t => behSebepSatiri('arti', t));
    beh.eksi.forEach(t => behSebepSatiri('eksi', t));

    // 6. Sekmeden gelindiyse ilgili kartı öne çıkar
    if (odak) llAyarOdak(odak);
}

/* ---------------------------------------------------------------------------
   SEKMEDEN SEVİYE AYARINA KISA YOL (24.09.2026)
   Kura / Performans / Sınavlar sekmelerindeki dişli düğmesi buraya gelir:
   pencere açılır, o sekmenin kartı vurgulanır ve ilk kutuya imleç düşer.
   Ayar seviyeye yazıldığı için kaydedince seviyedeki BÜTÜN sınıflar eşitlenir
   (saveLvlConfig zaten renderActivityButtons + renderGrades çağırıyor).
--------------------------------------------------------------------------- */
function llAyarAc(odak) {
    if (!curLId || !data.levels || !data.levels[curLId]) {
        llBilgi('Ayarları açmak için önce bir sınıf seçin.', 'Seviye ayarları');
        return;
    }
    openLvlConfig(curLId, odak || 'hw', curCId);
}

function llAyarOdak(odak) {
    const kimlik = { hw: 'lvlKartHw', ex: 'lvlKartEx', kura: 'lvlKartKura', beh: 'lvlKartBeh' };
    const kart = document.getElementById(kimlik[odak] || '');
    if (!kart) return;
    setTimeout(function () {
        kart.classList.add('vurgu');
        try { kart.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { kart.scrollIntoView(); }
        const ilk = kart.querySelector('input[type="text"], input:not([type="checkbox"]):not([type="number"])');
        if (ilk) { try { ilk.focus({ preventScroll: true }); ilk.select(); } catch (e) {} }
        setTimeout(function () { kart.classList.remove('vurgu'); }, 2600);
    }, 70);
}

/* Pencere açıkken sınıf ya da seviye silinir / arşivlenirse pencere kapanır (şifre ve onay sonradan geldiği için izlenir). */
function lvlBekle(lId, cId) {
    clearInterval(window._lvlBekci);
    window._lvlBekci = setInterval(function () {
        const m = document.getElementById('lvlModal');
        if (!m || m.style.display === 'none') { clearInterval(window._lvlBekci); return; }
        const lvl = data.levels && data.levels[lId];
        if (lvl && (!cId || (lvl.classes && lvl.classes[cId]))) return;
        clearInterval(window._lvlBekci);
        window._lvlDegisti = true;
        lvlKapat();
    }, 200);
}

/* Sınıfın adını değiştirir; eskisi gibi önce hesap şifresi sorulur (editClassName ile aynı kural). */
function lvlSinifAdKaydet() {
    const lId = curLId, cId = window._lvlSinif, kutu = document.getElementById('lvlSinifAd');
    const ad = kutu ? kutu.value.trim() : '';
    const sinif = () => { const l = data.levels && data.levels[lId]; return l && l.classes && l.classes[cId]; };
    if (!sinif()) return;
    if (!ad) { kutu.focus(); return; }
    if (ad === sinif().name) return;
    islemSifresiSor(function () {
        const c = sinif();
        if (!c) return;
        c.name = ad;
        save();
        const m = document.getElementById('lvlModal');
        if (m && m.style.display !== 'none') {
            window._lvlDegisti = true;               /* bina pencere kapanınca yeniden çizilir */
            const bas = document.getElementById('lvlSinifBas'), ust = document.getElementById('lvlBasAd');
            if (bas) bas.textContent = ad;
            if (ust) ust.textContent = ad + ' · ' + (data.levels[lId].name || '');
        } else if (document.getElementById('llOkulPopup')) { try { llOkulPopupAc(); } catch (e) { } }
    });
}
window.lvlSinifAdKaydet = lvlSinifAdKaydet;

/* Seviye ayarları penceresini kapatır. */
function lvlKapat() {
    const m = document.getElementById('lvlModal');
    if (m) m.style.display = 'none';
}

/* Anahtar açılıp kapandığında alt ayarları sönükleştir/canlandır. */
function behAktifDegisti(el) {
    const icerik = document.getElementById('behIcerik');
    const yazi = document.getElementById('behDurumYazi');
    if (icerik) icerik.classList.toggle('pasif', !el.checked);
    if (yazi) yazi.innerText = el.checked ? 'Açık' : 'Kapalı';
}

/* Bir basışta verilecek puanı seçer (en az 1, en fazla 3). */
function behAdimSec(n) {
    n = Math.min(3, Math.max(1, parseInt(n) || 1));
    const kutu = document.getElementById('behAdim');
    if (!kutu) return;
    Array.from(kutu.children).forEach((b, i) => b.classList.toggle('secili', (i + 1) === n));
    const ornek = document.getElementById('behOrnek');
    if (ornek) ornek.innerHTML = `Örnek: bir artı <strong>+${n}</strong>, bir eksi <strong>-${n}</strong> puan.`;
    behOrnekGuncelle();
}

/* "Ortalamaya yansısın" anahtarı. */
function behOrtDegisti(el) {
    const kutu = document.getElementById('behKatKutu');
    if (kutu) kutu.classList.toggle('pasif', !el.checked);
    behOrnekGuncelle();
}

/* Katsayı örneğini canlı gösterir. */
function behOrnekGuncelle() {
    const cikti = document.getElementById('behOrtOrnek');
    if (!cikti) return;
    const kat = behOrtKatOku();
    const adim = behAdimOku();
    cikti.innerHTML = `Örnek: net <strong>+${adim * 2}</strong> puan → ortalamaya <strong>+${(adim * 2 * kat).toFixed(2)}</strong> eklenir. (Sonuç 0–100 arasında tutulur.)`;
}

/* Katsayıyı okur (0–10 arası). */
function behOrtKatOku() {
    const el = document.getElementById('behOrtKat');
    let k = el ? parseFloat(el.value) : 1;
    if (!isFinite(k) || k < 0) k = 1;
    return Math.min(10, Math.round(k * 100) / 100);
}

/* Seçili adım değerini okur. */
function behAdimOku() {
    const kutu = document.getElementById('behAdim');
    if (!kutu) return 1;
    let n = 1;
    Array.from(kutu.children).forEach((b, i) => { if (b.classList.contains('secili')) n = i + 1; });
    return Math.min(3, Math.max(1, n));
}

/* Sebep başlığı satırı ekler (artı veya eksi listesine). */
function behSebepSatiri(tur, metin) {
    const kap = document.getElementById(tur === 'arti' ? 'behArtiListe' : 'behEksiListe');
    if (!kap) return;
    const sat = document.createElement('div');
    sat.className = 'beh-sat';
    sat.innerHTML = `
        <input type="text" class="beh-${tur}-n" value="${behKacis(metin)}" placeholder="Başlık...">
        <button type="button" onclick="this.parentElement.remove()" title="Kaldır">${llIcon('kapat')}</button>`;
    kap.appendChild(sat);
}
function behSebepEkle(tur) {
    behSebepSatiri(tur, '');
    const kap = document.getElementById(tur === 'arti' ? 'behArtiListe' : 'behEksiListe');
    if (kap && kap.lastElementChild) {
        kap.scrollTop = kap.scrollHeight;
        const inp = kap.lastElementChild.querySelector('input');
        if (inp) inp.focus();
    }
}

// Yardımcı Fonksiyon: Kura satırını veriyle ekler
function addKuraRowWithData(name) {
    const kuraList = document.getElementById('lvlKuraList');
    if (!kuraList) return;
    const row = document.createElement('div');
    row.style = "margin-bottom:8px; display:flex; gap:5px;";
    row.innerHTML = `
        <input type="text" class="kura-n" value="${name}" placeholder="Kura Adı" style="flex:1; padding:8px; border:1px solid #ddd; border-radius:8px;">
        <span title="Kura başlıkları buradan silinemez (kura geçmişi ve havuzlar korunur)" style="display:inline-flex; align-items:center; padding:0 10px; color:#B9A08D; font-size:1rem;">🔒</span>
    `;
    kuraList.appendChild(row);
}


function addKuraRow() {
    addKuraRowWithData(""); // Boş satır ekler
}

// 2. Yeni Satır Ekleme (Manuel + butonu için)
function addConfigRow(t) {
    addConfigRowWithData(t, '', 0);
    if (t === 'hw') llHwToplamGuncelle();
}

// 3. Veriyle Satır Oluşturma (Sistemin ihtiyaç duyduğu asıl parça)
function addConfigRowWithData(t, name, weight) {
    const container = document.getElementById(t === 'hw' ? 'lvlHwList' : 'lvlExList');
    if (!container) return;

    // Ödev (hw) ağırlıkları 0-100 arası; her değişiklikte toplam göstergesi güncellenir.
    const wEk = (t === 'hw') ? ' min="0" max="100" oninput="llHwToplamGuncelle()"' : '';
    const sil = (t === 'hw') ? 'this.parentElement.remove(); llHwToplamGuncelle();' : 'this.parentElement.remove()';
    const div = document.createElement('div');
    div.style = "margin-bottom:8px; display:flex; gap:5px; align-items:center;";
    div.innerHTML = `
        <input type="text" class="${t}-n" value="${name}" placeholder="Ad" style="flex:2; padding:5px; border:1px solid #ddd; border-radius:4px;">
        <input type="number" class="${t}-w" value="${weight}"${wEk} placeholder="%" style="flex:1; padding:5px; border:1px solid #ddd; border-radius:4px;">
        <button onclick="${sil}" style="background:var(--danger); color:white; border:none; border-radius:4px; padding:5px 8px; cursor:pointer;">${llIcon('kapat')}</button>
    `;
    container.appendChild(div);
}

/* ÖDEV AĞIRLIK GÖSTERGESİ — canlı toplam + tek ödev otomatik 100.
   · 1 ödev  → ağırlık otomatik 100, alan kilitli.
   · 2+ ödev → toplam tam 100 olmalı ve hiçbir ödev 0 kalmamalı; aksi hâlde
     gösterge kırmızıya döner (kaydetme sırasında da engellenir).                */
function llHwToplamGuncelle() {
    const kutu = document.getElementById('lvlHwToplam');
    if (!kutu) return;
    const wIn = Array.prototype.slice.call(document.querySelectorAll('#lvlHwList .hw-w'));
    const yesil = () => { kutu.style.background = '#EAFBF4'; kutu.style.color = '#0E7C66'; kutu.style.borderColor = '#A7E8CF'; };
    const kirmizi = () => { kutu.style.background = '#FDECEA'; kutu.style.color = '#B4231E'; kutu.style.borderColor = '#F5B7B1'; };
    if (wIn.length === 0) { kutu.style.display = 'none'; return; }
    kutu.style.display = 'block';
    if (wIn.length === 1) {
        wIn[0].value = 100; wIn[0].readOnly = true; wIn[0].style.background = '#EAFBF4';
        yesil(); kutu.innerHTML = '✓ Tek ödev — ağırlık otomatik <b>100</b>';
        return;
    }
    let toplam = 0, sifir = 0;
    wIn.forEach(el => { el.readOnly = false; el.style.background = '';
        let v = parseInt(el.value, 10); if (!isFinite(v)) v = 0;
        toplam += v; if (v <= 0) sifir++; });
    if (toplam === 100 && sifir === 0) { yesil(); kutu.innerHTML = '✓ Toplam ağırlık: <b>100</b> / 100'; }
    else {
        kirmizi();
        kutu.innerHTML = (toplam !== 100)
            ? '⚠️ Toplam ağırlık: <b>' + toplam + '</b> / 100 — tam <b>100</b> olmalı'
            : '⚠️ Ağırlığı 0 olan ödev var — yeni ödevi ekleyince ağırlıkları 100 olacak şekilde yeniden dağıtın';
    }
}
window.llHwToplamGuncelle = llHwToplamGuncelle;

// 4. Kaydetme Fonksiyonu
function saveLvlConfig() {
    if (!curLId || !data.levels[curLId]) return;

    // 1. Ödevleri topla
    let newHw = [];
    document.querySelectorAll('.hw-n').forEach((el, i) => {
        let wInputs = document.querySelectorAll('.hw-w');
        let w = wInputs[i] ? wInputs[i].value : 0;
        if (el.value.trim() !== "") {
            newHw.push({ n: el.value.trim(), w: parseInt(w) || 0 });
        }
    });

    // 1b. ÖDEV AĞIRLIK DENETİMİ — toplam tam 100 olmalı (ne fazla ne az).
    //     Tek ödev otomatik 100; 2+ ödevde toplam 100 değilse ya da ağırlığı 0
    //     kalan ödev varsa site tasarımlı uyarı gösterilir ve KAYIT ENGELLENİR
    //     (pencere açık kalır, öğretmen ağırlıkları düzeltir).
    if (newHw.length === 1) {
        newHw[0].w = 100;
    } else if (newHw.length >= 2) {
        let hwTop = 0, hwSifir = 0;
        newHw.forEach(x => { const v = parseInt(x.w, 10) || 0; hwTop += v; if (v <= 0) hwSifir++; });
        if (hwTop !== 100 || hwSifir > 0) {
            const mesaj = (hwTop !== 100)
                ? ('Ödev ağırlıklarının toplamı tam 100 olmalı — ne fazla ne az.\n\nŞu anki toplam: ' + hwTop + '. Lütfen ağırlıkları 100 olacak şekilde düzeltin.')
                : ('Her ödevin bir ağırlığı olmalı; ağırlığı 0 olan ödev var.\n\nYeni bir ödev eklediyseniz ağırlıkları 100 olacak şekilde yeniden dağıtın.');
            llBilgi(mesaj, '⚠️ Ödev ağırlığı geçersiz');
            return;
        }
    }

    // 2. Sınavları topla (Sadece .ex-n ve .ex-w sınıfından alır)
    let newEx = [];
    document.querySelectorAll('.ex-n').forEach((el, i) => {
        let wInputs = document.querySelectorAll('.ex-w');
        let w = wInputs[i] ? wInputs[i].value : 0;
        if (el.value.trim() !== "") {
            newEx.push({ n: el.value.trim(), w: parseInt(w) || 0 });
        }
    });

    // 3. Kura Başlıklarını topla (Sadece .kura-n sınıfından alır)
    let newKura = [];
    document.querySelectorAll('.kura-n').forEach((el) => {
        if (el.value.trim() !== "") {
            newKura.push({ n: el.value.trim() }); // Kura için ağırlık gerekmez
        }
    });

    // 4. Davranış puanı ayarlarını topla (bölüm her zaman penceredeydi)
    const behKutu = document.getElementById('behAktif');
    if (behKutu) {
        const beh = behAyar(curLId);
        beh.aktif = behKutu.checked;
        beh.adim = behAdimOku();
        const ortKutu = document.getElementById('behOrtEtki');
        beh.ortEtki = !!(ortKutu && ortKutu.checked);
        beh.ortEtkiSecildi = true;   // öğretmen tercihini kaydetti; varsayılan bir daha ezmez
        beh.ortKat = behOrtKatOku();

        let yeniArti = [], yeniEksi = [];
        document.querySelectorAll('.beh-arti-n').forEach(el => { if (el.value.trim() !== "") yeniArti.push(el.value.trim()); });
        document.querySelectorAll('.beh-eksi-n').forEach(el => { if (el.value.trim() !== "") yeniEksi.push(el.value.trim()); });
        // Liste tamamen boşaltıldıysa varsayılanlara dön (sebepsiz puan verilmesin)
        beh.arti = yeniArti.length ? yeniArti : BEH_VARSAYILAN_ARTI.slice();
        beh.eksi = yeniEksi.length ? yeniEksi : BEH_VARSAYILAN_EKSI.slice();
    }

    // Verileri birbirinden bağımsız dizilere mühürle
    data.levels[curLId].config.hw = newHw;
    data.levels[curLId].config.ex = newEx;
    data.levels[curLId].config.kura = newKura; // Yeni bağımsız kura dizisi

    // Seviyenin adı (25.12.2026): boş bırakılırsa eskisi kalır
    const adKutu = document.getElementById('lvlSeviyeAd');
    const yeniAd = adKutu ? adKutu.value.trim() : '';
    if (yeniAd && yeniAd !== data.levels[curLId].name) { data.levels[curLId].name = yeniAd; window._lvlDegisti = true; }

    save();

    // Arayüzü kapat ve güncelle
    document.getElementById('lvlModal').style.display = 'none';

    // Kura butonlarını sadece 'kura' dizisinden çizecek şekilde tetikle
    renderActivityButtons();

    if (curCId) {
        renderGrades('hw');
        renderGrades('ex');
        renderResults();
        /* Havuz durumu sütunu da yeni kura adlarını göstersin (24.09.2026) */
        if (typeof renderActivityStatus === 'function') renderActivityStatus();
    }
    
    alert("Tüm ayarlar (Ödev, Sınav, Kura ve Davranış Puanı) kaydedildi!");
    lvlSinifAdKaydet();      /* sınıfın adı da değiştirildiyse şifre sorup onu da kaydeder */
}

function renderConfRows(t, items) {
    const id = (t === 'hw' ? 'lvlHwList' : 'lvlExList');
    const container = document.getElementById(id);
    
    if (!container) return; // Eğer modal henüz DOM'da tam oluşmadıysa hata verme.
    
    container.innerHTML = '';
    const list = items || [];
    
    list.forEach(item => {
        container.innerHTML += `
            <div style="margin-bottom:8px; display:flex; gap:5px; align-items:center;">
                <input type="text" class="${t}-n" value="${item.n}" style="flex:2; padding:5px; border:1px solid #ddd; border-radius:4px;">
                <input type="number" class="${t}-w" value="${item.w}" style="flex:1; padding:5px; border:1px solid #ddd; border-radius:4px;">
                <button onclick="this.parentElement.remove()" style="background:var(--danger); color:white; border:none; border-radius:4px; padding:5px 8px; cursor:pointer;">${llIcon('kapat')}</button>
            </div>`;
    });
}


function addConfigRow(t) {
    const container = document.getElementById(t === 'hw' ? 'lvlHwList' : 'lvlExList');
    if (!container) return;
    
    const rowHtml = `
        <div style="margin-bottom:8px; display:flex; gap:5px; align-items:center;">
            <input type="text" class="${t}-n" placeholder="Yeni Ad..." style="flex:2; padding:5px; border:1px solid #ddd; border-radius:4px;">
            <input type="number" class="${t}-w" value="0" style="flex:1; padding:5px; border:1px solid #ddd; border-radius:4px;">
            <button onclick="this.parentElement.remove()" style="background:var(--danger); color:white; border:none; border-radius:4px; padding:5px 8px; cursor:pointer;">${llIcon('kapat')}</button>
        </div>`;
    
    container.insertAdjacentHTML('beforeend', rowHtml);
}

// ======================================================
    // === YENİ ÖZELLİKLER (GERİ SAYIM, KRONOMETRE, TAKIM) ===
    // ======================================================

    // --- GERİ SAYIM SİSTEMİ (Özel Değişken İsimleri ile) ---
    var cdTimer = null;
    var cdTotalSeconds = 0;

    function adjustCountdown(amount) {
        if (cdTimer) return; 
        let currentMins = Math.floor(cdTotalSeconds / 60);
        currentMins += amount;
        if (currentMins < 0) currentMins = 0; 
        cdTotalSeconds = currentMins * 60;
        
        const minDisplay = document.getElementById('manual-min-val');
        if (minDisplay) minDisplay.innerText = currentMins;
        renderCdTime();
    }

    function startCountdown() {
        if (cdTimer) return; 
        if (cdTotalSeconds <= 0) {
            alert("Lütfen önce süre belirleyin!");
            return;
        }
        cdTimer = setInterval(() => {
            cdTotalSeconds--;
            if (cdTotalSeconds <= 0) {
                cdTotalSeconds = 0;
                renderCdTime();
                stopCountdown();
                alert("Süre doldu!");
                return;
            }
            renderCdTime();
        }, 1000);
    }

    function stopCountdown() {
        clearInterval(cdTimer);
        cdTimer = null;
    }

    function resetCountdown() {
        stopCountdown();
        cdTotalSeconds = 0;
        const minDisplay = document.getElementById('manual-min-val');
        if (minDisplay) minDisplay.innerText = "0";
        renderCdTime();
    }

    function renderCdTime() {
        let m = Math.floor(cdTotalSeconds / 60);
        let s = cdTotalSeconds % 60;
        const el = document.getElementById('countdown-display');
        if (el) {
            el.innerText = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
    }

    // --- KRONOMETRE SİSTEMİ ---
    let sw_interval = null;
    let sw_start = 0;
    let sw_elapsed = 0;
    let lap_counter = 0;

    function startStopwatch() {
        if(!sw_interval) {
            sw_start = Date.now() - sw_elapsed;
            sw_interval = setInterval(() => {
                sw_elapsed = Date.now() - sw_start;
                document.getElementById('stopwatch-display').innerText = formatMs(sw_elapsed);
            }, 10);
        }
    }

    function stopStopwatch() {
        clearInterval(sw_interval);
        sw_interval = null;
    }

    function resetStopwatch() {
        stopStopwatch();
        sw_elapsed = 0;
        lap_counter = 0;
        document.getElementById('stopwatch-display').innerText = "00:00:00";
        const lapListEl = document.getElementById('lapList');
        if (lapListEl) lapListEl.innerHTML = "";
    }

    // Giriş/Çıkış butonunu yöneten yardımcı fonksiyon
function loginButonTikla() {
    const user = firebase.auth().currentUser;
    if (user) {
        // Eğer kullanıcı varsa çıkış onayı iste
        llOnay("Çıkış yapmak istediğinize emin misiniz?", () => {
            firebase.auth().signOut().then(() => {
                alert("Başarıyla çıkış yapıldı.");
                location.reload(); // Sayfayı yenileyerek temiz bir başlangıç yapın
            });
        }, { evet: 'Çıkış Yap' });
    } else {
        // Kullanıcı yoksa giriş modalını aç
        modalAc(); 
    }
}
   
    function recordLap() {
        const lapListEl = document.getElementById('lapList');
        if(sw_elapsed > 0 && lapListEl) {
            lap_counter++;
            let d = document.createElement('div');
            d.style.padding = "5px";
            d.style.borderBottom = "1px solid #eee";
            d.innerText = `Tur ${lap_counter}: ${formatMs(sw_elapsed)}`;
            lapListEl.prepend(d);
        }
    }

/* ==================== TAKIM OLUSTURUCU ====================
   Amac: ogrencileri ISIM, SIRA NO veya OKUL NO ile hizlica takimlara ayirmak.
   - Listede olmayan (mail ile giris yapmamis) oyuncular "misafir" olarak eklenir.
   - Katilmayan ogrenciler tek tikla disarida birakilir.
   - Misafirler ve katilim durumu cihazda (localStorage) sinif bazinda saklanir;
     bulut verisine (data / Firestore) hicbir sey yazilmaz.
========================================================== */
var LL_TAKIM = window.LL_TAKIM || {
    etiket: 'isim',      // 'isim' | 'sira' | 'okul'
    misafir: [],         // ['Ali', 'Veli']
    disarida: [],        // normalize edilmis adlar
    sinifAnahtar: '',
    son: null,           // {boyut:n} | {sayi:n} | {elle:'metin'}
    sonTakim: null,
    sonAd: null
};
window.LL_TAKIM = LL_TAKIM;

function llTakimAnahtar() {
    var l = (typeof curLId !== 'undefined' && curLId) ? curLId : '0';
    var c = (typeof curCId !== 'undefined' && curCId) ? curCId : '0';
    return 'kidef_takim_' + l + '_' + c;
}

function llTakimYukle() {
    var a = llTakimAnahtar();
    if (LL_TAKIM.sinifAnahtar === a) return;
    LL_TAKIM.sinifAnahtar = a;
    LL_TAKIM.misafir = [];
    LL_TAKIM.disarida = [];
    LL_TAKIM.sonTakim = null;
    try {
        var ham = localStorage.getItem(a);
        if (ham) {
            var o = JSON.parse(ham) || {};
            if (Array.isArray(o.misafir)) LL_TAKIM.misafir = o.misafir.slice(0, 80);
            if (Array.isArray(o.disarida)) LL_TAKIM.disarida = o.disarida.slice(0, 300);
            if (o.etiket === 'isim' || o.etiket === 'sira' || o.etiket === 'okul') LL_TAKIM.etiket = o.etiket;
        }
    } catch (e) { }
}

function llTakimKaydet() {
    try {
        localStorage.setItem(LL_TAKIM.sinifAnahtar || llTakimAnahtar(), JSON.stringify({
            misafir: LL_TAKIM.misafir, disarida: LL_TAKIM.disarida, etiket: LL_TAKIM.etiket
        }));
    } catch (e) { }
}

/* Turkce duyarli sadelestirme — "İSMAİL" ile "ismail" eslessin. */
function llTakimNorm(s) {
    return String(s == null ? '' : s)
        .replace(/[İIı]/g, 'i')
        .toLowerCase()
        .replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u')
        .replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u')
        .replace(/\s+/g, ' ').trim();
}

/* Sinifin ogrencileri + misafirler. */
function llTakimListe() {
    var liste = [];
    try {
        var st = (data && data.levels && data.levels[curLId] && data.levels[curLId].classes[curCId])
            ? (data.levels[curLId].classes[curCId].students || []) : [];
        st.forEach(function (s, i) {
            var no = (s.numara == null || s.numara === '') ? null : String(s.numara).trim();
            liste.push({ ad: (s.name || ('Öğrenci ' + (i + 1))), sira: i + 1, okul: no || null, misafir: false });
        });
    } catch (e) { }
    LL_TAKIM.misafir.forEach(function (ad) {
        liste.push({ ad: ad, sira: null, okul: null, misafir: true });
    });
    return liste;
}

function llTakimDisMi(ad) { return LL_TAKIM.disarida.indexOf(llTakimNorm(ad)) >= 0; }

function llTakimAktif() {
    return llTakimListe().filter(function (k) { return !llTakimDisMi(k.ad); });
}

/* Kartlarda numara rozetinde ne yazacak? */
function llTakimNoMetin(k) {
    if (LL_TAKIM.etiket === 'sira' && k.sira) return String(k.sira);
    if (LL_TAKIM.etiket === 'okul' && k.okul) return String(k.okul);
    return '';
}

/* --- Akordiyon: ayni anda tek bolum acik. Secim cihazda saklanir,
       sinif degistirince sifirlanmaz (sinif bazli degil, kullanici tercihi). --- */
function llTakimAcikOku() {
    try { var v = localStorage.getItem('kidef_takim_acik'); if (v !== null) return v; } catch (e) { }
    return '2';   // varsayilan: Katilimcilar acik gelsin
}
function llTakimKatlaUygula() {
    var yeni = String(LL_TAKIM.acik == null ? '' : LL_TAKIM.acik);
    document.querySelectorAll('#llAracTakim .tk-blok').forEach(function (b) {
        var ac = (b.getAttribute('data-tkblok') === yeni);
        b.classList.toggle('acik', ac);
        var tus = b.querySelector('.tk-baslik');
        if (tus) tus.setAttribute('aria-expanded', ac ? 'true' : 'false');
    });
}
function llTakimKatla(no) {
    var hedef = String(no);
    LL_TAKIM.acik = (String(LL_TAKIM.acik) === hedef) ? '' : hedef;   // ayni basliga tekrar basinca kapanir
    llTakimKatlaUygula();
    try { localStorage.setItem('kidef_takim_acik', LL_TAKIM.acik); } catch (e) { }
}
/* Bir bolumu ZORLA acar (icerideki bir uyari o bolumu isaret ediyorsa). */
function llTakimAc(no) {
    if (String(LL_TAKIM.acik) === String(no)) return;
    LL_TAKIM.acik = String(no);
    llTakimKatlaUygula();
    try { localStorage.setItem('kidef_takim_acik', LL_TAKIM.acik); } catch (e) { }
}

function llTakimUyar(mesaj, iyi) {
    var el = document.getElementById('llTakimUyari');
    if (!el) { if (mesaj) console.warn(mesaj); return; }
    if (!mesaj) { el.style.display = 'none'; el.textContent = ''; return; }
    el.className = 'tk-uyari' + (iyi ? ' iyi' : '');
    el.textContent = mesaj;
    el.style.display = 'block';
}

/* --- Katilimci seridi --- */
function llTakimCiz() {
    var kap = document.getElementById('llTakimKatilim');
    if (!kap) return;
    llTakimYukle();

    if (LL_TAKIM.acik === undefined) LL_TAKIM.acik = llTakimAcikOku();
    llTakimKatlaUygula();

    document.querySelectorAll('#llAracTakim .tk-mod').forEach(function (b) {
        b.classList.toggle('aktif', b.getAttribute('data-tkmod') === LL_TAKIM.etiket);
    });
    var ozet1 = document.getElementById('llTakimOzet1');
    if (ozet1) ozet1.textContent = { isim: 'İsim', sira: 'Sıra No', okul: 'Okul No' }[LL_TAKIM.etiket] || 'İsim';

    var liste = llTakimListe();
    var h = '';
    liste.forEach(function (k) {
        var dis = llTakimDisMi(k.ad);
        var no = llTakimNoMetin(k);
        h += '<span class="tk-cip' + (dis ? ' yok' : '') + (k.misafir ? ' misafir' : '') + '"' +
            ' data-tkad="' + behKacis(k.ad) + '" role="button" tabindex="0"' +
            ' title="' + (dis ? 'Katılmıyor — eklemek için tıkla' : 'Katılıyor — çıkarmak için tıkla') + '">' +
            (no ? '<b class="tk-no">' + behKacis(no) + '</b>' : '') +
            '<span class="tk-ad">' + behKacis(k.ad) + '</span>' +
            (k.misafir ? '<i class="tk-sil" data-tksil="' + behKacis(k.ad) + '" title="Misafiri kaldır">×</i>' : '') +
            '</span>';
    });
    kap.innerHTML = h || '<div class="tk-bos">Bu sınıfta öğrenci yok. Aşağıdan misafir oyuncu ekleyerek de takım kurabilirsin.</div>';

    if (!kap._tkBagli) {
        kap._tkBagli = true;
        kap.addEventListener('click', function (e) {
            var sil = e.target.closest ? e.target.closest('[data-tksil]') : null;
            if (sil) { e.stopPropagation(); llTakimMisafirSil(sil.getAttribute('data-tksil')); return; }
            var cip = e.target.closest ? e.target.closest('[data-tkad]') : null;
            if (cip) llTakimKatilimDegis(cip.getAttribute('data-tkad'));
        });
        kap.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            var cip = e.target.closest ? e.target.closest('[data-tkad]') : null;
            if (cip) { e.preventDefault(); llTakimKatilimDegis(cip.getAttribute('data-tkad')); }
        });
    }

    var sayac = document.getElementById('llTakimSayac');
    if (sayac) {
        var akt = llTakimAktif();
        var mis = akt.filter(function (k) { return k.misafir; }).length;
        var ogr = akt.length - mis;
        sayac.textContent = akt.length + ' katılımcı' + (mis ? ' · ' + ogr + ' öğrenci + ' + mis + ' misafir' : '');
    }
}

function llTakimKatilimDegis(ad) {
    var n = llTakimNorm(ad);
    var i = LL_TAKIM.disarida.indexOf(n);
    if (i >= 0) LL_TAKIM.disarida.splice(i, 1); else LL_TAKIM.disarida.push(n);
    llTakimKaydet(); llTakimCiz(); llTakimUyar('');
}
function llTakimHepsi(katil) {
    if (katil) LL_TAKIM.disarida = [];
    else LL_TAKIM.disarida = llTakimListe().map(function (k) { return llTakimNorm(k.ad); });
    llTakimKaydet(); llTakimCiz(); llTakimUyar('');
}
function llTakimEtiketSec(t) {
    LL_TAKIM.etiket = (t === 'sira' || t === 'okul') ? t : 'isim';
    llTakimKaydet(); llTakimCiz();
    if (LL_TAKIM.sonTakim) llTakimYaz(LL_TAKIM.sonTakim, LL_TAKIM.sonAd);
    if (LL_TAKIM.etiket === 'okul') {
        var eksik = llTakimListe().filter(function (k) { return !k.misafir && !k.okul; }).length;
        if (eksik) { llTakimUyar(eksik + ' öğrencinin okul numarası boş. Öğrenciler sekmesindeki "Okul No" sütunundan girebilirsin.'); return; }
    }
    llTakimUyar('');
}

/* --- Misafir oyuncular --- */
function llTakimMisafirEkle() {
    var g = document.getElementById('llTakimMisafirAd');
    if (!g) return;
    var ham = String(g.value || '').trim();
    if (!ham) { llTakimUyar('Önce misafir oyuncunun adını yaz.'); g.focus(); return; }
    var eklendi = llTakimMisafirKat(ham.split(/[,;\n]/));
    g.value = '';
    llTakimCiz();
    llTakimUyar(eklendi.length ? (eklendi.length + ' misafir oyuncu eklendi: ' + eklendi.join(', ')) : 'Bu isim(ler) zaten listede.', !!eklendi.length);
    g.focus();
}
/* Dizi halinde misafir ekler, gercekten eklenenleri dondurur. */
function llTakimMisafirKat(adlar) {
    var eklendi = [];
    var varOlan = llTakimListe().map(function (k) { return llTakimNorm(k.ad); });
    (adlar || []).forEach(function (a) {
        a = String(a || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (!a) return;
        var n = llTakimNorm(a);
        if (!n || varOlan.indexOf(n) >= 0) return;
        varOlan.push(n);
        LL_TAKIM.misafir.push(a);
        eklendi.push(a);
        var d = LL_TAKIM.disarida.indexOf(n);
        if (d >= 0) LL_TAKIM.disarida.splice(d, 1);
    });
    if (eklendi.length) llTakimKaydet();
    return eklendi;
}
function llTakimMisafirSil(ad) {
    var n = llTakimNorm(ad);
    LL_TAKIM.misafir = LL_TAKIM.misafir.filter(function (a) { return llTakimNorm(a) !== n; });
    var d = LL_TAKIM.disarida.indexOf(n);
    if (d >= 0) LL_TAKIM.disarida.splice(d, 1);
    llTakimKaydet(); llTakimCiz(); llTakimUyar('');
}

/* --- Eslestirme: jeton -> katilimci --- */
function llTakimEslestir(jeton, liste) {
    var s = String(jeton || '').trim();
    if (!s) return null;

    if (/^\d+$/.test(s)) {
        var n = parseInt(s, 10);
        var oncelik = (LL_TAKIM.etiket === 'okul') ? ['okul', 'sira'] : ['sira', 'okul'];
        for (var a = 0; a < oncelik.length; a++) {
            for (var i = 0; i < liste.length; i++) {
                var k = liste[i];
                if (oncelik[a] === 'okul' && k.okul != null && parseInt(k.okul, 10) === n) return k;
                if (oncelik[a] === 'sira' && k.sira != null && k.sira === n) return k;
            }
        }
        return null;
    }

    var nn = llTakimNorm(s);
    if (!nn) return null;
    var tam = null, bas = null, ic = null;
    liste.forEach(function (k) {
        var kn = llTakimNorm(k.ad);
        if (kn === nn) { if (!tam) tam = k; return; }
        if (kn.indexOf(nn) === 0) { if (!bas) bas = k; return; }
        if (kn.indexOf(nn) >= 0) { if (!ic) ic = k; return; }
        var pr = kn.split(' '), qr = nn.split(' ');
        var uyar = qr.length > 0 && qr.every(function (q, qi) { return pr[qi] && pr[qi].indexOf(q) === 0; });
        if (uyar && !bas) bas = k;
    });
    return tam || bas || ic || null;
}

/* --- Rastgele dagitim (round-robin: takimlar en fazla 1 kisi farkeder) --- */
function llTakimRastgele(secim) {
    llTakimYukle();
    var akt = llTakimAktif();
    if (!akt.length) {
        llTakimUyar('Katılımcı yok. Sınıfa öğrenci ekle ya da aşağıdan misafir oyuncu tanımla.');
        llTakimYaz([], null); return;
    }
    var havuz = akt.slice();
    for (var i = havuz.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = havuz[i]; havuz[i] = havuz[j]; havuz[j] = t;
    }
    var adet = secim.sayi
        ? Math.max(1, Math.min(secim.sayi, havuz.length))
        : Math.max(1, Math.ceil(havuz.length / Math.max(1, secim.boyut)));
    var takimlar = [];
    for (var k = 0; k < adet; k++) takimlar.push([]);
    havuz.forEach(function (u, idx) { takimlar[idx % adet].push(u); });
    LL_TAKIM.son = secim;
    llTakimUyar('');
    llTakimYaz(takimlar, null, true);
}

/* Eski imza korundu: takim BUYUKLUGUNE gore rastgele dagitim. */
function createTeams(size) { llTakimRastgele({ boyut: parseInt(size, 10) || 2 }); }
/* Takim SAYISINA gore rastgele dagitim. */
function llTakimSayiIle(n) { llTakimRastgele({ sayi: parseInt(n, 10) || 2 }); }

function llTakimKaristir() {
    if (LL_TAKIM.son && LL_TAKIM.son.elle) { llTakimElle(); return; }
    if (LL_TAKIM.son) { llTakimRastgele(LL_TAKIM.son); return; }
    llTakimRastgele({ boyut: 2 });
}

/* --- Elle / hizli takim: her satir bir takim; "|" ayni satirda boler --- */
function llTakimElleCozumle(metin) {
    var liste = llTakimListe();
    var takimlar = [], adlar = [], yeniMisafir = [], bulunmayanNo = [];

    var parcalar = [];
    String(metin || '').split(/\r?\n/).forEach(function (satir) {
        satir.split('|').forEach(function (p) { if (p.trim()) parcalar.push(p.trim()); });
    });

    parcalar.forEach(function (p) {
        var takimAdi = '';
        var iki = p.match(/^([^:]{1,28}):([\s\S]*)$/);
        if (iki && !/^[\s\d.,;-]+$/.test(iki[1])) { takimAdi = iki[1].trim(); p = iki[2]; }

        var jeton = (/[,;]/.test(p)) ? p.split(/[,;]/) : p.trim().split(/\s+/);

        var uyeler = [];
        jeton.forEach(function (j) {
            j = String(j || '').trim();
            if (!j) return;
            var ara = j.match(/^(\d+)\s*[-–]\s*(\d+)$/);   // 1-6 araligi
            var jetonlar = [j];
            if (ara) {
                jetonlar = [];
                var b = parseInt(ara[1], 10), s = parseInt(ara[2], 10), yon = (b <= s) ? 1 : -1;
                for (var v = b; (yon > 0 ? v <= s : v >= s) && jetonlar.length < 200; v += yon) jetonlar.push(String(v));
            }
            jetonlar.forEach(function (jj) {
                var bul = llTakimEslestir(jj, liste);
                if (!bul) {
                    if (/^\d+$/.test(jj)) { if (bulunmayanNo.indexOf(jj) < 0) bulunmayanNo.push(jj); return; }
                    bul = { ad: jj.slice(0, 40), sira: null, okul: null, misafir: true };
                    liste.push(bul);
                    if (yeniMisafir.indexOf(bul.ad) < 0) yeniMisafir.push(bul.ad);
                }
                if (uyeler.indexOf(bul) < 0) uyeler.push(bul);
            });
        });
        if (uyeler.length) { takimlar.push(uyeler); adlar.push(takimAdi); }
    });

    return { takimlar: takimlar, adlar: adlar, yeniMisafir: yeniMisafir, bulunmayanNo: bulunmayanNo };
}

function llTakimElle() {
    llTakimYukle();
    var kutu = document.getElementById('llTakimHizli');
    var metin = kutu ? String(kutu.value || '') : '';
    if (!metin.trim()) {
        llTakimUyar('Kutuya takımları yaz. Örnek: "1 3 5 | 2 4 6" ya da her satıra bir takım.');
        if (kutu) kutu.focus();
        return;
    }
    var c = llTakimElleCozumle(metin);
    if (!c.takimlar.length) { llTakimUyar('Hiçbir takım okunamadı. Numaraları boşluk/virgülle ayır.'); return; }

    if (c.yeniMisafir.length) llTakimMisafirKat(c.yeniMisafir);

    /* Kurulan takimlarda yer alan herkes otomatik olarak katilimci sayilir. */
    c.takimlar.forEach(function (t) {
        t.forEach(function (u) {
            var d = LL_TAKIM.disarida.indexOf(llTakimNorm(u.ad));
            if (d >= 0) LL_TAKIM.disarida.splice(d, 1);
        });
    });
    llTakimKaydet();

    LL_TAKIM.son = { elle: metin };
    llTakimCiz();
    llTakimYaz(c.takimlar, c.adlar, true);

    var notlar = [];
    if (c.yeniMisafir.length) notlar.push('Listede olmayan ' + c.yeniMisafir.length + ' oyuncu misafir olarak eklendi: ' + c.yeniMisafir.join(', '));
    if (c.bulunmayanNo.length) notlar.push('Karşılığı bulunmayan numara: ' + c.bulunmayanNo.join(', '));
    llTakimUyar(notlar.join(' · '), !c.bulunmayanNo.length);
}

/* --- Sonuc kartlari --- */
function llTakimYaz(takimlar, adlar, kaydir) {
    var kap = document.getElementById('teamContainer');
    if (!kap) return;
    var arac = document.getElementById('llTakimArac');
    if (!takimlar || !takimlar.length) {
        kap.innerHTML = '';
        if (arac) arac.style.display = 'none';
        LL_TAKIM.sonTakim = null; LL_TAKIM.sonAd = null;
        return;
    }
    var h = '';
    takimlar.forEach(function (t, i) {
        var baslik = (adlar && adlar[i]) ? adlar[i] : ('Takım ' + (i + 1));
        h += '<div class="team-card"><div class="team-title">' + behKacis(baslik) +
            ' <em class="tm-adet">' + t.length + '</em></div>';
        t.forEach(function (u) {
            var no = llTakimNoMetin(u);
            h += '<div class="team-member">' +
                (no ? '<b class="tm-no">' + behKacis(no) + '</b>' : '') +
                '<span>' + behKacis(u.ad) + '</span>' +
                (u.misafir ? '<i class="tm-misafir" title="Listede olmayan oyuncu">misafir</i>' : '') +
                '</div>';
        });
        h += '</div>';
    });
    kap.innerHTML = h;
    LL_TAKIM.sonTakim = takimlar;
    LL_TAKIM.sonAd = adlar || null;
    if (arac) arac.style.display = '';

    /* Akordiyon acikken kartlar ekranin altinda kalabiliyor: gerekiyorsa getir. */
    if (kaydir) {
        try {
            var r = kap.getBoundingClientRect();
            if (r.top > window.innerHeight - 90) kap.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (e) { }
    }
}

function llTakimMetin() {
    if (!LL_TAKIM.sonTakim) return '';
    return LL_TAKIM.sonTakim.map(function (t, i) {
        var baslik = (LL_TAKIM.sonAd && LL_TAKIM.sonAd[i]) ? LL_TAKIM.sonAd[i] : ('Takım ' + (i + 1));
        return baslik + '\n' + t.map(function (u) {
            var no = llTakimNoMetin(u);
            return '  - ' + (no ? no + '. ' : '') + u.ad + (u.misafir ? ' (misafir)' : '');
        }).join('\n');
    }).join('\n\n');
}

function llTakimKopyala() {
    var metin = llTakimMetin();
    if (!metin) { llTakimUyar('Önce takımları kur.'); return; }
    var bitir = function (ok) { llTakimUyar(ok ? 'Takımlar panoya kopyalandı.' : 'Kopyalanamadı — metni elle seçebilirsin.', ok); };
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(metin).then(function () { bitir(true); }, function () { bitir(false); });
            return;
        }
    } catch (e) { }
    try {
        var ta = document.createElement('textarea');
        ta.value = metin; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        bitir(ok);
    } catch (e2) { bitir(false); }
}

function clearTeams() {
    LL_TAKIM.son = null;
    llTakimYaz([], null);
    llTakimUyar('');
}

window.llTakimCiz = llTakimCiz;
window.llTakimKatla = llTakimKatla;
window.llTakimAc = llTakimAc;
window.llTakimEtiketSec = llTakimEtiketSec;
window.llTakimKatilimDegis = llTakimKatilimDegis;
window.llTakimHepsi = llTakimHepsi;
window.llTakimMisafirEkle = llTakimMisafirEkle;
window.llTakimMisafirSil = llTakimMisafirSil;
window.llTakimSayiIle = llTakimSayiIle;
window.llTakimKaristir = llTakimKaristir;
window.llTakimElle = llTakimElle;
window.llTakimKopyala = llTakimKopyala;
window.createTeams = createTeams;
window.clearTeams = clearTeams;

    // --- YARDIMCI FONKSİYONLAR ---
    function formatMs(ms) {
        let date = new Date(ms);
        let m = String(date.getUTCMinutes()).padStart(2, '0');
        let s = String(date.getUTCSeconds()).padStart(2, '0');
        let cs = String(Math.floor(date.getUTCMilliseconds() / 10)).padStart(2, '0');
        return `${m}:${s}:${cs}`;
    }

    // İlk Çalıştırma
    if(typeof renderSidebar === 'function') renderSidebar();

    // ==========================================
    // SAYFA YÜKLENDİĞİNDE ÇALIŞACAKLAR
    // ==========================================
    document.addEventListener('DOMContentLoaded', function() {
       
    });
function llToggleSidebar() {
    var r = llRootEl();
    /* Ok/eski tuslarla ACILIYORSA kurum filtresi sifirlanir: tam liste gorunur. */
    if (r.classList.contains('sidebar-closed') && window.llKurumFiltre != null) {
        window.llKurumFiltre = null;
        try { if (typeof renderSidebar === 'function') renderSidebar(); } catch (e) { }
    }
    r.classList.toggle('sidebar-closed');
    window.dispatchEvent(new Event('resize'));
}

/* Perdeyi belirli bir kurum suzgeciyle ac (null = tum liste).
   '' (bos) = Genel (kurumsuz seviyeler). */
window.llKurumFiltre = null;
function llPerdeAc(kurumFiltre) {
    window.llKurumFiltre = (kurumFiltre === undefined) ? null : kurumFiltre;
    try { if (typeof renderSidebar === 'function') renderSidebar(); } catch (e) { }
    llRootEl().classList.remove('sidebar-closed');
    window.dispatchEvent(new Event('resize'));
}
window.llPerdeAc = llPerdeAc;

/* Sekme cubugundaki SINIF ROZETINE tiklaninca: acik sinifin KURUMUYLA
   suzulmus liste iner — yalniz o kurumun seviye ve siniflari. */
function llRozetPerdeAc() {
    var f = null;
    try {
        if (typeof curLId !== 'undefined' && curLId && data && data.levels && data.levels[curLId]) {
            var k = data.levels[curLId].kurumId;
            f = (k && data.kurumlar && data.kurumlar[k]) ? k : '';
        }
    } catch (e) { }
    llPerdeAc(f);
}
window.llRozetPerdeAc = llRozetPerdeAc;

/* ======================================================================
   OKUL POPUP — sinif rozetine tiklaninca acilan kurum/sinif haritasi.
   Her kurum bir OKUL BINASI olarak cizilir: catida bayrak, tabelada
   kurum adi, her seviye bir KAT, siniflar katin KAPILARI. Cok seviyesi/
   sinifi olan kurumun binasi BUYUR. "Genel" seviyeler gri binada.
   ====================================================================== */
/* ======================================================================
   OKUL SİMGESİNİN BEYAZ VURGU ÇİZGİSİ  (05.10.2026)
   Öğretmen: "kurum ve sınıflarla ilgili her şey okul svg vurgulanacak."
   Vurgu TEK YERDEN hesaplanır; şu üç durumdan biri varsa yanar:
       · okul penceresi açık          (#llOkulPopup)
       · sınıf seçici liste açık      (#llSinifSec)
       · ekran sınıf listeleri        (appState.currentView)
   Böylece öğretmen sınıflarında gezerken de vurgu okulda kalır —
   eskiden o ekranda çizgi PROFİLİN altında yanıyordu (router.js,
   'profile-open'); orası artık yalnız profil ve öğretmen paneli.
   ====================================================================== */
function okulVurguVar() {
    try {
        if (document.getElementById('llOkulPopup')) return true;
        if (document.getElementById('llSinifSec')) return true;
        if (typeof appState !== 'undefined' && appState.currentView === 'listelerim-section') return true;
    } catch (e) { }
    return false;
}
function okulVurguTazele() {
    try {
        var b = document.getElementById('header-okul-btn');
        if (b) b.classList.toggle('acik', okulVurguVar());
    } catch (e) { }
}
window.okulVurguVar = okulVurguVar;
window.okulVurguTazele = okulVurguTazele;

/* Eski çağrı noktaları için: artık doğrudan sınıf koymaz, tazeler.
   Kapatma işlevleri önce tuşu güncelleyip SONRA pencereyi kaldırdığı
   için aynı tıkta bakmak "hâlâ açık" derdi; bir sonraki tıkta da
   tazeliyoruz. */
function okulTusDurum(acik) {
    okulVurguTazele();
    setTimeout(okulVurguTazele, 0);
}

/* KATLAR KENDİLİĞİNDEN SIRALI (02.12.2026) — yönetici: "sıralama otomotik olarak küçükten yukarıya olsun, 5 ler
   en alt katta, 10. sınıflar en üst katta olacak şekilde". Okul binasında katlar seviyenin sayısına göre dizilir:
   rakamı olmayan seviyeler (Hazırlık, Yaz Okulu…) en başta — en altta (yönetici seçti) —, sonra 5, 6 … 10. Sayı
   seviyenin adından, adında yoksa sınıflarından birinin adından; eşitlerde eski sıra (data.levelOrder) korunur.
   Gövde alttan üste dolar (listelerim.css › OKUL KATLARI): dizinin başı giriş katında. data.levelOrder DEĞİŞMEZ
   (Listelerim'in yan listesi ve sınıf seçici kendi sırasıyla). Sıra kendiliğinden olduğu için binada sürükleme yok. */
function llKatSirala(idler) {
    var no = function (lId) {
        var l = (typeof data !== 'undefined' && data && data.levels && data.levels[lId]) || {}, n = llSeviyeNo(l.name);
        if (!n) Object.keys(l.classes || {}).some(function (c) { n = llSeviyeNo((l.classes[c] || {}).name); return !!n; });
        return n || 0;
    };
    return (idler || []).map(function (lId, i) { return { id: lId, n: no(lId), i: i }; })
        .sort(function (a, b) { return (a.n - b.n) || (a.i - b.i); })
        .map(function (x) { return x.id; });
}
window.llKatSirala = llKatSirala;

function llOkulPopupAc() {
    llOkulPopupKapat();
    okulTusDurum(true);
    /* BASLIKTAKI OKUL TUSU = LISTEYE DON. Ogretmen anasayfaya gidip bir
       kart actiktan sonra bu tusa basinca yalnizca pencere aciliyor, arkada
       sinif listesi kapali kaliyordu. Artik once Listelerim gorunumune
       donulur ve en son acik olan sinif geri acilir; pencere onun ustune
       gelir, kapatilinca liste acik durur. */
    /* OKUL SEKMESİNDE ARKA PLAN AÇILMAZ (06.10.2026) — öğretmen: "okul
       svg sine basınca sadece okul svg si açılsın, arka kısımda sınıf
       listeleri açılmasın". Okul tuşu artık kendi sekmesini açıyor
       (index.html?okul=1); o sekmede Listelerim'e geçmek ve son sınıfı
       geri açmak istenmiyor — pencere tek başına duruyor. Normal
       sekmede davranış aynı: pencere listenin üstüne gelir. */
    try {
        /* içeride (anasayfada) açıkken de görünüm değişmemeli */
        var _yalnizOkul = !!(window.KidefSinifBag &&
            (window.KidefSinifBag.yalnizOkul || window.KidefSinifBag.icerde)) || !!(window.KidefSekme && KidefSekme.sinifAc);      /* ana sayfada sınıf listesi ayrı sekmededir */
        if (!_yalnizOkul) {
            if (typeof appState !== 'undefined' && appState.currentView !== 'listelerim-section' &&
                typeof changeView === 'function') {
                changeView('listelerim-section');
                try { initListelerim(); } catch (e) { }
            }
            setTimeout(function () { try { llSonSinifAcBekle(); } catch (e) { } }, 120);
        }
    } catch (e) { }
    /* VERI HENUZ YUKLENMEMIS OLABILIR. Basliktaki okul tusuna, siteye yeni
       girilip Listelerim'e hic ugranmadan basilirsa "data" bos oluyordu ve
       pencere sessizce hic acilmiyordu. Artik:
         1) once yerel kopya denenir,
         2) yoksa bos bir yapiyla pencere YINE DE acilir (kullanici en
            azindan "+ Kurum Ekle" gorur),
         3) girisli kullanici icin bulut yuklemesi tetiklenir; veri gelince
            pencere hala aciksa kendini tazeler.
       Boylece tus her durumda bir sey yapar. */
    if (typeof data === 'undefined' || !data) {
        try { if (typeof loadDataFromLocal === 'function') loadDataFromLocal(); } catch (e) { }
    }
    if (typeof data === 'undefined' || !data) data = { levels: {}, levelOrder: [], kurumlar: {} };
    if (!data.levels) data.levels = {};
    var _bosMu = !Object.keys(data.levels).length && !Object.keys(data.kurumlar || {}).length;
    if (_bosMu && !window._llOkulTazeleniyor) {
        try {
            var _u = (window.firebase && firebase.auth && firebase.auth().currentUser) || null;
            if (_u && typeof initListelerim === 'function') {
                window._llOkulTazeleniyor = true;
                initListelerim();
                /* SABIT 1200 ms YETMIYORDU: bulut okumasi bazen daha uzun
                   suruyor, o zaman pencere bos kaliyor ve ogretmen "once
                   profile girmem gerekiyor" saniyordu. Artik veri gelene
                   kadar kisa araliklarla BEKLENIR (en cok ~8 sn). */
                var _dene = 0;
                var _bekle = setInterval(function () {
                    _dene++;
                    var geldi = data && (Object.keys(data.levels || {}).length || Object.keys(data.kurumlar || {}).length);
                    var acik = !!document.getElementById('llOkulPopup');
                    if (!acik || geldi || _dene > 26) {
                        clearInterval(_bekle);
                        window._llOkulTazeleniyor = false;
                        if (acik && geldi) llOkulPopupAc();
                    }
                }, 300);
            }
        } catch (e) { }
    }
    var kurumlar = data.kurumlar || {};
    var levelIds = data.levelOrder || Object.keys(data.levels);
    var gruplar = {};
    levelIds.forEach(function (lId) {
        var lvl = data.levels[lId]; if (!lvl) return;
        var g = (lvl.kurumId && kurumlar[lvl.kurumId]) ? lvl.kurumId : '';
        (gruplar[g] = gruplar[g] || []).push(lId);
    });
    var katYap = function (lId) {
        var lvl = data.levels[lId];
        var kapilar = '';
        var cIds = lvl.classes ? Object.keys(lvl.classes) : [];
        cIds.forEach(function (cId) {
            var aktif = (typeof curLId !== 'undefined' && lId === curLId && typeof curCId !== 'undefined' && cId === curCId);
            /* SINIFA GİRME EFEKTİ (05.10.2026): kapı artık bir YUVA içinde —
               yuva, kapı açılırken arkasında yanan ışığı taşıyor. */
            /* DİŞLİ VE TABELA (25.12.2026) — Geylani: "8a yazan yerde küçük bi artı olsun tıklanınca yeni şube
               eklenebilsin ... tüm sınıf seviye ayarlarını kapının üstündeki ayar svg sine taşıyalım". Kapı her zaman
               sınıfı açar; kapıdaki dişli ve tabeladaki ad ayar penceresini açar (önce sınıf, altında seviye
               ayarları: openLvlConfig); tabelanın köşesindeki + yeni şube ekler. Eski ⋯ menüleri kalktı. */
            /* DETAYLI KAPI (26.10.2026) — öğretmen: "sınıf kapılarını çok daha detaylı
               ve profesyonel yapalım": kasa (.okul-cerceve) + kanat; kanatta cam, ad
               plakası, kol, tekme sacı — çizim hesap/listelerim.css'te. Kanat tıklanınca
               llOkulKapiAc 'acildi'yi ebeveyne (artık kasaya) verir. */
            /* KAPI GİYDİRMELERİ (26.10.2026): data-kapi ile her sınıf kendi giydirmesini
               alır (hesap/kapigiydirme.js); seçili sınıfın kasası da 'aktif'. */
            /* KAPI TABELASI (02.12.2026) — yönetici: "sınıf isimleri yukardaki kısma değiyor". Sınıfın adı artık
               kasanın üstündeki duvarda bir tabelada: kanadın tepesine ve giydirmenin başlığına değmez, kapı açılırken
               dönmez. Kanattaki eski plaka (.okul-kapi-ad) gizli durur — başka biçim ve betikler onu bulsun diye
               silinmedi; tabela ekran okuyucudan saklı, kapının adı aria-label'da. */
            var _ad = behKacis(lvl.classes[cId].name);
            kapilar += '<span class="okul-kapi-yuva tabelali"><span class="okul-kapi-tabela' + (aktif ? ' aktif' : '') + '">' +
                '<span class="okul-tabela-ad" role="button" tabindex="0" title="' + _ad + ' ayarları" aria-label="' + _ad + ' ayarları"' +
                ' onclick="llOkulSinifAyar(this,\'' + lId + '\',\'' + cId + '\')"' +
                ' onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click();}">' + _ad + '</span>' +
                '<button type="button" class="okul-tabela-arti" title="Bu seviyeye yeni şube ekle" aria-label="Bu seviyeye yeni şube ekle"' +
                ' onclick="event.stopPropagation(); llOkulSubeEkle(\'' + lId + '\')">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor"' +
                ' stroke-width="4" stroke-linecap="round"/></svg></button></span>' +
                '<span class="okul-cerceve' + (aktif ? ' aktif' : '') + '">' +
                '<button type="button" class="okul-kapi' + (aktif ? ' aktif' : '') + '"' +
                ' data-kapi="' + lId + '/' + cId + '"' +
                ' title="' + behKacis(lvl.classes[cId].name) + ' sınıfını aç" aria-label="' + behKacis(lvl.classes[cId].name) + ' sınıfını aç"' +
                ' onclick="llOkulKapiAc(this,\'' + lId + '\',\'' + cId + '\')">' +
                '<i class="okul-kapi-cam" aria-hidden="true"></i>' +
                '<span class="okul-kapi-ad">' + behKacis(lvl.classes[cId].name) + '</span>' +
                '<i class="okul-kapi-sac" aria-hidden="true"></i></button></span>' +
                '<button type="button" class="okul-nokta" title="' + _ad + ' ayarları (altında seviye ayarları)"' +
                ' aria-label="' + _ad + ' ayarları"' +
                ' onclick="event.stopPropagation(); llOkulSinifAyar(this,\'' + lId + '\',\'' + cId + '\')">' +
                llIcon('disli') + '</button></span>';
        });
        /* Boş seviyede "sınıf yok" yazısı: aşağıdaki "+" her zaman
           eklendiği için bu satır "+"tan ÖNCE olmak zorunda. */
        if (!kapilar) kapilar = '<span class="okul-bos">sınıf yok</span>';
        /* SINIF EKLE (05.10.2026) — öğretmen: "okul svg'sine basınca sınıf
           kurum ekleme gibi işlemler yapılabilsin". Sınıf ağacı profilden
           kalkınca oradaki "+" da gitmişti; aynı kapı buraya kondu.
           SINIF EKLE = KESİK ÇİZGİLİ DAİRE (26.10.2026) — öğretmen: "+sınıf eklemek
           için kapı görünümünde bi dikdörtgen olmasın, tüm sınıf kapıları aynı olsun".
           Kapı yalnız sınıfın; «+» artık kapı (kasa + mavi kanat) değil, "Seviye
           ekle"deki gibi kesik çizgili daire. okul-ekle sınıfı kalıyor: salt okunur
           Sınıfım görünümü (sistem/siniflarim.js) onu gizliyor. */
        /* + YALNIZ GEREKTİĞİNDE (02.12.2026) — yönetici: "bir seviyenin sağında sınıf oluşturulduktan sonra örneğin
           yeni oluşturuluyorsa hariç, satırlarda + sürekli durmasın". + yalnız sınıfı olmayan seviyede ve şube
           eklenirken (_llHizliLid: yeni kurulan seviye ya da tabeladaki +) durur. */
        if (!cIds.length || window._llHizliLid === lId)
        kapilar += '<span class="okul-kapi-yuva ekle"><button type="button" class="okul-ekle okul-sinif-arti"' +
            ' title="Bu seviyeye sınıf ekle" aria-label="Bu seviyeye sınıf ekle"' +
            ' onclick="llOkulSinifEkle(\'' + lId + '\')">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5v11M6.5 12h11" fill="none"' +
            ' stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></span>';
        /* HIZLI ŞUBE (06.10.2026): yeni kurulan seviyenin satırında harfler
           açık durur — 5A, 5B, 5C tek tıkla. Zaten açılmış şube çıkmaz. */
        if (window._llHizliLid === lId) {
            var _rk = llSeviyeNo(lvl.name);
            _rk = _rk ? String(_rk) : '';
            var _olan = {};
            Object.keys(lvl.classes || {}).forEach(function (c) {
                /* 02.12.2026: «7-A» varken «7A» harfi çıkmasın (tabeladaki + ile var olan seviyede de açılıyor) */
                _olan[String(lvl.classes[c].name || '').replace(/[\s\-\/.]/g, '').toUpperCase()] = 1;
            });
            var _h = '';
            'ABCDEF'.split('').forEach(function (harf) {
                if (_olan[(_rk + harf).toUpperCase()]) return;
                _h += '<button type="button" class="okul-kapi okul-sube"' +
                    ' title="' + _rk + harf + ' sınıfını aç"' +
                    ' onclick="llHizliSinif(\'' + lId + '\',\'' + harf + '\')">' +
                    _rk + harf + '</button>';
            });
            kapilar += '<span class="okul-sube-sira">' + _h +
                '<button type="button" class="okul-sube-bitti" title="Şube eklemeyi bitir"' +
                ' onclick="llHizliBitir()">Bitti</button></span>';
        }
        /* SEVIYE AYARLARI: bu pencere eskiden yalniz sinif secmeye yariyordu;
           ayarlara ulasmak icin profildeki okul haritasina gitmek gerekiyordu.
           Artik her seviyenin isminin yaninda dislisi var — hem sinif adi
           rozetinden hem sekme cubugundaki OKUL tusundan ayni yere ulasilir.
           Pencere once kapanir ki ayar penceresi ustte kalsin. */
        /* Seviyenin adı, silinmesi ve bütün ayarları bu dişlide (25.12.2026: adın yanındaki ⋯ kalktı). */
        var ayarTus = '<span class="okul-kat-tus">' +
            '<button type="button" class="okul-mtus okul-ayar-tus"' +
            ' title="Seviye ayarları — ad, ağırlık, kura ve davranış başlıkları (seviyedeki tüm sınıflara işler)"' +
            ' onclick="llOkulSeviyeAyar(\'' + lId + '\')">' + llIcon('disli') +
            '<span>Ayarlar</span></button></span>';
        /* animasyonlu SINIF ikonu SADECE kat (seviye) basliginda; kapilarda ikon yok */
        /* SÜRÜKLENEBİLİR KAT (05.10.2026 — öğretmen: "seviyeleri sürükleyerek
           dikey yer değiştirilebilir yap"). data-lid sürükleme kodunun
           tutamağı; başındaki noktalı simge de kullanıcının tutamağı. */
        return '<div class="okul-kat" data-lid="' + lId + '">' +
            '<span class="okul-kat-ad" title="' + behKacis(lvl.name) + '">' +
            '<svg class="okul-tutamac" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
            '<circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/>' +
            '<circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/>' +
            '<circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>' +
            llIcon('sinif') + '<span class="okul-kat-yazi">' + behKacis(lvl.name) + '</span>' +
            '</span>' +
            ayarTus +
            '<span class="okul-kapilar">' + kapilar + '</span></div>';
    };
    var binaYap = function (kId, ad, uyeler, genelMi) {
        var toplamSinif = 0;
        uyeler.forEach(function (lId) { toplamSinif += Object.keys((data.levels[lId] && data.levels[lId].classes) || {}).length; });
        var buyuk = (uyeler.length >= 4 || toplamSinif >= 10) ? ' buyuk' : '';
        var katlar = '';
        uyeler = llKatSirala(uyeler);              /* 02.12.2026: rakamsızlar, 5, 6 … 10 — gövde alttan üste dolar */
        uyeler.forEach(function (lId) { katlar += katYap(lId); });
        var _katBos = !katlar;
        /* SEVİYE EKLE (05.10.2026): kurumun altına yeni seviye. 'GENEL'
           kurumsuz bölüm demek — addLevel bunu böyle biliyor. */
        /* HAZIR SEVİYELER (06.10.2026): 5–10 rakamları; basınca seviye
           sormadan kurulur. Zaten kurulmuş olanın rakamı çıkmaz. */
        var _kHedef = genelMi ? 'GENEL' : (kId || 'GENEL');
        var _var = {};
        uyeler.forEach(function (lId) {
            var _n = llSeviyeNo((data.levels[lId] || {}).name);      /* «Yedinci sınıflar» da 7 */
            if (_n) _var[_n] = 1;
        });
        /* BÜTÜN RAKAMLAR (26.10.2026) — öğretmen: "diyelimki sadece 2 seviyeden sınıf
           eklenmiş, diğer seviyelerin de tuşları görünsün, onlara tıklayınca materyalleri
           ve + sınıf ekle seçenekleri çıksın". _dolu: sınıfı olan seviye (tam renk);
           olmayanlar soluk, rafında «+ Sınıf ekle» (sistem/okulkitaplik.js). */
        var _dolu = {};
        uyeler.forEach(function (lId) {
            var _lv = data.levels[lId] || {}, _cs = _lv.classes || {}, _ids = Object.keys(_cs);
            if (!_ids.length) return;
            var _n = llSeviyeNo(_lv.name);
            if (!_n) _ids.some(function (c) { _n = llSeviyeNo((_cs[c] || {}).name); return !!_n; });
            if (_n) _dolu[_n] = 1;
        });
        var _bosVar = [5, 6, 7, 8, 9, 10].some(function (n) { return !_dolu[n]; });
        /* OKUL KİTAPLIĞI (26.10.2026) — öğretmen: "imam hatip kategorisini
           kaldırıyoruz, okul svg si ile birleştiriyoruz, öğretmen sınıf eklemişse
           yukarda duran hazır sınıf rakamlarına tıklayınca o sınıfların materyalleri
           açılsın, seviye eklemek istediğinde ise + kısmındaki sınıflara tıklarsa
           sonra eklensin". Satırda yalnız KURULU 5–10. seviyelerin rakamları durur;
           dokununca o sınıfın kitaplığı satırın altında açılır
           (sistem/okulkitaplik.js). Kurulmamış seviyenin rakamı «+» penceresinde. */
        var _rak = '';
        [5, 6, 7, 8, 9, 10].forEach(function (n) {
            var _bos = !_dolu[n];
            _rak += '<button type="button" class="okul-hizli okul-raf-tus' + (_bos ? ' bos' : '') + '" data-raf="' + n + '"' +
                /* KAPIDAN MATERYAL (02.11.2026): sınıfı olan seviyenin rakamı raf açmaz,
                   şube kapılarını parlatır (sistem/okulkitaplik.js) */
                ' title="' + (_bos
                    ? n + '. sınıfın kitaplığı — henüz sınıfın yok: buradan sınıf ekle, materyaller sınıf ekleyince açılır'   /* MATERYAL YOK — YÖNETİCİ DE (27.10.2026) */
                    : n + '. sınıf — materyaller sınıfın içinde: şube kapısını aç') + '"' +
                (_bos ? ' aria-expanded="false"' : '') +
                ' onclick="llOkulKitaplikAc(\'' + _kHedef + '\',' + n + ')">' +
                llIhRakam(n) + '</button>';
        });
        var _ekleSatiri = '<div class="okul-kat okul-kat-ekle" data-kurum="' + _kHedef + '">' +
            '<span class="okul-hizli-bas">Kitaplık</span>' +
            '<span class="okul-hizli-sira">' +
            (_rak || '<span class="okul-bos okul-raf-yok">henüz sınıf yok</span>') +
            '</span>' +
            '<button type="button" class="okul-dok-tus" aria-expanded="false"' +
            ' title="Öğretmen Dökümanları — öğretmen dosyası, zümre tutanakları, mevzuat (okul geneli)"' +
            ' onclick="llOkulKitaplikAc(\'' + _kHedef + '\',\'dok\')">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true">' +
            '<rect class="dok-kagit" x="6.4" y="4.6" width="12.2" height="15.4" rx="2.2" fill="#EEE7FB" stroke="#7C3AED" stroke-width="1.4"/>' +
            '<rect class="dok-kagit" x="3.4" y="6.4" width="12.2" height="15.4" rx="2.2" fill="#fff" stroke="#2563EB" stroke-width="1.4"/>' +
            '<rect x="6" y="11" width="7" height="1.5" rx=".75" fill="#F39C12"/>' +
            '<rect x="6" y="14.2" width="7" height="1.5" rx=".75" fill="#16A085"/>' +
            '<rect x="6" y="17.4" width="4.6" height="1.5" rx=".75" fill="#EE5253"/></svg>' +
            '<span>Öğretmen Dökümanları</span></button>' +
            /* "BAŞKA" ARTIK TEK DAİRE (07.10.2026) — öğretmen: "5-10 arası
               dışında seviye eklemek için başka ekle kısmı altta bi satır
               olmasın, sadece en sağda bi çizgili dairenin içinde + olsun".
               Alttaki geniş kesik çizgili şerit kalktı; satırın en sağında,
               rakamlarla aynı boyda kesik çizgili bir daire içinde + var.
               İşi aynı: istenen adla seviye açmak (11, 12, Hazırlık...). */
            '<button type="button" class="okul-seviye-arti"' +
            ' title="Başka bir seviye adı yaz (11, 12, Hazırlık...)"' +
            ' aria-label="Başka bir seviye ekle" onclick="llOkulSeviyeEkle(\'' +
            _kHedef + '\')">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true">' +
            '<path d="M12 6.5v11M6.5 12h11" fill="none" stroke="currentColor"' +
            ' stroke-width="2.6" stroke-linecap="round"/></svg>' +
            '</button>' +
            /* İPUCU (21.10.2026): öğretmenler rakamın seviye kurduğunu anlamayıp + 'ya basıyordu */
            /* KAPIDAN MATERYAL (02.11.2026): materyaller yalnız şube kapısından */
            '<span class="okul-hizli-ipucu">Materyaller sınıfın içinde: <b>şube kapısını</b> aç. ' +
            (_bosVar ? 'Soluk rakamlarda henüz sınıfın yok — rakama dokun, <b>+ Sınıf ekle</b>. ' : '') +
            'Başka bir seviye için <b>+</b></span></div>';
        /* EKLEME SATIRI HER ZAMAN EN ÜSTTE (07.10.2026) — öğretmen önce
           "seviye ekle yukarda, henüz seviye yok aşağıda olsun", ardından
           "giriş yaptıktan sonra da seviye ekle en üstte olsun" dedi.
           Yani kurum dolu da olsa boş da olsa rakam sırası binanın ilk
           katında duruyor; seviye eklemek için aşağı inmek gerekmiyor ve
           yeri her kurumda aynı. Kurum boşsa altında sessiz bir not
           kalıyor. */
        katlar = _ekleSatiri + katlar +
            (_katBos ? ('<div class="okul-kat okul-kat-bos"><span class="okul-bos">' +
                        'Bu kurumda henüz seviye yok</span></div>') : '');
        var pencere = '<svg class="okul-pencere" viewBox="0 0 20 16" aria-hidden="true" focusable="false">' +
            '<rect x="0.6" y="0.6" width="18.8" height="14.8" rx="2" fill="#CFE7F5" stroke="#8FB8D4" stroke-width="1.2"/>' +
            '<path d="M10 1.2v13.6M1.2 8h17.6" stroke="#8FB8D4" stroke-width="1.1"/></svg>';
        /* KURUM İŞLEMLERİ (05.10.2026) — öğretmen: "okul svg sine basınca
           kurumu silme de olsun, tüm işlemleri tek okul svg sinden
           yapabilmeliyiz". Bu üçü yalnız profildeki eski ağaçta vardı;
           ağaç kaldırılınca ulaşılamaz olmuşlardı. "Genel" gerçek bir
           kurum değil, onda çıkmaz. */
        /* EMOJİ YOK (05.10.2026 — öğretmen: "kurumda hiç emoji olmasın svg
           olsun her şey"): sitenin kendi simge takımı kullanılıyor. */
        var kurumTus = genelMi ? '' : ('<span class="okul-kurum-tus">' +
            '<button type="button" class="okul-ktus" title="Kurum adını değiştir"' +
            ' onclick="llOkulKurumIslem(\'ad\',\'' + kId + '\')">' + llIcon('kalem') + '</button>' +
            '<button type="button" class="okul-ktus" title="Tüm okulu arşivle"' +
            ' onclick="llOkulKurumIslem(\'arsiv\',\'' + kId + '\')">' + llIcon('klasor') + '</button>' +
            '<button type="button" class="okul-ktus sil" title="Kurumu sil (seviyeler Genel\'e taşınır)"' +
            ' onclick="llOkulKurumIslem(\'sil\',\'' + kId + '\')">' + llIcon('cop') + '</button>' +
            '</span>');
        return '<div class="okul-bina' + (genelMi ? ' genel' : '') + buyuk + '" data-kurum="' + behKacis(kId || 'GENEL') + '">' +
            '<svg class="okul-bayrak" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
                '<line x1="12" y1="2.4" x2="12" y2="11" stroke="#7f8c8d" stroke-width="1.6"/>' +
                '<path class="li-bayrakcik" d="M12.6 2.8h7l-1.7 2.5 1.7 2.5h-7z" fill="#e74c3c"/></svg>' +
            '<svg class="okul-cati" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
                '<path d="M50 0 L98 18 H2 Z" fill="' + (genelMi ? '#78909C' : '#C0392B') + '"/>' +
                '<path d="M50 0 L98 18 H88 L50 3.6 L12 18 H2 Z" fill="rgba(255,255,255,.14)"/></svg>' +
            '<div class="okul-sacak"></div>' +
            '<div class="okul-tabela"><svg class="okul-kep" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
                '<path d="M2 9.4L12 4.6l10 4.8-10 4.8z" fill="#F1C40F"/>' +
                '<path d="M6.4 12.4v3.4c0 1.5 2.6 2.8 5.6 2.8s5.6-1.3 5.6-2.8v-3.4L12 15.2z" fill="#F7DC6F"/>' +
                '<path d="M20.6 10.2v4.6" stroke="#F1C40F" stroke-width="1.3" stroke-linecap="round"/></svg>' +
                '<span>' + behKacis(ad) + '</span>' + kurumTus + '</div>' +
            '<div class="okul-govde">' + katlar + '</div>' +
            '<div class="okul-giris">' + pencere +
                '<svg class="okul-kapi-svg" viewBox="0 0 40 32" aria-hidden="true" focusable="false">' +
                    '<path d="M3 32V13a17 13 0 0 1 34 0v19z" fill="#6B4A38"/>' +
                    '<path d="M12.5 9.6a7.5 6 0 0 1 15 0v1.8h-15z" fill="#CFE7F5" stroke="#5D4037" stroke-width="1"/>' +
                    '<rect x="7.6" y="13.4" width="11" height="18.6" rx="1.6" fill="#8B5E3C" stroke="#5D4037" stroke-width="1"/>' +
                    '<rect x="21.4" y="13.4" width="11" height="18.6" rx="1.6" fill="#8B5E3C" stroke="#5D4037" stroke-width="1"/>' +
                    '<circle cx="16.4" cy="23" r="1.2" fill="#F1C40F"/><circle cx="23.6" cy="23" r="1.2" fill="#F1C40F"/></svg>' +
                pencere + '</div>' +
            '<div class="okul-taban"></div>' +
        '</div>';
    };
    var ic = '';
    Object.keys(kurumlar).forEach(function (kId) { ic += binaYap(kId, kurumlar[kId].name, gruplar[kId] || [], false); });
    if (gruplar['']) ic += binaYap('GENEL', 'Genel', gruplar[''], true);
    /* HIC KURUM YOKSA: bos bir cumle yerine dogrudan kurulum daveti.
       Ogretmen ilk girisinde bu pencereden isini kurabilsin. */
    /* "+ KURUM EKLE" BİNALARIN ALTINDA (05.10.2026) — öğretmen: "kurum ekle
       yazısı eğer bi kurum varsa o kurumun altında olsun ve dışında olsun".
       Eskiden başlık çubuğundaki küçük tuştu; artık son binanın ALTINDA,
       hiçbir binanın İÇİNDE olmayan kendi satırında — boş arsa gibi.
       SIRA ÖNEMLİ: bu satır aşağıdaki boş-durum davetinden ÖNCE olmalı.
       Sonra olursa, davet `ic`i doldurduğu için hiç kurum yokken de
       eklenir ve ekranda iki "+ Kurum Ekle" çıkar. */
    if (ic) ic += '<div class="okul-arsa">' +
        '<button type="button" class="okul-arsa-tus" title="Yeni kurum ekle"' +
        ' onclick="llOkulKurumEkle()">+ Kurum Ekle</button></div>';
    if (!ic) ic = '<div class="okul-bosluk">' +
        '<p>Henüz kurum eklenmemiş.</p>' +
        '<button type="button" class="okul-ekle-buyuk" onclick="llOkulKurumEkle()">' +
        '+ Kurum Ekle</button>' +
        '<small>Kurumu ekledikten sonra içine seviye ve sınıf açabilirsin.</small></div>';
    var k = document.createElement('div');
    k.id = 'llOkulPopup';
    k.innerHTML = '<div class="okul-panel">' +
        '<div class="okul-baslik"><strong>Kurumlar &amp; Sınıflar</strong>' +
        /* Başlıkta artık yalnız kapatma var: "+ Kurum Ekle" binaların
           altındaki arsa satırına taşındı (05.10.2026). */
        '<span class="okul-baslik-tus">' +
        '<button type="button" class="okul-kapat" title="Kapat" onclick="llOkulPopupKapat()">&times;</button>' +
        '</span></div>' +
        '<div class="okul-icerik">' + ic + '</div></div>';
    /* ANASAYFADAKİ BİNA KAPANMAZ (02.12.2026 — KURUM SİMGESİNDEN AYRI SEKME ile): Sınıflarım'ın içindeki bina bir
       pencere değil; boşluğuna tıklamak ya da Esc onu silmesin — yoksa anasayfada kurum kayboluyor, akordiyon boş
       açılıyordu (ör. başka bir pencereyi Esc ile kapatınca). */
    k.addEventListener('click', function (e) { if (e.target === k && !(k.closest && k.closest('#siniflarim'))) llOkulPopupKapat(); });
    document.body.appendChild(k);
    try { llKapiGiydir(); } catch (e) { }          /* kapı giydirmeleri (26.10.2026) */
    try { if (window.KidefOkulKitaplik) window.KidefOkulKitaplik.yenile(); } catch (e) { }   /* açık raf (26.10.2026) */
    /* SAHNE (05.10.2026): binalar sırayla aşağıdan belirsin + katlar
       sürüklenebilir olsun. DOM'a eklendikten SONRA yapılmalı. */
    try {
        k.querySelectorAll('.okul-bina').forEach(function (b, i) {
            b.style.setProperty('--gec', (i * 70) + 'ms');
        });
        /* llKatSurukleBagla(k) — 02.12.2026: katlar kendiliğinden sıralı (llKatSirala), sürükleyerek sıralama kalktı */
    } catch (e) { console.warn('okul sahnesi:', e && e.message); }
    if (!window._llOkulEsc) {
        window._llOkulEsc = function (e) {
            if (e.key !== 'Escape') return;
            var p = document.getElementById('llOkulPopup');
            if (p && p.closest && p.closest('#siniflarim')) return;      /* anasayfadaki bina pencere değil (02.12.2026) */
            llOkulPopupKapat();
        };
    }
    document.addEventListener('keydown', window._llOkulEsc);
}
function llOkulPopupKapat() {
    okulTusDurum(false);
    try { if (window.KidefOkulKitaplik) window.KidefOkulKitaplik.sakla(); } catch (e) { }   /* raf (26.10.2026) */
    var k = document.getElementById('llOkulPopup');
    if (k) k.remove();
    if (window._llOkulEsc) document.removeEventListener('keydown', window._llOkulEsc);
}
/* ======================================================================
   SINIF SEÇİCİ — sınıf adına basınca bütün sınıflar listelenir
   (05.10.2026 — öğretmen: "bi sınıf ismine basınca diğer tüm sınıflar
   listelensin ama okul svg si açılmadan, seviyeler arasında bi ayırıcı
   çizgi olsun")
   Okul PENCERESİ açılmıyor: bu, yalnız sınıf seçmeye yarayan küçük bir
   liste. Seviyeler ayrı gruplar hâlinde ve aralarında çizgi var.
   ====================================================================== */
function llSinifListesiKapat() {
    try {
        var e = document.getElementById('llSinifSec');
        if (e) e.remove();
        var r = document.getElementById('active-class-title');
        if (r) r.classList.remove('acik');
        /* Vurgu tek yerden hesaplanıyor: pencere, liste ve ekran. */
        okulTusDurum(false);
        document.removeEventListener('keydown', llSinifListesiEsc, true);
    } catch (e) { }
}
function llSinifListesiEsc(e) { if (e.key === 'Escape') llSinifListesiKapat(); }
function llSinifListesiSec(lId, cId) {
    llSinifListesiKapat();
    try { if (typeof llOkulSinifSec === 'function') llOkulSinifSec(lId, cId); } catch (e) { }
}
function llSinifListesiAc() {
    /* ikinci tıklama kapatır */
    if (document.getElementById('llSinifSec')) { llSinifListesiKapat(); return; }
    if (!data || !data.levels) return;
    var rozet = document.getElementById('active-class-title');
    if (!rozet) return;

    var sira = (data.levelOrder && data.levelOrder.length) ? data.levelOrder : Object.keys(data.levels);
    var ic = '', grup = 0, toplam = 0;
    sira.forEach(function (lId) {
        var lvl = data.levels[lId];
        if (!lvl) return;
        var cIds = lvl.classes ? Object.keys(lvl.classes) : [];
        if (!cIds.length) return;              /* boş seviye listede yer kaplamasın */
        var satirlar = '';
        cIds.forEach(function (cId) {
            var sinif = lvl.classes[cId] || {};
            var aktif = (lId === curLId && cId === curCId);
            var kac = ((sinif.students || []).length);
            toplam++;
            /* Satırın SOLUNDA materyal raporu oku (12.10.2026). Satırın
               kendisi düğme olduğu için iç içe düğme olmasın diye kuşak
               içine alındı. */
            satirlar +=
                '<div class="lss-sat">' +
                '<button type="button" class="ll-rapor-ok lss-rapor"' +
                ' title="Nerde Kalmıştık? — ders kitabında kalınan sayfa, oyun ve etkinlik kartları"' +
                ' aria-label="Nerde Kalmıştık?"' +
                ' onclick="event.stopPropagation(); if(window.KidefMateryalRapor) KidefMateryalRapor.ac(\'' + lId + '\',\'' + cId + '\');">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none"' +
                ' stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
                '</button>' +
                '<button type="button" class="lss-sinif' + (aktif ? ' aktif' : '') + '"' +
                ' onclick="llSinifListesiSec(\'' + lId + '\',\'' + cId + '\')">' +
                '<span class="lss-tik">' + (aktif
                    ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
                      '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor"' +
                      ' stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                    : '') + '</span>' +
                '<span class="lss-ad">' + behKacis(sinif.name || '') + '</span>' +
                (kac ? '<span class="lss-say">' + kac + '</span>' : '') +
                '</button></div>';
        });
        /* AYIRICI ÇİZGİ: ilki hariç her grubun üstünde (.ayrik) */
        ic += '<div class="lss-grup' + (grup ? ' ayrik' : '') + '">' +
            '<div class="lss-seviye"><i></i>' + behKacis(lvl.name || 'Seviye') + '</div>' +
            satirlar + '</div>';
        grup++;
    });
    if (!ic) {
        ic = '<div class="lss-bos">Henüz sınıf yok.<br><small>Başlıktaki okul simgesinden ekleyebilirsin.</small></div>';
    }

    var k = document.createElement('div');
    k.id = 'llSinifSec';
    k.innerHTML = '<div class="lss-panel">' +
        '<div class="lss-bas"><span>Sınıf değiştir</span>' +
        (toplam ? '<b>' + toplam + ' sınıf</b>' : '') + '</div>' +
        '<div class="lss-ic">' + ic + '</div></div>';
    document.body.appendChild(k);

    /* rozetin altına yerleş; ekrandan taşarsa içeri çek */
    try {
        var r = rozet.getBoundingClientRect();
        var p = k.firstChild;
        p.style.top = Math.round(r.bottom + 10) + 'px';
        p.style.left = Math.round(r.left) + 'px';
        var g = p.getBoundingClientRect();
        if (g.right > window.innerWidth - 10) {
            p.style.left = Math.max(10, window.innerWidth - g.width - 10) + 'px';
        }
        /* Panel kaydıysa ok (caret) yine rozetin ORTASINI göstersin. */
        var sol = parseFloat(p.style.left) || 0;
        var okX = Math.min(Math.max((r.left + r.width / 2) - sol, 18), Math.max(18, g.width - 18));
        p.style.setProperty('--ok', Math.round(okX) + 'px');
        /* Uzun listede panel ekrandan taşmasın: yalnız iç alan kaysın. */
        var ici = p.querySelector('.lss-ic');
        if (ici) {
            var yer = window.innerHeight - (r.bottom + 10) - 18;
            ici.style.maxHeight = Math.max(150, yer - 44) + 'px';
        }
    } catch (e) { }

    rozet.classList.add('acik');
    /* Başlıktaki okul simgesinin beyaz vurgu çizgisi sınıf listesi
       açıkken de yansın (05.10.2026 — öğretmen: "sınıf listesi açıkken
       okul svg sinde beyaz çizgi vurgusu kalsın"). */
    try { if (typeof okulTusDurum === 'function') okulTusDurum(true); } catch (e) { }
    k.addEventListener('click', function (e) { if (e.target === k) llSinifListesiKapat(); });
    document.addEventListener('keydown', llSinifListesiEsc, true);
}
window.llSinifListesiAc = llSinifListesiAc;
window.llSinifListesiKapat = llSinifListesiKapat;
window.llSinifListesiSec = llSinifListesiSec;

/* ======================================================================
   SINIFA GİRME — kapı açılma efekti  (05.10.2026)
   Öğretmen: "bi sınıfa basınca kapı açılsın sınıfa girme efekti olsun".
   Kapı menteşeden açılır, ardındaki ışık yanar, bina hafifçe yaklaşır;
   animasyon biter bitmez sınıf açılır. Hareket istemeyen kullanıcıda
   (prefers-reduced-motion) beklemeden geçilir.
   ====================================================================== */
/* ======================================================================
   KAPI GİYDİRMELERİ (26.10.2026) — öğretmen: "her sınıfın kapı renk ve
   tasarımları farklı olsun, hani kapı giydirmeleri olur ya, örneğin bi önemli
   şahsın hayatı, arapça harfler, üstünde güzel sözler olan giydirmeler vs".
   20 tasarım hesap/kapigiydirme.js'te (üretilmiş, ~600 KB); anasayfa yükünü
   artırmasın diye pencere İLK AÇILDIĞINDA yüklenir. Her sınıf kimliğinden sabit
   bir giydirme alır; öğretmenin bütün sınıfları birbirinden farklı.
   ====================================================================== */
var LL_KAPI_GIYDIRME = 'hesap/kapigiydirme.js?v=3e6b5b6c';
function llKapiGiydir() {
    var idler = [];
    try {
        Object.keys((data && data.levels) || {}).forEach(function (l) {
            Object.keys((data.levels[l] && data.levels[l].classes) || {}).forEach(function (c) { idler.push(l + '/' + c); });
        });
    } catch (e) { }
    var uygula = function () {
        var p = document.getElementById('llOkulPopup');
        if (p && window.KidefKapiGiydirme) { try { KidefKapiGiydirme.giydir(p, idler); } catch (e) { } }
    };
    if (window.KidefKapiGiydirme) { uygula(); return; }
    window._llKapiUygula = uygula;                 /* yüklenince en son açılan pencereye */
    if (window._llKapiYukleniyor) return;
    window._llKapiYukleniyor = true;
    var s = document.createElement('script');
    s.src = LL_KAPI_GIYDIRME; s.async = true;
    s.onload = function () { window._llKapiYukleniyor = false; try { window._llKapiUygula && window._llKapiUygula(); } catch (e) { } };
    s.onerror = function () { window._llKapiYukleniyor = false; };
    (document.head || document.documentElement).appendChild(s);
}
window.llKapiGiydir = llKapiGiydir;

function llOkulKapiAc(tus, lId, cId) {
    var bekle = 430;
    try {
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) bekle = 0;
        else {
            var yuva = tus.parentElement;
            /* AÇIKLIK TAM KAPI KADAR (14.10.2026): yuva artık kapı + ⋯
               tuşunu birlikte sarıyor; ışık inset:0 ile ikisini birden
               kaplıyor, kapı biçiminde durmuyordu. Ölçüyü tıklama anında
               yazıyoruz, CSS de --kg/--kh ile onu kullanıyor. */
            if (yuva) {
                try {
                    yuva.style.setProperty('--kg', tus.offsetWidth + 'px');
                    yuva.style.setProperty('--kh', tus.offsetHeight + 'px');
                } catch (e2) { }
                yuva.classList.add('acildi');
            }
            tus.classList.add('aciliyor');
            var bina = tus.closest ? tus.closest('.okul-bina') : null;
            if (bina) bina.classList.add('girildi');
        }
    } catch (e) { bekle = 0; }
    if (!bekle) { llOkulSinifSec(lId, cId); return; }
    setTimeout(function () { llOkulSinifSec(lId, cId); }, bekle);
}
window.llOkulKapiAc = llOkulKapiAc;

/* ======================================================================
   SEVİYELERİ SÜRÜKLEYEREK SIRALAMA  (05.10.2026)
   Öğretmen: "seviyeleri sürükleyerek dikey yer değiştirilebilir yap".
   Kat yukarı/aşağı sürüklenir; bırakılan yere göre data.levelOrder
   yeniden dizilir ve save() ile kaydedilir. Sıra sitenin HER yerinde
   bu diziden okunduğu için (sınıf listesi, kenar çubuğu, pencere)
   tek yerde değişmesi yetiyor.
   KURUMLAR ARASI TAŞIMA YOK: o, seviyenin kurumunu değiştirmek demek —
   seviye ayarlarından yapılıyor. Bırakılan kat başka binadaysa sıra
   yine değişir ama kurum aynı kalır.
   ====================================================================== */
function llSeviyeSiraDegistir(tasinan, hedef, ustMu) {
    try {
        if (!data || !data.levels || tasinan === hedef) return;
        if (!Array.isArray(data.levelOrder) || !data.levelOrder.length) {
            data.levelOrder = Object.keys(data.levels);
        }
        var yeni = data.levelOrder.filter(function (x) { return x !== tasinan; });
        var i = yeni.indexOf(hedef);
        if (i < 0) return;
        yeni.splice(ustMu ? i : i + 1, 0, tasinan);
        data.levelOrder = yeni;
        if (typeof save === 'function') save();
    } catch (e) { console.warn('seviye sırası:', e && e.message); return; }
    setTimeout(function () { try { llOkulPopupAc(); } catch (e) { } }, 0);
}
window.llSeviyeSiraDegistir = llSeviyeSiraDegistir;

function llKatSurukleBagla(kok) {
    var suruklenen = null;
    var temizle = function () {
        kok.querySelectorAll('.okul-kat').forEach(function (x) {
            x.classList.remove('ust', 'alt');
        });
    };
    kok.querySelectorAll('.okul-kat[data-lid]').forEach(function (kat) {
        kat.setAttribute('draggable', 'true');
        kat.addEventListener('dragstart', function (e) {
            suruklenen = kat;
            kat.classList.add('suruk');
            try {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', kat.getAttribute('data-lid'));
            } catch (x) { }
        });
        kat.addEventListener('dragend', function () {
            kat.classList.remove('suruk'); temizle(); suruklenen = null;
        });
        kat.addEventListener('dragover', function (e) {
            if (!suruklenen || suruklenen === kat) return;
            e.preventDefault();
            var r = kat.getBoundingClientRect();
            var ustMu = (e.clientY - r.top) < r.height / 2;
            kat.classList.toggle('ust', ustMu);
            kat.classList.toggle('alt', !ustMu);
        });
        kat.addEventListener('dragleave', function () { kat.classList.remove('ust', 'alt'); });
        kat.addEventListener('drop', function (e) {
            e.preventDefault();
            if (!suruklenen || suruklenen === kat) return;
            var r = kat.getBoundingClientRect();
            var ustMu = (e.clientY - r.top) < r.height / 2;
            var tasinan = suruklenen.getAttribute('data-lid');
            temizle();
            llSeviyeSiraDegistir(tasinan, kat.getAttribute('data-lid'), ustMu);
        });
    });
}
window.llKatSurukleBagla = llKatSurukleBagla;

function llOkulSinifSec(lId, cId) {
    /* OKUL SEKMESİ SINIF SEKMESİNE DÖNÜŞÜR (06.10.2026) — öğretmen önce
       "ayrı sekmede açılsın" dedi, sonra "ordan bi sınıf açınca bi daha
       yeni sekmede açılmasın". Yani okul sekmesi üçüncü bir sekme açmıyor;
       pencere kapanıyor ve O SEKME seçilen sınıfın sekmesi oluyor (adres,
       sekme adı, başlıksız görünüm hepsi ona göre). Sayfa yeniden
       yüklenmiyor.
       Normal sekmede (pencere listenin üstündeyken) davranış DEĞİŞMİYOR:
       sınıf aynı sekmede seçilir. */
    /* ANA SAYFADA HER ZAMAN SEKME (24.12.2026) — Geylani: "ana sayfadaki bi sınıfı açınca masaüstünde sekme görünmedi, asla
       sekme satırı görünmemezlik yapmamalı". Okul paneli yeniden çizilirken icerde işareti bir an kalkıyor, o sırada basılan
       sınıf sekmesiz, ana sayfanın yerine açılıyordu. En üstteki sayfada artık koşul aranmaz (sistem/sekme.js › sinifAc). */
    if (window.KidefSekme && KidefSekme.sinifAc) {
        var _pk = document.getElementById('llOkulPopup');
        KidefSekme.sinifAc(lId, cId);
        if (_pk && !(_pk.closest && _pk.closest('#siniflarim'))) llOkulPopupKapat();
        try { window.KidefSinifBag.kapiSifirla(); } catch (e) { }
        return;
    }
    /* KURUM SİMGESİNDEN AYRI SEKME (02.12.2026) — öğretmen: "kurum svg sinden bi sınıf açınca ayrı sekme olarak
       açılması lazım neden bi şeyler güncelleyince bu özellik kayboluyor anlamıyorum".
       Anasayfadaki binadan sınıf zaten ayrı sekmede açılıyordu (aşağıda, değişmedi). Sınıf listesindeyken rozetin
       solundaki okul (kurum) simgesiyle açılan pencerede ise seçilen sınıf, 06.10.2026'daki «sınıf değiştirince yeni
       sekme açılmasın» isteğine göre BU sekmenin yerine geçiyordu; ana sekmede de pencere gizli anasayfanın içine
       kaçıp hiç görünmüyordu (sistem/sinifbag.js, sistem/siniflarim.js). Artık o pencereden seçilen sınıf da KENDİ
       sekmesinde açılır; pencere kapanır, bu sekme kendi sınıfında kalır. Bulunulan sınıfın kapısı yalnız pencereyi
       kapatır. Aynı sekmede sınıf değiştirmek için sınıfın adına basınca açılan liste (llSinifListesiAc) eskisi gibi;
       okul sekmesi (?okul=1) eskisi gibi. Tarayıcı yeni sekmeyi açtırmazsa eski yol (bu sekmede) işler.
       BU DAVRANIŞ DENEMEYLE KORUNUYOR: _kaynak/yedekler/betikler/kurum-ayri-sekme/dene_sekme.py — okul binası,
       kapılar, llOkulPopupAc / llOkulSinifSec, sistem/sinifbag.js ya da sistem/siniflarim.js değişirse koşulmalı. */
    try {
        var _sb = window.KidefSinifBag, _k = document.getElementById('llOkulPopup');
        var _anasayfada = !!(_k && _k.closest && _k.closest('#siniflarim'));
        var _okulSekmesi = /[?&]okul=1(?:&|$)/.test(location.search || '') ||
            document.documentElement.classList.contains('sb-yalniz-okul');
        var _ls = document.getElementById('listelerim-section');
        var _listede = !!(_ls && getComputedStyle(_ls).display !== 'none');
        var _sinifSekmesi = /[?&]sinif=/.test(location.search || '');
        if (_k && !_anasayfada && !_okulSekmesi && (_sinifSekmesi || _listede || (_sb && _sb.yalnizOkul)) &&
            _sb && typeof _sb.adres === 'function') {
            var _a = null;
            try { _a = window.llAktifSinif ? window.llAktifSinif() : null; } catch (e4) { }
            if (_a && _a.lId === lId && _a.cId === cId) { llOkulPopupKapat(); return; }
            var _w = null;
            try { _w = window.open(_sb.adres(lId, cId), '_blank'); } catch (e2) { _w = null; }
            if (_w) {
                try { _w.opener = null; } catch (e3) { }      /* 'noopener'ın etkisi (Safari'de üçüncü değişken pencere açıyordu) */
                llOkulPopupKapat();
                return;
            }
        }
    } catch (e) { }
    /* ANASAYFADAKİ AÇIK PANEL: sınıf yeni sekmede açılır, panel yerinde
       kalır — öğretmen arka arkaya birkaç sınıf açabilsin. */
    try {
        if (window.KidefSinifBag && window.KidefSinifBag.icerde &&
            typeof window.KidefSinifBag.adres === 'function') {
            /* SAFARİ SEKME (08.11.2026) — öğretmen: "flipbooklar ayrı sekme açılmıyor sanırım" (Safari,
               sınıfın Materyaller'i). Üçüncü bağımsız değişken ('noopener') verilince Safari sınıfı sekmede
               değil, araç çubuğu ve sekme şeridi olmayan AYRI PENCEREDE açıyordu; o pencereden açılan kitap
               da yeni sekme gibi görünmüyordu. Sınıf artık özelliksiz açılır (her tarayıcıda sekme);
               'noopener'ın etkisi açılan sekmenin opener'ı boşaltılarak korunur. */
            var snW = null;
            try { snW = window.open(window.KidefSinifBag.adres(lId, cId), '_blank'); } catch (e2) { snW = null; }
            try { if (snW) snW.opener = null; } catch (e3) { }
            try { if (window.KidefSinifBag.kapiSifirla) window.KidefSinifBag.kapiSifirla(); } catch (e) { }
            return;
        }
    } catch (e) { }
    /* SİTE İÇİ SEKME (23.12.2026) — öğretmen: "sınıflarım sekmesi okul svg si olarak görünsün, her sınıf ayrı bi
       sekme olarak açılsın". Bina sitenin kendi sekmesindeyse (sistem/sekme.js) ya da kumandadaysa (sistem/tahta.js)
       sınıf yeni sekmede açılır, bina açık kalır. Tarayıcı sekmesinde 06.10.2026'daki davranış sürer. */
    try {
        var _siteSekmesi = !!window.__kidefSekme;
        try { _siteSekmesi = _siteSekmesi || (window.parent !== window && !!window.parent.KidefTahta && window.parent.KidefTahta.sekmeVar()); } catch (e2) { }
        if (_siteSekmesi && window.KidefSinifBag && window.KidefSinifBag.yalnizOkul && /[?&]okul=1(?:&|$)/.test(location.search || '')) {
            window.open(window.KidefSinifBag.adres(lId, cId), '_blank');
            window.KidefSinifBag.kapiSifirla();
            return;
        }
    } catch (e) { }
    try {
        if (window.KidefSinifBag && window.KidefSinifBag.yalnizOkul &&
            typeof window.KidefSinifBag.sinifaGec === 'function') {
            window.KidefSinifBag.sinifaGec(lId, cId);
            return;
        }
    } catch (e) { }
    llOkulPopupKapat();
    /* Pencere artik sitenin HER YERINDEN acilabiliyor (baslikta okul tusu).
       Listelerim gorunumu acik degilse once oraya gecilmeli; yoksa sinif
       seciliyor ama ekranda hicbir sey degismiyor — "siniflar acilmiyor"
       sikayetinin sebebi buydu. */
    try {
        if (typeof appState !== 'undefined' && appState.currentView !== 'listelerim-section' &&
            typeof changeView === 'function') {
            changeView('listelerim-section');
            try { initListelerim(); } catch (e) { }
        }
    } catch (e) { }
    setTimeout(function () { try { selectClass(lId, cId); } catch (e) { console.warn('sınıf açılamadı:', e && e.message); } }, 0);
}
/* Pencereden yeni kurum ekle; eklendikten sonra pencere yeniden cizilir ki
   yeni kurum aninda gorunsun (bos durumdan cikis da boyle olur). */
function llOkulKurumEkle() {
    try { addKurum(); } catch (e) { console.warn('kurum eklenemedi:', e && e.message); return; }
    llOkulPopupKapat();
    setTimeout(function () { try { llOkulPopupAc(); } catch (e) { } }, 0);
}

/* Okul penceresinden seviye ayarlarini ac: once pencere kapanir, sonra
   ayar penceresi acilir (ikisi ust uste binmesin). */
function llOkulSeviyeAyar(lId, odak, cId) {
    /* SEVİYE AYARI YERİNDE (02.12.2026) — yönetici: "bi seviye ayarına basınca arkada sınıf listesi açılan bi yer
       açılıyor, direkt anasayfada açılsın, yani sınıf açıldığında zaten seviye ayarları kontrol edilebiliyor ama seviye
       ayarlarına sınıf açmadan bakılmak istendiğinde anasayfa üzerinde açılsın" · "seviye ayarlarını sınıf açmadan
       bakınca o seviyedeki bi sınıf açılıyordu, ayrıca bu ayarlardan sonra geri dönünce kurum kayboluyor, akordiyon
       sistemden açılmıyor".
       Eskiden okul penceresi kapatılıp Listelerim'e geçiliyordu: arkada o seviyenin sınıfı açılıyordu; anasayfadaki
       Sınıflarım'ın İÇİNDEKİ okul da (#llOkulPopup, .sn-okul-ici) kapatmayla silindiği için anasayfaya dönünce kurum
       yoktu, akordiyon boş açılıyordu. Artık sınıf listesi açık değilse görünüm DEĞİŞMEZ: ayar penceresi
       openLvlConfig → llGovdeyeAl ile «görünmez taşıyıcı» kipinde sayfanın üstünde açılır (profildeki gibi).
         · anasayfadaki okul yerinde kalır; ayrı sekmedeki okul penceresi ayar açıkken gizlenir, kapanınca geri gelir;
         · pencere açıkken başka seviyenin sınıfı seçili sayılmaz (kaydedince o sınıfın notları çizilmesin); pencere
           kapanınca önceki seçim (curLId / curCId) geri gelir — hiçbir sınıf açılmaz.
       Sınıf listesi açıkken (Listelerim) eskisi gibi: okul penceresi kapanır, ayar listenin üstünde açılır. */
    var listede = false;
    try { listede = typeof appState !== 'undefined' && appState.currentView === 'listelerim-section'; } catch (e) { }
    var p = document.getElementById('llOkulPopup');
    if (listede) { llOkulPopupKapat(); p = null; }
    var icerde = !!(p && p.closest && p.closest('#siniflarim'));
    if (p && !icerde) p.style.display = 'none';
    var eskiL = curLId, eskiC = curCId;
    var icerik = document.getElementById('content'), eskiGor = icerik ? icerik.style.display : '';
    try {
        var lv = (data && data.levels) ? data.levels[lId] : null;
        if (eskiC && !(lv && lv.classes && lv.classes[eskiC])) curCId = null;
        openLvlConfig(lId, odak, cId);
    } catch (e) { console.warn('seviye ayarları açılamadı:', e && e.message); }
    var m = document.getElementById('lvlModal');
    var bekci = setInterval(function () {
        if (m && m.style.display && m.style.display !== 'none') return;
        clearInterval(bekci);
        if (curLId === lId) { curLId = eskiL; curCId = eskiC; }
        /* başka seviye silindiyse açık sınıfın içeriği gizli kalmasın (deleteLevel) */
        if (icerik && eskiL !== lId) icerik.style.display = eskiGor;
        if (p && !icerde && document.body.contains(p)) p.style.display = '';
        /* ad değişti / sınıf silindi / arşivlendi: bina yeniden çizilir */
        if (window._lvlDegisti) { window._lvlDegisti = false; try { llOkulPopupAc(); } catch (e) { } }
    }, 300);
}
/* Kapıdaki dişli ve tabeladaki ad (25.12.2026). Çıkış sonrası salt görünümde ad yalnız yazıdır. */
function llOkulSinifAyar(el, lId, cId) {
    if (el && el.closest && el.closest('.sn-salt')) return;
    llOkulSeviyeAyar(lId, null, cId);
}
window.llOkulSinifAyar = llOkulSinifAyar;
/* PENCEREDEN EKLEME (05.10.2026) — öğretmen: "okul svg'sine basınca
   sınıf kurum ekleme gibi işlemler yapılabilsin".
   addClass/addLevel soru penceresiyle çalışıyor; iş bitince pencereyi
   yeniden çiziyoruz ki eklenen hemen görünsün. Vazgeçilirse de yeniden
   çizmek zararsız. */
function llOkulSinifEkle(lId) {
    try { if (typeof addClass === 'function') addClass(lId); } catch (e) { }
    setTimeout(function () { try { llOkulPopupAc(); } catch (e) { } }, 0);
}
/* KURUM İŞLEMLERİ KÖPRÜSÜ (05.10.2026): üçü de parola/onay penceresiyle
   çalışıyor; iş bittikten sonra okul penceresi yeniden çizilir ki sonuç
   hemen görünsün. Vazgeçilirse yeniden çizmek zararsız. */
function llOkulKurumIslem(ne, kId) {
    try {
        if (ne === 'ad' && typeof kurumAdDegistir === 'function') kurumAdDegistir(kId);
        else if (ne === 'arsiv' && typeof kurumArsivle === 'function') kurumArsivle(kId);
        else if (ne === 'sil' && typeof kurumSil === 'function') kurumSil(kId);
    } catch (e) { console.warn('kurum işlemi:', e && e.message); }
    setTimeout(function () { try { llOkulPopupAc(); } catch (e) { } }, 0);
}
window.llOkulKurumIslem = llOkulKurumIslem;

/* İmam Hatip kategorisindeki rakamın aynısı: dönen kesik halka, yeşil
   disk, beyaz rakam. (index.html → .ih-num .ihn-cizgi/.ihn-disk/.ihn-rakam) */
/* HER SINIFIN KENDİ RAKAMI (07.10.2026) — öğretmen: "bütün sınıfların
   tasarımı beşinci sınıflar gibi olmuş... öyle olmasın". Doğru: önceki
   sürüm 5. sınıfın yeşil diskini ve çizgi çizgi dönen halkasını her
   rakama kopyalıyordu. Artık her rakam anasayfadaki İmam Hatip
   kategorisindeki KENDİ tasarımını taşıyor — rengi de, etrafındaki
   hareket de ona ait:
     5  yeşil   · çizgi çizgi dönen halka   (ih-spin)
     6  turuncu · nabız gibi büyüyen hale   (ih-pulse)
     7  mavi    · çevresinde dolanan nokta  (SMIL)
     8  mor     · hafifçe zıplayan rozet    (ih-bounce)
     9  kırmızı · parlayan yıldız           (ih-spark)
    10  turkuaz · kendini çizen halka       (ih-draw)
   Hareketleri süren CSS kuralları (.ih-pulse .ih-halo, .ih-bounce
   .ih-badge, .ih-spark .ih-star, .ih-draw .ih-ring) index.html'de
   #imam-hatip'e bağlı DEĞİL, serbest; buradaki rakamlar da onları
   kullanıyor — ikinci bir kopya yazılmadı. Listede olmayan bir rakam
   gelirse (ileride 11, 12) sade bir lacivert disk düşüyor. */
var LL_IH_DESEN = {
    5: { renk: '#16A085', kip: 'ih-spin', on: '<circle class="ihn-cizgi" cx="24" cy="24" r="21"' +
        ' fill="none" stroke="#16A085" stroke-width="3" stroke-dasharray="7 7"' +
        ' stroke-linecap="round"><animateTransform attributeName="transform" type="rotate"' +
        ' from="0 24 24" to="360 24 24" dur="7s" repeatCount="indefinite"/></circle>' },
    6: { renk: '#F39C12', kip: 'ih-pulse',
        on: '<circle class="ih-halo" cx="24" cy="24" r="15.5" fill="#F39C12"/>' },
    7: { renk: '#2563EB', kip: '',
        son: '<g><circle class="ihn-nokta" cx="24" cy="5" r="3.2" fill="#93c5fd"/>' +
            '<animateTransform attributeName="transform" type="rotate" from="0 24 24"' +
            ' to="360 24 24" dur="3.6s" repeatCount="indefinite"/></g>' },
    8: { renk: '#7C3AED', kip: 'ih-bounce', rozet: true },
    9: { renk: '#EE5253', kip: 'ih-spark',
        son: '<path class="ih-star" d="M40 8 l1.7 4.3 4.3 1.7 -4.3 1.7 -1.7 4.3' +
            ' -1.7 -4.3 -4.3 -1.7 4.3 -1.7 Z" fill="#ffd54f"/>' },
    10: { renk: '#0E9E86', kip: 'ih-draw', on: '<circle class="ih-ring" cx="24" cy="24" r="21"' +
        ' fill="none" stroke="#0E9E86" stroke-width="3" stroke-linecap="round"/>' }
};

function llIhRakam(n) {
    var d = LL_IH_DESEN[n] || { renk: '#2C3E50', kip: '' };
    var ikiBasamak = String(n).length > 1;
    var cekirdek = '<circle class="ihn-disk" cx="24" cy="24" r="15" fill="' + d.renk + '"/>' +
        '<text class="ihn-rakam" x="24" y="' + (ikiBasamak ? '30' : '30.5') + '"' +
        ' text-anchor="middle" font-size="' + (ikiBasamak ? '15' : '19') + '"' +
        ' font-weight="800" fill="#fff"' +
        ' font-family="\'Marhey\',system-ui,sans-serif">' + n + '</text>';
    /* 8'in zıplaması diski ve rakamı BİRLİKTE taşıyor; ikisi ayrı ayrı
       zıplarsa rakam diskten kayıyor. */
    if (d.rozet) cekirdek = '<g class="ih-badge">' + cekirdek + '</g>';
    return '<span class="ih-num okul-ihn' + (d.kip ? ' ' + d.kip : '') + '">' +
        '<svg viewBox="0 0 48 48" aria-hidden="true">' +
        (d.on || '') + cekirdek + (d.son || '') +
        '</svg></span>';
}
window.llIhRakam = llIhRakam;

/* Rakama basıldı: seviye SORMADAN kurulur, sonra şube harfleri açılır. */
function llHizliSeviye(kId, n) {
    /* aynı kurumda o numaralı seviye varsa ona (şube satırı açılır), yoksa yeni */
    try { llSeviyeKur(kId, n); } catch (e) { console.warn('hızlı seviye:', e && e.message); }
    setTimeout(function () { try { llOkulPopupAc(); } catch (e) { } }, 0);
}
window.llHizliSeviye = llHizliSeviye;

/* Harfe basıldı: sınıf anında açılır, satır açık kalır. */
function llHizliSinif(lId, harf) {
    try {
        var lvl = data.levels[lId];
        if (!lvl) return;
        var _n = llSeviyeNo(lvl.name);
        var ad = (_n ? String(_n) : '') + harf;
        if (!lvl.classes) lvl.classes = {};
        var zaten = Object.keys(lvl.classes).some(function (c) {
            return String(lvl.classes[c].name || '').replace(/[\s\-\/.]/g, '').toUpperCase() === ad.toUpperCase();   /* 02.12.2026: «7-A» = «7A» */
        });
        if (!zaten) {
            lvl.classes['C' + Date.now()] = { name: ad, students: [] };
            window._llHizliLid = lId;      /* satır açık kalsın */
            save();
        }
    } catch (e) { console.warn('hızlı sınıf:', e && e.message); }
    setTimeout(function () { try { llOkulPopupAc(); } catch (e) { } }, 0);
}
window.llHizliSinif = llHizliSinif;

/* Seviye satırında düzenleme kipini aç/kapat. Aynı anda tek seviye. */
function llKatDuzen(lId) {
    window._llDuzenLid = (window._llDuzenLid === lId) ? null : lId;
    try { llOkulPopupAc(); } catch (e) { }
}
window.llKatDuzen = llKatDuzen;

function llHizliBitir() {
    window._llHizliLid = null;
    try { llOkulPopupAc(); } catch (e) { }
}
window.llHizliBitir = llHizliBitir;

/* ŞUBE EKLE (02.12.2026; 25.12.2026'dan beri kapı tabelasındaki +). Adında sayı olan seviyede şube harfleri satırı
   açılır (5C, 5D…, + ve «Bitti» — yeni kurulan seviyedeki gibi); sayısız seviyede doğrudan sınıf adı sorulur. */
function llOkulSubeEkle(lId) {
    var lvl = (typeof data !== 'undefined' && data && data.levels) ? data.levels[lId] : null;
    if (!lvl) return;
    if (llSeviyeNo(lvl.name)) { window._llHizliLid = lId; try { llOkulPopupAc(); } catch (e) { } return; }
    llOkulSinifEkle(lId);
}
window.llOkulSubeEkle = llOkulSubeEkle;

function llOkulSeviyeEkle(kId) {
    /* «+»: seviye ekle penceresi; iş bitince okul penceresi tazelenir */
    try { llSeviyeEkleAc(kId || 'GENEL', function () { setTimeout(function () { try { llOkulPopupAc(); } catch (e) { } }, 0); }); }
    catch (e) { try { if (typeof addLevel === 'function') addLevel(kId); } catch (x) { } }
}
window.llOkulSinifEkle = llOkulSinifEkle;
window.llOkulSeviyeEkle = llOkulSeviyeEkle;

window.llOkulPopupAc = llOkulPopupAc;
window.llOkulPopupKapat = llOkulPopupKapat;
window.llOkulSinifSec = llOkulSinifSec;
window.llOkulSeviyeAyar = llOkulSeviyeAyar;
window.llOkulKurumEkle = llOkulKurumEkle;

/* ======================================================================
   OGRETMEN PROFILI — ogrenci profiliyle AYNI akordiyon sistemi, yalniz
   icerik farkli. #student-profile-section icine cizilir; profil tusuna
   basinca router (renderStudentProfile) ogretmen rolunde buraya yonlenir.
   Kategoriler: Kisisel Bilgilerim / Kurumlarim & Siniflarim /
   Ogretmen Kodum / Bekleyen Istekler / Tatiller / Yonetim.
   ====================================================================== */
function llAkordiyon(id, renk, baslikHtml, icerik, acik) {
    return '<details id="' + id + '" class="glass-card profile-accordion"' + (acik ? ' open' : '') +
        ' style="margin-bottom:25px; border-bottom:4px solid ' + renk + ';">' +
        '<summary style="cursor:pointer; display:flex; align-items:center; gap:8px; color:#16A085;' +
        'font-weight:700; font-size:1.15rem; list-style:none;">' + baslikHtml +
        '<span class="acc-chevron" style="margin-left:auto; color:#16A085; transition:transform 0.2s;">▸</span></summary>' +
        '<div style="margin-top:16px; text-align:left;">' + icerik + '</div></details>';
}
function llRozetHtml(yazi) {
    return '<span style="font-size:0.75rem; font-weight:600; background:#EAF7F3; color:#16A085; padding:3px 10px; border-radius:20px;">' + yazi + '</span>';
}
/* Profilin tepesindeki "Bu dönem" kartı — bkz. renderTeacherProfile. */
function llDonemKarti() {
    var sn = function (x) {
        if (window.KidefKullanim && KidefKullanim.bicim) return KidefKullanim.bicim(x);
        x = Math.max(0, Math.round(x || 0));
        if (x < 60) return x + ' sn';
        var d = Math.floor(x / 60), s2 = Math.floor(d / 60);
        return s2 < 1 ? d + ' dk' : s2 + ' sa ' + (d % 60) + ' dk';
    };
    /* sınıf ve öğrenci: yerel data */
    var sinif = 0, ogrenci = 0;
    try {
        var L = (typeof data !== 'undefined' && data && data.levels) || {};
        Object.keys(L).forEach(function (lid) {
            var C = (L[lid] && L[lid].classes) || {};
            Object.keys(C).forEach(function (cid) {
                sinif++;
                ogrenci += ((C[cid] && C[cid].students) || []).length;
            });
        });
    } catch (e) { }
    /* süre: bu ay + toplam + bu oturum */
    var kul = window._llKullanim || {};
    var buAy = 0;
    try {
        var d0 = new Date(), ay = d0.getFullYear() + '-' + ((d0.getMonth() + 1 < 10 ? '0' : '') + (d0.getMonth() + 1));
        var g = kul.gun || {};
        Object.keys(g).forEach(function (t) { if (t.indexOf(ay) === 0) buAy += (g[t] || 0); });
    } catch (e) { }
    var oturum = 0;
    try { if (window.KidefKullanim && KidefKullanim.oturum) oturum = KidefKullanim.oturum(); } catch (e) { }
    if (!sinif && !ogrenci && !kul.toplamSn && oturum < 60) return '';   /* gösterilecek bir şey yok */

    var kutu = function (buyuk, kucuk) {
        return '<div style="flex:1 1 130px; min-width:130px; background:#fff; border:1px solid #E6EBF2;' +
            ' border-radius:14px; padding:12px 15px;">' +
            '<b style="display:block; font-size:1.45rem; color:#1F2430; line-height:1.15;">' + buyuk + '</b>' +
            '<span style="font-size:.76rem; color:#8A94A3; font-weight:800; letter-spacing:.4px;">' + kucuk + '</span>' +
            '</div>';
    };
    return '<div id="tpDonem" class="glass-card" style="margin-bottom:25px; border-left:5px solid #16A085;">' +
        '<div style="display:flex; align-items:center; gap:13px; flex-wrap:wrap; margin-bottom:13px;">' +
          '<span style="display:inline-flex; width:40px; height:40px; border-radius:50%; background:#E8F8F0;' +
          ' align-items:center; justify-content:center; font-size:1.25rem; flex:none;">🌱</span>' +
          '<div><b style="color:#11806A; font-size:1.02rem;">Bu dönem</b>' +
          '<span style="display:block; color:#7A8A94; font-size:.85rem;">Kidef\'te biriken emeğin</span></div>' +
        '</div>' +
        '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
          kutu(sinif, 'SINIF') + kutu(ogrenci, 'ÖĞRENCİ') +
          kutu(sn(buAy), 'BU AY') + kutu(sn(kul.toplamSn), 'TOPLAM') +
        '</div>' +
        (oturum >= 60 ? '<p style="margin:11px 0 0; font-size:.8rem; color:#A1AEB6;">' +
            'Bu oturumda ' + sn(oturum) + '.</p>' : '') +
        '</div>';
}

function renderTeacherProfile(deneme) {
    var sec = document.getElementById('student-profile-section');
    if (!sec) return;

    /* --- 1. KISISEL BILGILERIM (ogrenci kartiyla ayni desen) --- */
    /* PROFİL EKSİK BİLGİ (09.11.2026) — öğretmen: "profilimde kişisel bilgilerim kısmında eksik bilgi yazıyor ama
       kayıt olurken zaten bilgiler veriliyor". Sebep: appState sayfada "let" ile tanımlı → window.appState YOK;
       eskiden (window.appState && …) hep boş dönüyordu: telefon ve cinsiyet belgede dolu olsa da boş çiziliyor,
       «eksik bilgi» çıkıyordu (ad da yalnız oturumun displayName'inden geliyordu). Çıplak adla okunur
       (hesap/destek.js ve sistem/kilit.js de böyle). */
    var aSt = null;
    try { aSt = (typeof appState !== 'undefined') ? appState : null; } catch (e) { aSt = null; }
    var ad = (aSt && aSt.currentUserName && aSt.currentUserName !== 'Belirtilmedi' && aSt.currentUserName !== 'Öğrenci') ? aSt.currentUserName : '';
    var eposta = (aSt && aSt.currentUser) || '';
    /* appState heniz dolmadiysa isim/e-posta dogrudan oturumdan alinir */
    try {
        var tFu = (typeof firebase !== 'undefined' && firebase.auth) ? firebase.auth().currentUser : null;
        if (!ad && tFu && tFu.displayName) ad = tFu.displayName;
        if ((!eposta || eposta === 'Misafir Öğrenci' || eposta === 'anonim') && tFu && tFu.email) eposta = tFu.email;
    } catch (e) { }
    var telTam = (aSt && aSt.currentUserPhone) || '';
    var tel = telTam.replace(/^\+90/, '').replace(/\s/g, '');
    var cinsiyet = (aSt && aSt.currentUserGender) || '';
    var telGecerli = /^5[0-9]{9}$/.test(tel);
    var eksik = (!telGecerli || !cinsiyet);
    var fLbl = 'font-size:0.75rem; font-weight:700; color:#16A085; text-transform:uppercase; letter-spacing:0.3px; display:block; margin-bottom:5px;';
    var fBox = 'padding:11px 12px; background:#F7F9FC; border:1px solid #E9EEF5; border-radius:10px; color:#2c3e50; font-size:0.95rem; min-height:20px;';
    var inp = 'width:100%; padding:11px 12px; border:1px solid #E9EEF5; border-radius:10px; font-family:inherit; font-size:0.95rem; box-sizing:border-box; background:#fff;';
    var kisisel =
        '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:14px;">' +
            '<div><label style="' + fLbl + '">Ad Soyad</label><div style="' + fBox + '">' + (ad ? behKacis(ad) : '<span style="color:#999;">Belirtilmedi</span>') + '</div></div>' +
            '<div><label style="' + fLbl + '">E-posta</label><div style="' + fBox + '">' + behKacis(eposta) + '</div></div>' +
            '<div><label style="' + fLbl + '">Meslek</label><input id="profile-meslek" type="text" value="Eğitmen" readonly style="' + inp + ' background:#F0F4F8; color:#16A085; font-weight:bold;"></div>' +
            '<div><label style="' + fLbl + '">Telefon <span style="color:#EF5350;">*</span></label>' +
                '<div style="display:flex;">' +
                '<span style="padding:11px 12px; background:#E9EEF5; border:1px solid #E9EEF5; border-radius:10px 0 0 10px; color:#555; font-weight:bold;">+90</span>' +
                '<input id="profile-phone" type="tel" maxlength="10" value="' + behKacis(tel) + '" placeholder="5XX XXX XX XX" style="' + inp + ' border-radius:0 10px 10px 0; border-left:none;"></div></div>' +
            '<div><label style="' + fLbl + '">Cinsiyet <span style="color:#EF5350;">*</span></label>' +
                '<select id="profile-gender" style="' + inp + '">' +
                '<option value=""' + (cinsiyet === '' ? ' selected' : '') + '>Seçiniz…</option>' +
                '<option value="erkek"' + (cinsiyet === 'erkek' ? ' selected' : '') + '>Erkek</option>' +
                '<option value="kadin"' + (cinsiyet === 'kadin' ? ' selected' : '') + '>Kadın</option>' +
                '</select></div>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:14px; margin-top:16px; flex-wrap:wrap;">' +
            '<button onclick="saveMyProfileInfo()" style="padding:11px 22px; border:none; border-radius:10px; background:#16A085; color:#fff; font-weight:700; cursor:pointer; font-family:inherit; font-size:0.95rem;">Bilgilerimi Kaydet</button>' +
            '<span id="profile-info-status" style="font-size:0.9rem; min-height:16px;"></span>' +
        '</div>' +
        (eksik ? '<div style="margin-top:14px; padding:11px 14px; background:#FEF3E2; border:1px solid #F39C12; border-radius:10px; color:#B9770E; font-size:0.9rem;">⚠️ Telefon ve/veya cinsiyet bilginiz eksik ya da hatalı. Lütfen güncelleyip kaydedin.</div>' : '');

    /* OGRETMEN KODU + BEKLEYEN ISTEKLER artik Kisisel Bilgilerim'in ICINDE */
    var altCizgi = 'margin:22px 0 10px; padding-top:16px; border-top:1px dashed #E9EEF5; font-weight:700; color:#16A085; font-size:1.02rem;';
    var tKod = '';
    try { tKod = localStorage.getItem('teacher_static_code') || ''; } catch (e) { }
    kisisel += '<div style="' + altCizgi + '">🎫 Öğretmen Kodum</div>' +
        (tKod
            ? '<p style="margin:0 0 12px; color:#666; font-size:0.92rem;">Öğrencilerin bu kodla sana bağlanır (kayıt olurken ya da profillerindeki "Öğretmene Bağlan" bölümünden):</p>' +
              '<div style="display:inline-block; padding:12px 26px; background:#FFF8F2; border:2px dashed #E67E22; border-radius:12px;' +
              ' font-size:1.35rem; font-weight:800; letter-spacing:1.5px; color:#D84315; font-family:\'Nunito\', sans-serif;">' + behKacis(tKod) + '</div>'
            : '<p style="margin:0; color:#999;">Kod henüz oluşmadı — sınıf listen açıldığında otomatik oluşur.</p>');
    kisisel += '<div style="' + altCizgi + '">🔔 Bekleyen İstekler</div>' +
        '<p style="margin:0 0 12px; color:#666; font-size:0.92rem;">Hesabını sınıfına bağlamak isteyen öğrencilerin istekleri:</p>' +
        '<button type="button" onclick="llProfilIslem(\'istek\')" style="padding:11px 22px; border:none; border-radius:10px;' +
        ' background:#4facfe; color:#fff; font-weight:700; cursor:pointer; font-family:inherit;">İstekleri Gör</button>';

    /* HER ZAMAN KAPALI baslar (en altta) — uyari varsa acilinca gorunur */
    /* SITE ERISIM KILIDI — yalniz YONETICI gorur (kilit.js saglar) */
    var kilitAkordiyon = (appState.userRole === 'admin' && typeof window.kilitPanelHtml === 'function')
        ? llAkordiyon('tpKilit', '#7B241C', '<span>🔐 Site Erişim Kilidi</span>', window.kilitPanelHtml(), false)
        : '';
    var kisiselAkordiyon = llAkordiyon('tpKisisel', '#F39C12',
        '<span>👤 Kişisel Bilgilerim</span>' + llRozetHtml('Öğretmen') +
        (eksik ? '<span style="font-size:0.75rem; font-weight:600; background:#FEF3E2; color:#B9770E; padding:3px 10px; border-radius:20px;">⚠️ eksik bilgi</span>' : ''),
        kisisel, false);

    /* --- VELI & DURUM TARAMASI ---
       Eskiden sinif seridinde ayri bir sekmeydi (#tab10). Artik profilde,
       "Kisisel Bilgilerim"in hemen ALTINDA. Icerik akordiyon ilk acildiginda
       renderTarama() ile doldurulur (tembel cizim: kapaliyken tablo kurulmaz). */
    var taramaIc =
        '<div id="tpTaramaKutu">' +
            '<p class="tarama-aciklama">Tüm seviyelerdeki bütün sınıflar taranır. Bir ölçüt seçin; uyan öğrenciler liste hâlinde çıkar.</p>' +
            '<input type="search" class="tarama-arama" placeholder="İsim, sınıf, seviye veya meslek ara…"' +
            ' value="' + behKacis(window.taramaAramaHam || '') + '" oninput="taramaAramaDegisti(this)">' +
            '<div id="taramaCipler" class="tarama-cipler"></div>' +
            '<div id="taramaOzet" class="tarama-ozet"></div>' +
            '<div id="taramaSonuc"></div>' +
        '</div>';
    /* Profil arada bir kendini yeniden cizer (tpTazele / veri yenilenmesi).
       Tarama acikken bu, akordiyonu kapatip sonuclari silmesin. */
    var taramaAcikti = false;
    try { var _tv = document.getElementById('tpTarama'); taramaAcikti = !!(_tv && _tv.open); } catch (e) { }
    var taramaAkordiyon = llAkordiyon('tpTarama', '#34495e',
        '<span>🔎 Veli &amp; Durum Taraması</span>' + llRozetHtml('tüm sınıflar'), taramaIc, taramaAcikti);

    /* Tatil takvimi akordiyonu (dogrudan gomulu icerik) */
    var tatilIc = llTatilIcerikHtml();
    if (!tatilIc) {
        tatilIc = '<button type="button" onclick="llProfilIslem(\'tatil\')" style="padding:11px 22px; border:none;' +
            ' border-radius:10px; background:#9b59b6; color:#fff; font-weight:700; cursor:pointer; font-family:inherit;">Tatilleri Aç</button>';
    }
    var tatilAkordiyon = llAkordiyon('tpTatil', '#9b59b6', '<span>🏖 Tatiller</span>', tatilIc, false);

    var html = '';

    /* ============ BU DÖNEM: EMEĞİN ÖZETİ (08.10.2026) =================
       Öğretmen: "siteyi ne kadar kullandıklarını görmeleri önemli olabilir."
       Kasıtlı olarak SAYAÇ gibi değil, ÖZET gibi duruyor: önce sınıf ve
       öğrenci, sonra süre. Amaç "şu kadar tükettin" demek değil, dönem
       içinde biriken emeği bir arada göstermek.
       Veri: sınıf/öğrenci yereldeki data'dan, süre giriş sırasında okunan
       kullanicilar/{uid}.kullanim alanından (ek sorgu yok). Bu oturumda
       sayılan süre ayrıca yazılır — buluttaki toplam girişte donmuş olur. */
    html += llDonemKarti();

    /* --- BILDIRIM: ogrenci gorev tamamlayinca profilin tepesinde serit --- */
    /* «Sitede yenilikler» şeridi profilden kaldırıldı (03.12.2026): öğretmen yenilikleri ana ekrandaki
       «Sınıfta Yeni»den görüyor, profilde ayrıca bildirime gerek yok. */

    var yb = window._gvYeniSonuc;
    if (yb && ((yb.n || 0) + (yb.etk || 0)) > 0) {
        var sonYazi = '';
        if (yb.son) {
            /* Ogrenci ISMI one cikar (ad varsa; yoksa e-posta) */
            var kisi = yb.son.ad || yb.son.email || '';
            sonYazi = ' Son: <b>' + behKacis(yb.son.baslik || yb.son.oyun || 'Görev') + '</b>' +
                (kisi ? ' — <b style="color:#1E8449;">' + behKacis(kisi) + '</b>' : '') +
                (yb.son.yuzde != null ? ' (%' + behKacis(yb.son.yuzde) + ')' : '') + '.';
        }
        var parcalar = [];
        if (yb.n) parcalar.push(yb.n + ' görev tamamlandı');
        if (yb.etk) parcalar.push(yb.etk + ' yeni etkinlik');
        /* Serit TIKLANABILIR: ilgili ogrencinin sinifinin Etkinlikler
           sekmesine goturur (llBildirimGit). Gordum tusu ayrica durur. */
        html += '<div id="tpBildirim" class="glass-card" onclick="llBildirimGit()" title="Sınıfın Etkinlikler sekmesine git"' +
            ' style="margin-bottom:25px; border-left:5px solid #27AE60;' +
            ' display:flex; align-items:center; gap:14px; flex-wrap:wrap; cursor:pointer;">' +
            '<span style="display:inline-flex; width:40px; height:40px; border-radius:50%; background:#E8F8F0;' +
            ' align-items:center; justify-content:center; font-size:1.35rem; flex:none;">🔔</span>' +
            '<span style="flex:1; min-width:220px; color:#5A4034;"><b style="color:#1E8449;">' + parcalar.join(' · ') + '!</b>' + sonYazi +
            ' <small style="color:#8B6A57;">Tıkla: öğrencinin sınıfında Etkinlikler açılır.</small></span>' +
            '<button type="button" onclick="event.stopPropagation(); llProfilIslem(\'sonucGoruldu\')" style="padding:10px 18px; border:none;' +
            ' border-radius:10px; background:#27AE60; color:#fff; font-weight:700; cursor:pointer; font-family:inherit;">Gördüm</button>' +
            '</div>';
    }

    /* --- 2. KURUMLARIM & SINIFLARIM --- */
    /* ONEMLI: data, listelerim.js icinde "let" ile tanimli oldugundan
       window.data YOKTUR — cipla isimle erisilmeli. Ayrica profil,
       Listelerim hic acilmadan geldiyse bulut verisini ceken
       initListelerim BIR KEZ tetiklenir ve profil tazelenir. */
    if (!window._llProfilInit) {
        window._llProfilInit = 1;
        try { if (typeof initListelerim === 'function') initListelerim(); } catch (e) { }
        setTimeout(function () {
            try {
                var akt = document.activeElement;
                var s2 = document.getElementById('student-profile-section');
                if (akt && s2 && s2.contains(akt) && (akt.tagName === 'INPUT' || akt.tagName === 'SELECT')) return;
                renderTeacherProfile();
            } catch (e) { }
        }, 1600);
    }
    if (typeof data === 'undefined' || !data || !data.levels) {
        deneme = deneme || 0;
        /* PROFİLDE SINIF/KURUM BÖLÜMÜ YOK (05.10.2026) — öğretmen:
           "oradan sınıflarım ve kurumlarım başlığı hiç olmayacak".
           Önce akordiyonu kaldırıp yerine tek satırlık yönlendirme
           bırakmıştım; o satır da kaldırıldı. Sınıf/kurum yalnız
           başlıktaki okul simgesinde (llOkulPopupAc). */
        sec.innerHTML = html + tatilAkordiyon + kisiselAkordiyon + kilitAkordiyon;
        if (deneme < 10) setTimeout(function () { renderTeacherProfile(deneme + 1); }, 700);
        return;
    }
    /* ==================================================================
       KURUMLARIM & SINIFLARIM — OKUL BINASI TASARIMI
       Her kurum bir okul binasi olarak cizilir: her SEVIYE bir KAT,
       her SINIF o katin KAPISI (koridor). Animasyonlu ikon SADECE kat
       (seviye) basliginda durur — sinif kapilarinda ikon yok.
       "Listeyi Duzenle" tusu EN USTTE; duzenleme islemleri (kat ekle,
       koridordaki + ile sinif ekle, seviye ayarlari, silme) yalnizca
       duzenleme modunda binanin uzerinde belirir. Duzenleme modunda bir
       sinif kapisina tiklaninca BUYUK TUSLU POPUP acilir.
       ================================================================== */
    var kurumlar = data.kurumlar || {};
    var levelIds = data.levelOrder || Object.keys(data.levels);
    var duzen = !!window.llProfilDuzen;   /* duzenleme modu acik mi? */
    if (!duzen) window._tpYeniKat = null; /* duzenleme bitince taslak kat gider */
    var gruplar = {};
    levelIds.forEach(function (lId) {
        var lvl = data.levels[lId]; if (!lvl) return;
        var g = (lvl.kurumId && kurumlar[lvl.kurumId]) ? lvl.kurumId : '';
        (gruplar[g] = gruplar[g] || []).push(lId);
    });
    /* kucuk islem tusu (duzenleme modunda gorunur) */
    var mTus = function (ikon, baslik, tik, acikTema) {
        return '<button type="button" class="okul-mtus' + (acikTema ? ' acik' : '') +
            '" title="' + baslik + '" onclick="' + tik + '">' + ikon + '</button>';
    };
    var sinifToplam = 0;

    /* --- bir KAT (seviye) --- */
    var katYap = function (lId) {
        var lvl = data.levels[lId];
        if (!lvl) return '';
        var kapilar = '';
        var cIds = lvl.classes ? Object.keys(lvl.classes) : [];
        cIds.forEach(function (cId) {
            sinifToplam++;
            var tik = duzen ? 'tpSinifPopupAc(\'' + lId + '\',\'' + cId + '\')'
                            : 'llProfilSinifSec(\'' + lId + '\',\'' + cId + '\')';
            kapilar += '<button type="button" class="okul-kapi" onclick="' + tik + '">' +
                behKacis(lvl.classes[cId].name) + '</button>';
        });
        if (!kapilar && !duzen) kapilar = '<span class="okul-bos">sınıf yok</span>';
        /* koridordaki + : seviye adi varsa duzenleme boyunca HEP gorunur */
        if (duzen) kapilar += '<button type="button" class="okul-kapi okul-ekle" title="Bu seviyeye sınıf ekle"' +
            ' onclick="addClass(\'' + lId + '\'); tpTazele();">+</button>';
        var tuslar = duzen
            ? '<span class="okul-kat-tus">' +
              '<button type="button" class="okul-mtus okul-ayar-tus"' +
              ' title="Seviye ayarları — ders, ağırlık, kura ve davranış başlıkları (seviyedeki tüm sınıflara işler)"' +
              ' onclick="openLvlConfig(\'' + lId + '\')">' + llIcon('disli') + '<span>Ayarlar</span></button>' +
              mTus('✏️', 'Seviye ismini değiştir', 'editLevelName(\'' + lId + '\'); tpTazele();') +
              mTus('🗄', 'Seviyeyi arşivle', 'seviyeArsivle(\'' + lId + '\'); tpTazele();') +
              mTus('🗑', 'Seviyeyi sil', 'deleteLevel(\'' + lId + '\'); tpTazele();') + '</span>'
            : '';
        /* animasyonlu ikon SADECE burada — seviye (kat) basliginda */
        /* SIRA: [seviye ismi] [seviye ayarlari vb. tuslar] [sinif kapilari]
           Tuslar eskiden satirin en sagindaydi (kapilardan sonra); ayarlarin
           hangi seviyeye ait oldugu uzak kaliyordu. Artik ismin hemen yaninda.
           duzen sinifi: duzenleme modunda isim sutunu icerigi kadar daralir,
           tuslar isme yapisir. */
        return '<div class="okul-kat' + (duzen ? ' duzen' : '') + '"><span class="okul-kat-ad" title="' + behKacis(lvl.name) + '">' +
            llIcon('sinif') + '<span class="okul-kat-yazi">' + behKacis(lvl.name) + '</span></span>' +
            tuslar +
            '<span class="okul-kapilar">' + kapilar + '</span></div>';
    };

    /* --- taslak kat: "Seviye Ekle" basilinca binaya eklenen bos kat --- */
    var taslakKat = function (kId) {
        return '<div class="okul-kat okul-kat-yeni">' +
            '<span class="okul-kat-ad">' + llIcon('sinif') +
            '<input type="text" id="tpKatAd" class="okul-kat-input" placeholder="Seviye adı (örn. 10. Sınıflar)"' +
            ' onkeydown="if(event.key===\'Enter\'){event.preventDefault();tpKatOnayla(\'' + kId + '\');}' +
            'else if(event.key===\'Escape\'){tpKatIptal();}"></span>' +
            '<span class="okul-kapilar">' +
            '<button type="button" class="okul-kapi okul-onay" onclick="tpKatOnayla(\'' + kId + '\')">✓ Ekle</button>' +
            '<button type="button" class="okul-kapi okul-iptal" onclick="tpKatIptal()">✕</button>' +
            '</span></div>';
    };

    /* --- bir BINA (kurum) --- */
    var binaYap = function (kId, ad, uyeler, genelMi) {
        var toplamSinif = 0;
        uyeler.forEach(function (lId) { toplamSinif += Object.keys((data.levels[lId] && data.levels[lId].classes) || {}).length; });
        var buyuk = (uyeler.length >= 4 || toplamSinif >= 10) ? ' buyuk' : '';
        var katlar = '';
        uyeler.forEach(function (lId) { katlar += katYap(lId); });
        if (duzen && window._tpYeniKat === (kId || 'GENEL')) katlar += taslakKat(kId || 'GENEL');
        if (!katlar) katlar = '<div class="okul-kat"><span class="okul-bos">Bu kurumda henüz seviye yok</span></div>';
        var pencere = '<svg class="okul-pencere" viewBox="0 0 20 16" aria-hidden="true" focusable="false">' +
            '<rect x="0.6" y="0.6" width="18.8" height="14.8" rx="2" fill="#CFE7F5" stroke="#8FB8D4" stroke-width="1.2"/>' +
            '<path d="M10 1.2v13.6M1.2 8h17.6" stroke="#8FB8D4" stroke-width="1.1"/></svg>';
        /* duzenleme modunda tabelanin uzerinde kurum islemleri */
        var kurumTus = (duzen && !genelMi)
            ? '<span class="okul-kurum-tus">' +
              mTus('✏️', 'Kurum adını değiştir', 'kurumAdDegistir(\'' + kId + '\'); tpTazele();', true) +
              mTus('🗄', 'Tüm okulu arşivle', 'kurumArsivle(\'' + kId + '\'); tpTazele();', true) +
              mTus('🗑', 'Kurumu sil (seviyeler Genel\\\'e taşınır)', 'kurumSil(\'' + kId + '\'); tpTazele();', true) +
              '</span>'
            : '';
        /* "Seviye Ekle" = binaya KAT ekler */
        var katEkleTus = duzen
            ? '<button type="button" class="okul-kat-ekle" onclick="tpKatAc(\'' + (kId || 'GENEL') + '\')">' +
              '🧱 Seviye (kat) Ekle</button>'
            : '';
        return '<div class="okul-bina' + (genelMi ? ' genel' : '') + buyuk + '" data-kurum="' + behKacis(kId || 'GENEL') + '">' +
            '<svg class="okul-bayrak" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
                '<line x1="12" y1="2.4" x2="12" y2="11" stroke="#7f8c8d" stroke-width="1.6"/>' +
                '<path class="li-bayrakcik" d="M12.6 2.8h7l-1.7 2.5 1.7 2.5h-7z" fill="#e74c3c"/></svg>' +
            '<svg class="okul-cati" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
                '<path d="M50 0 L98 18 H2 Z" fill="' + (genelMi ? '#78909C' : '#C0392B') + '"/>' +
                '<path d="M50 0 L98 18 H88 L50 3.6 L12 18 H2 Z" fill="rgba(255,255,255,.14)"/></svg>' +
            '<div class="okul-sacak"></div>' +
            '<div class="okul-tabela"><svg class="okul-kep" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
                '<path d="M2 9.4L12 4.6l10 4.8-10 4.8z" fill="#F1C40F"/>' +
                '<path d="M6.4 12.4v3.4c0 1.5 2.6 2.8 5.6 2.8s5.6-1.3 5.6-2.8v-3.4L12 15.2z" fill="#F7DC6F"/>' +
                '<path d="M20.6 10.2v4.6" stroke="#F1C40F" stroke-width="1.3" stroke-linecap="round"/></svg>' +
                '<span>' + behKacis(ad) + '</span>' + kurumTus + '</div>' +
            '<div class="okul-govde">' + katlar + '</div>' +
            (katEkleTus ? '<div class="okul-katbar">' + katEkleTus + '</div>' : '') +
            '<div class="okul-giris">' + pencere +
                '<svg class="okul-kapi-svg" viewBox="0 0 40 32" aria-hidden="true" focusable="false">' +
                    '<path d="M3 32V13a17 13 0 0 1 34 0v19z" fill="#6B4A38"/>' +
                    '<path d="M12.5 9.6a7.5 6 0 0 1 15 0v1.8h-15z" fill="#CFE7F5" stroke="#5D4037" stroke-width="1"/>' +
                    '<rect x="7.6" y="13.4" width="11" height="18.6" rx="1.6" fill="#8B5E3C" stroke="#5D4037" stroke-width="1"/>' +
                    '<rect x="21.4" y="13.4" width="11" height="18.6" rx="1.6" fill="#8B5E3C" stroke="#5D4037" stroke-width="1"/>' +
                    '<circle cx="16.4" cy="23" r="1.2" fill="#F1C40F"/><circle cx="23.6" cy="23" r="1.2" fill="#F1C40F"/></svg>' +
                pencere + '</div>' +
            '<div class="okul-taban"></div>' +
        '</div>';
    };

    /* --- UST CUBUK: Listeyi Duzenle / Bitir + Arsiv + Kurum Ekle --- */
    var agac = '<div class="tp-arac">' +
        '<button type="button" class="tp-duzen' + (duzen ? ' bitir' : '') + '" onclick="llProfilDuzenle()">' +
        (duzen ? '✔ Düzenlemeyi Bitir' : '🛠 Listeyi Düzenle') + '</button>' +
        (duzen ? '<button type="button" class="tp-kurum" onclick="llProfilIslem(\'kurum\'); tpTazele();">🏫 Kurum Ekle</button>' : '') +
        '<button type="button" class="tp-arsiv" onclick="llProfilIslem(\'arsiv\')">🗄 Arşiv</button>' +
        '</div>' +
        (duzen ? '<p class="tp-ipucu">Düzenleme açık: kata <b>+</b> ile sınıf ekleyebilir, bir sınıfa tıklayarak' +
                 ' isim değiştirme / arşivleme / silme penceresini açabilirsiniz.</p>' : '');

    var binalar = '';
    Object.keys(kurumlar).forEach(function (kId) {
        binalar += binaYap(kId, kurumlar[kId].name, gruplar[kId] || [], false);
    });
    if (gruplar[''] || (duzen && window._tpYeniKat === 'GENEL') || !Object.keys(kurumlar).length) {
        binalar += binaYap('', 'Genel', gruplar[''] || [], true);
    }
    agac += '<div id="tpOkullar">' + binalar + '</div>';

    /* PROFİLDE SINIF/KURUM BÖLÜMÜ YOK (05.10.2026) — öğretmen:
       "öğretmenler kurum ve sınıflarına profilden değil header'daki okul
       svg'sinden ulaşabilsin" → "oradan sınıflarım ve kurumlarım başlığı
       hiç olmayacak". Ağaç (agac) yukarıda hâlâ kuruluyor ama profile
       BASILMIYOR; aynı içerik başlıktaki okul simgesinin penceresinde.
       Hesabı sökmedim: sinifToplam gibi değişkenler aşağıda da kullanılıyor. */

    /* SIRALAMA: Kurumlarim & Siniflarim -> Tatiller -> Kisisel Bilgilerim ->
       Veli & Durum Taramasi (Kisisel Bilgilerim'in ALTINDA) -> Yonetim kilidi */
    /* VELİ BİLGİLERİ KALDIRILDI (10.12.2026) — yönetici: "veli bilgileri kısmına baksana … siteden silelim, bu kadar özel bilgilere gerek yok": Veli & Durum Taraması profilde çizilmez. */
    sec.innerHTML = html + tatilAkordiyon + kisiselAkordiyon + kilitAkordiyon;

    /* Tarama tablosu ancak akordiyon acilinca cizilir (yuzlerce ogrencide
       kapali dururken bosuna DOM kurmasin). */
    try {
        var _td = document.getElementById('tpTarama');
        if (_td) {
            _td.addEventListener('toggle', function () { if (_td.open) renderTarama(); });
            if (_td.open) renderTarama();
        }
    } catch (e) { }
}

/* Veli & Durum taramasini dogrudan acar: profile gecer, akordiyonu acar,
   ekrani oraya kaydirir. Eski switchTab(10) cagrilari da buraya duser. */
function llTaramaAc() {
    return;                                   /* VELİ BİLGİLERİ KALDIRILDI (10.12.2026) — yönetici: "veli bilgileri kısmına baksana … siteden silelim, bu kadar özel bilgilere gerek yok" */
    try {
        if (typeof changeView === 'function' &&
            !(window.appState && appState.currentView === 'student-profile-section')) {
            changeView('student-profile-section');
        }
    } catch (e) { }
    setTimeout(function () {
        var d = document.getElementById('tpTarama');
        if (!d) { try { renderTeacherProfile(); } catch (e) { } d = document.getElementById('tpTarama'); }
        if (!d) return;
        d.setAttribute('open', '');
        try { renderTarama(); } catch (e) { }
        try { d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
    }, 240);
}
window.llTaramaAc = llTaramaAc;
/* ======================================================================
   PROFIL OKUL BINASI — YARDIMCI ISLEVLER
   tpTazele      : bir islemden sonra profili yeniden cizer (prompt/onay
                   pencereleri asenkron kapandigi icin kisa gecikmeli).
   tpKatAc       : "Seviye (kat) Ekle" — binaya bos bir KAT ve isim alani
                   koyar (henuz veriye yazmaz).
   tpKatOnayla   : isim yazilinca seviyeyi gercekten olusturur.
   tpSinifPopupAc: duzenleme modunda sinif kapisina tiklaninca BUYUK
                   tuslu islem penceresi (isim degistir / arsivle / sil).
   ====================================================================== */
function tpTazele(gecikme) {
    setTimeout(function () {
        try {
            var akt = document.activeElement, s = document.getElementById('student-profile-section');
            if (akt && s && s.contains(akt) && akt.tagName === 'INPUT') return;
            renderTeacherProfile();
        } catch (e) { }
    }, gecikme || 260);
}
function tpKatAc(kId) {
    window._tpYeniKat = kId || 'GENEL';
    try { renderTeacherProfile(); } catch (e) { }
    setTimeout(function () { var i = document.getElementById('tpKatAd'); if (i) i.focus(); }, 60);
}
function tpKatIptal() {
    window._tpYeniKat = null;
    try { renderTeacherProfile(); } catch (e) { }
}
function tpKatOnayla(kId) {
    var i = document.getElementById('tpKatAd');
    var ad = i ? String(i.value || '').trim() : '';
    if (!ad) { if (i) i.focus(); return; }
    /* 21.10.2026: yazılan 5–10 (ve şube) tanınır — llSeviyeKur */
    window._tpYeniKat = null;
    try { llSeviyeKur(kId || 'GENEL', ad); } catch (e) { }
    try { renderTeacherProfile(); } catch (e) { }
}
function tpSinifPopupKapat() {
    var k = document.getElementById('tpSinifPopup');
    if (k) k.remove();
    if (window._tpSinifEsc) { document.removeEventListener('keydown', window._tpSinifEsc); window._tpSinifEsc = null; }
}
function tpSinifPopupAc(lId, cId) {
    tpSinifPopupKapat();
    var lvl = data.levels && data.levels[lId];
    var cls = lvl && lvl.classes && lvl.classes[cId];
    if (!cls) return;
    var tus = function (ikon, yazi, alt, tik, sinif) {
        return '<button type="button" class="tps-tus ' + sinif + '" onclick="tpSinifPopupKapat(); ' + tik + '">' +
            '<span class="tps-ikon">' + ikon + '</span><span class="tps-yazi"><b>' + yazi + '</b>' +
            '<small>' + alt + '</small></span></button>';
    };
    var k = document.createElement('div');
    k.id = 'tpSinifPopup';
    k.innerHTML = '<div class="tps-panel">' +
        '<div class="tps-baslik"><strong>🚪 ' + behKacis(cls.name) + '</strong>' +
        '<button type="button" class="tps-kapat" title="Kapat" onclick="tpSinifPopupKapat()">&times;</button></div>' +
        '<div class="tps-govde">' +
        tus('📂', 'Sınıfı Aç', 'Listelerim\'de bu sınıfa git', 'llProfilSinifSec(\'' + lId + '\',\'' + cId + '\')', 'ac') +
        tus('✏️', 'İsmi Değiştir', 'Sınıfın adını güncelle', 'editClassName(\'' + lId + '\',\'' + cId + '\'); tpTazele();', 'ad') +
        tus('🗄', 'Arşivle', 'Silmeden sakla, sonra geri yükle', 'sinifArsivle(\'' + lId + '\',\'' + cId + '\'); tpTazele(700);', 'ars') +
        tus('🗑', 'Sınıfı Sil', 'Kalıcı olarak kaldır', 'deleteClass(\'' + lId + '\',\'' + cId + '\'); tpTazele(700);', 'sil') +
        '</div></div>';
    k.addEventListener('click', function (e) { if (e.target === k) tpSinifPopupKapat(); });
    document.body.appendChild(k);
    window._tpSinifEsc = function (e) { if (e.key === 'Escape') tpSinifPopupKapat(); };
    document.addEventListener('keydown', window._tpSinifEsc);
}
window.tpTazele = tpTazele;
window.tpKatAc = tpKatAc;
window.tpKatIptal = tpKatIptal;
window.tpKatOnayla = tpKatOnayla;
window.tpSinifPopupAc = tpSinifPopupAc;
window.tpSinifPopupKapat = tpSinifPopupKapat;

/* Profildeki sinif kutusuna tiklaninca: Listelerim acilir + o sinif secilir. */
function llProfilSinifSec(lId, cId) {
    if (window.KidefSekme && KidefSekme.sinifAc) { KidefSekme.sinifAc(lId, cId); return; }
    try { if (typeof window.openListelerim === 'function') window.openListelerim(); } catch (e) { }
    setTimeout(function () { try { selectClass(lId, cId); } catch (e) { } }, 160);
}
/* Liste yonetimi: ESKI gorunume gitmez — profildeki agacin uzerinde
   DUZENLEME MODUNU acar/kapatir (ekle/sil/arsiv/ayar tuslari belirir). */
function llProfilDuzenle() {
    window.llProfilDuzen = !window.llProfilDuzen;
    try { renderTeacherProfile(); } catch (e) { }
    /* duzenleme tuslari gorunsun diye kategori acik kalsin */
    try { var d = document.getElementById('tpSiniflar'); if (d) d.setAttribute('open', ''); } catch (e) { }
}
function llProfilIslem(t) {
    try {
        if (t === 'istek' && window.OH && OH.istekPaneliAc) OH.istekPaneliAc();
        else if (t === 'tatil' && typeof openTatiller === 'function') openTatiller();
        else if (t === 'kurum' && typeof addKurum === 'function') addKurum();
        else if (t === 'arsiv' && typeof arsivAc === 'function') arsivAc();
        else if (t === 'sonucGoruldu') {
            if (window.GV && GV.sonucGoruldu) GV.sonucGoruldu();
            else window._gvYeniSonuc = { n: 0, son: null };
            setTimeout(function () { try { renderTeacherProfile(); } catch (e) { } }, 60);
        }
    } catch (e) { }
    if (t === 'kurum') setTimeout(function () { try { renderTeacherProfile(); } catch (e) { } }, 900);
}
/* Tatil takvimini (tatilModal'in ic paneli) akordiyona GOMMEK icin kopyalar:
   kapat (x) tusu ve pencere kabuk stilleri soyulur; pencere baska yerlerden
   acilmaya devam edebilsin diye TASIMAK yerine KLONLANIR. */
function llTatilIcerikHtml() {
    try {
        var modal = document.getElementById('tatilModal');
        if (!modal || !modal.firstElementChild) return '';
        var klon = modal.firstElementChild.cloneNode(true);
        klon.querySelectorAll('button').forEach(function (b) {
            var oc = b.getAttribute('onclick') || '';
            if (oc.indexOf('tatilModal') >= 0) b.remove();
        });
        klon.removeAttribute('style');
        return klon.innerHTML;
    } catch (e) { return ''; }
}

/* ======================================================================
   ODEV EKLE ONERILERI — Seviye Ayarlari'nda "+ Odev Ekle" basilinca
   tanimli oyun/etkinlik gorevleri (GV.OYUNLAR) oneri olarak listelenir;
   biri secilirse odev o adla eklenir, "Bos Odev" ile eski davranis surer.
   ====================================================================== */
function llOdevOneriAc() {
    var eski = document.getElementById('llOdevOneri');
    if (eski) eski.remove();
    var oyunlar = (window.GV && GV.OYUNLAR && GV.OYUNLAR.length) ? GV.OYUNLAR : [];
    /* SURE TAKIPLI icerikler (puan uretmez) performans odevi onerisi OLMAZ */
    oyunlar = oyunlar.filter(function (o) { return (o.tur || 'puan') !== 'sure'; });
    if (!oyunlar.length) { addConfigRow('hw'); return; }   /* katalog yoksa eski davranis */
    var k = document.createElement('div');
    k.id = 'llOdevOneri';
    k.setAttribute('style', 'position:fixed; inset:0; z-index:1000001; background:rgba(0,0,0,.45);' +
        ' backdrop-filter:blur(3px); display:flex; align-items:center; justify-content:center; padding:16px;');
    var ic = '';
    oyunlar.forEach(function (o) {
        ic += '<button type="button" onclick="llOdevOneriSec(\'' + String(o.ad).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + '\')"' +
            ' style="display:flex; align-items:center; gap:9px; width:100%; text-align:left; margin:0 0 8px;' +
            ' padding:11px 14px; border:1px solid #F0DACA; border-radius:10px; background:#FFF8F2; color:#B34700;' +
            ' font-family:inherit; font-weight:700; font-size:.95rem; cursor:pointer;">🎮 ' + behKacis(o.ad) + '</button>';
    });
    ic += '<button type="button" onclick="llOdevOneriSec(null)"' +
        ' style="display:flex; align-items:center; gap:9px; width:100%; text-align:left; padding:11px 14px;' +
        ' border:1px dashed #CBD3D9; border-radius:10px; background:#F8F9FA; color:#5f6f74;' +
        ' font-family:inherit; font-weight:700; font-size:.95rem; cursor:pointer;">✏️ Boş Ödev (ismini kendim yazayım)</button>';
    k.innerHTML = '<div style="background:#fff; width:100%; max-width:440px; max-height:82vh; border-radius:16px;' +
        ' overflow:hidden; display:flex; flex-direction:column; box-shadow:0 18px 46px rgba(0,0,0,.35);">' +
        '<div style="background:linear-gradient(135deg,#F39C12 0%,#E67E22 48%,#D84315 100%); color:#fff; padding:12px 16px;' +
        ' display:flex; justify-content:space-between; align-items:center; font-family:\'Marhey\',sans-serif;">' +
        '<strong>Ödev Ekle</strong>' +
        '<span onclick="document.getElementById(\'llOdevOneri\').remove()" style="cursor:pointer; font-size:24px; line-height:1;">&times;</span></div>' +
        '<div style="padding:14px; overflow-y:auto;">' +
        '<p style="margin:0 0 10px; font-size:.85rem; color:#7f8c8d;">Tanımlı oyun/etkinlik görevlerinden birini seç ya da boş ödev ekle:</p>' +
        ic + '</div></div>';
    k.addEventListener('click', function (e) { if (e.target === k) k.remove(); });
    document.body.appendChild(k);
}
function llOdevOneriSec(ad) {
    var k = document.getElementById('llOdevOneri');
    if (k) k.remove();
    addConfigRowWithData('hw', ad || '', 0);   // seçilen ödev adı korunur
    llHwToplamGuncelle();                        // yeni ödevle toplam 100'ü aşıyor/eksiliyor → uyar
}
window.llOdevOneriAc = llOdevOneriAc;
window.llOdevOneriSec = llOdevOneriSec;

/* ======================================================================
   TAM EKRAN — sinif gorunumu tam ekranda yasar.
   Sinif acilinca otomatik girilir; ← geri tusu once tam ekrandan cikar.
   Cubuktaki ⛶ tusu elle ac/kapa yapar.
   ====================================================================== */
function llTamEkranAc() {
    try {
        if (document.fullscreenElement || document.webkitFullscreenElement) return;
        var el = document.documentElement;
        if (el.requestFullscreen) { var p = el.requestFullscreen(); if (p && p.catch) p.catch(function () { }); }
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    } catch (e) { }
}
function llTamEkranKapat() {
    try {
        if (document.fullscreenElement && document.exitFullscreen) { var p = document.exitFullscreen(); if (p && p.catch) p.catch(function () { }); }
        else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch (e) { }
}
function llTamEkranDegistir() {
    if (document.fullscreenElement || document.webkitFullscreenElement) llTamEkranKapat();
    else llTamEkranAc();
}
window.llTamEkranAc = llTamEkranAc;
window.llTamEkranKapat = llTamEkranKapat;
window.llTamEkranDegistir = llTamEkranDegistir;

/* ESKI GERI TUSU (sekme cubugunun basindaki ←) — ARTIK EKRANDA YOK.
   (05.10.2026 — öğretmen: "geri tuşuna basınca profile gitmesin" →
   "hatta geri tuşu olmasın".)
   Eskiden tam ekrandan çıkıp PROFİLDEKİ "Kurumlarım & Sınıflarım"
   bölümüne dönüyordu; o bölüm profilden kaldırılınca döneceği yer
   kalmadı, geriye yalnız "profile atma" davranışı kaldı.
   İŞLEV SİLİNMEDİ ama artık profile GÖTÜRMÜYOR: tarayıcısında eski
   index.html önbellekte kalmış bir öğretmen o tuşa basarsa profile
   düşmesin, doğru yere — okul penceresine — gitsin. */
function llProfilDon() {
    try { llTamEkranKapat(); } catch (e) { }
    try { if (typeof llOkulPopupAc === 'function') llOkulPopupAc(); } catch (e) { }
}
window.llProfilDon = llProfilDon;

window.renderTeacherProfile = renderTeacherProfile;
window.llProfilSinifSec = llProfilSinifSec;
window.llProfilDuzenle = llProfilDuzenle;
window.llProfilIslem = llProfilIslem;

/* BILDIRIME TIKLAYINCA ILGILI YERE GIT: son sonucun ogrencisinin sinifi
   (ogrenciBaglari'ndan) bulunur; Listelerim acilir, o sinif secilir ve
   ETKINLIKLER sekmesine gecilir. Sinif bulunamazsa acik/son sinifla yetinilir.
   Gitmek "gordum" sayilir (serit ve yesil nokta soner). */
function llBildirimGit() {
    try { if (window.GV && GV.sonucGoruldu) GV.sonucGoruldu(); } catch (e) { }
    var son = (window._gvYeniSonuc || {}).son || null;
    var uid = son && son.ogrenciUid;
    var ac = function (lId, cId) {
        if (window.KidefSekme && KidefSekme.sinifAc) {
            var gec = function (w) { w.switchTab(11); };
            if (lId && cId) KidefSekme.sinifAc(lId, cId, gec); else KidefSekme.sonSinifAc(gec);
            return;
        }
        try { if (typeof changeView === 'function') changeView('listelerim-section'); } catch (e) { }
        try { if (typeof initListelerim === 'function' && (typeof data === 'undefined' || !data)) initListelerim(); } catch (e) { }
        var dene = 0;
        var tik = setInterval(function () {
            dene++;
            var hazir = (typeof data !== 'undefined') && data && data.levels;
            if ((hazir && (!lId || data.levels[lId])) || dene > 24) {
                clearInterval(tik);
                try {
                    if (lId && cId && hazir && data.levels[lId]) { selectClass(lId, cId); switchTab(11); }
                    else if (typeof curLId !== 'undefined' && curLId && curCId) { selectClass(curLId, curCId); switchTab(11); }
                } catch (e) { }
            }
        }, 250);
    };
    var D = null;
    try { D = (typeof db !== 'undefined' && db) ? db : ((typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) ? firebase.firestore() : null); } catch (e) { }
    if (uid && D) {
        /* Ogrencinin BU ogretmenle olan bagi okunur; ayni ogrenci baska
           ogretmenlere de bagli olabilir. Eski tek kimlikli kayit varsa
           ona dusulur. */
        var _ogt = '';
        try { _ogt = firebase.auth().currentUser.uid; } catch (e) { }
        var _oku = function (kimlik) { return D.collection('ogrenciBaglari').doc(kimlik).get(); };
        _oku(llBagKimlik(uid, _ogt)).then(function (doc) {
            if (doc && doc.exists) return doc;
            return _oku(uid);
        }).then(function (doc) {
            var v = (doc && doc.exists && doc.data()) || {};
            ac(v.lId || null, v.cId || null);
        }).catch(function () { ac(null, null); });
    } else ac(null, null);
}
window.llBildirimGit = llBildirimGit;

/* Sidebar her yeniden cizildiginde (ekleme/silme/arsiv sonrasi hep cizilir)
   profil goruntudeyse OGRETMEN PROFILI de tazelenir — boylece profildeki
   duzenlemelerin sonucu aninda gorunur. */
function llProfilSidebarSar() {
    if (typeof window.renderSidebar !== 'function' || window.renderSidebar._tp) return;
    var _rs = window.renderSidebar;
    var yeni = function () {
        var r = _rs.apply(this, arguments);
        try {
            if (window.appState && appState.currentView === 'student-profile-section' &&
                (appState.userRole === 'teacher' || appState.userRole === 'admin')) {
                clearTimeout(window._tpTazele);
                window._tpTazele = setTimeout(function () {
                    try {
                        var akt = document.activeElement;
                        var s2 = document.getElementById('student-profile-section');
                        if (akt && s2 && s2.contains(akt) &&
                            (akt.tagName === 'INPUT' || akt.tagName === 'SELECT' || akt.tagName === 'TEXTAREA')) return;
                        renderTeacherProfile();
                    } catch (e) { }
                }, 250);
            }
        } catch (e) { }
        return r;
    };
    yeni._tp = true;
    window.renderSidebar = yeni;
}
llProfilSidebarSar();

/* ======================================================================
   MOBIL CEKMECE DAVRANISI
   Dar ekranda sidebar sayfa akisindan cikip soldan kayan bir cekmeceye
   doner (listelerim.css bolum 12.4). Masaustunde eskisi gibi sabit acik
   kalir. Burada yalnizca "ne zaman kapali baslasin" karari verilir.
   ====================================================================== */
function llMobilMi() {
    try { return window.matchMedia('(max-width: 900px)').matches; }
    catch (e) { return (window.innerWidth || 1200) <= 900; }
}
/* Ekran genisligi degistiginde cekmeceyi dogru duruma getir. */
function llCekmeceUygula(zorla) {
    var r = (typeof llRootEl === 'function') ? llRootEl() : document.getElementById('ll-root');
    if (!r) return;
    var mobil = llMobilMi();
    if (mobil) {
        /* Mobilde varsayilan KAPALI; kullanici acmadiysa kapali kalsin. */
        if (zorla || r.dataset.llMod !== 'mobil') r.classList.add('sidebar-closed');
        r.dataset.llMod = 'mobil';
    } else {
        /* Masaustunde de VARSAYILAN KAPALI: ogretmen profile/listeye girince
           icerik tam gorunur; cekmece sol-alt menu tusuyla acilir. */
        if (zorla || r.dataset.llMod !== 'masaustu') r.classList.add('sidebar-closed');
        r.dataset.llMod = 'masaustu';
    }
}
/* Sinif secilince cekmece kapansin -> icerik hemen gorunur. */
function llCekmeceKapatMobil() {
    /* Cekmece artik masaustunde de icerigin USTUNDE yuzer: sinif secilince
       her genislikte kapatilir ki icerik gorunsun. */
    var r = (typeof llRootEl === 'function') ? llRootEl() : document.getElementById('ll-root');
    if (r) r.classList.add('sidebar-closed');
}
window.llCekmeceUygula = llCekmeceUygula;
window.llCekmeceKapatMobil = llCekmeceKapatMobil;
(function () {
    var _z = null;
    window.addEventListener('resize', function () {
        clearTimeout(_z);
        _z = setTimeout(function () { llCekmeceUygula(false); }, 180);
    });
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', function () { llCekmeceUygula(true); });
    else llCekmeceUygula(true);
})();

// Sınav/Ödev hesaplamasını ağırlıklara göre yapan fonksiyon
function renderResults() {
    let table = document.getElementById('resTable');
    if (!table || !curLId || !curCId) return;

    let lvl = data.levels[curLId];
    const rBeh = behAyar(curLId);
    const rEtki = !!(rBeh && rBeh.aktif && rBeh.ortEtki);
    donemSeritCiz(table, 'res');
    const ds = donemler(curLId);

    /* Bir ogrencinin BIR donemdeki agirlikli odev/sinav ortalamalari.
       Davranis etkisi odev ortalamasinin dogrudan icindedir. */
    const donemSkoru = (s, di) => {
        let hw = 0, ex = 0;
        const hn = donemNotlari(s, 'hw', di), en = donemNotlari(s, 'ex', di);
        lvl.config.hw.forEach((c, i) => { hw += (parseFloat(hn[i] || 0)) * (parseFloat(c.w || 0) / 100); });
        lvl.config.ex.forEach((c, i) => { ex += (parseFloat(en[i] || 0)) * (parseFloat(c.w || 0) / 100); });
        let etki = 0;
        if (rEtki) { const r = behOrtUygula(hw, rBeh, s); etki = r.etki; hw = r.son; }
        return { hw: hw, ex: ex, etki: etki };
    };
    const hwHucreYap = (p) => {
        const sinif = p.etki > 0 ? 'arti' : (p.etki < 0 ? 'eksi' : '');
        return `<td class="beh-ort-hucre ${sinif}" style="font-weight:bold;" title="Davranış etkisi ${p.etki >= 0 ? '+' : ''}${p.etki.toFixed(2)} dahildir">${p.hw.toFixed(2)}${p.etki ? `<span class="beh-ort-fark">${p.etki > 0 ? '+' : ''}${p.etki.toFixed(2)}</span>` : ''}</td>`;
    };

    if (resGenelAcik && ds.length > 1) {
        /* ---- GENEL (TUM DONEMLER): donem donem + genel ortalama ---- */
        table.innerHTML = `<tr><th>Öğrenci</th>${ds.map(ad => `<th>${behKacis(ad)} Ödev</th><th>${behKacis(ad)} Sınav</th>`).join('')}<th title="Dönem ödev ortalamalarının ortalaması">Genel Ödev</th><th title="Dönem sınav ortalamalarının ortalaması">Genel Sınav</th></tr>`;
        lvl.classes[curCId].students.forEach(s => {
            let hucreler = '', hwT = 0, exT = 0;
            ds.forEach((ad, di) => {
                const p = donemSkoru(s, di);
                hwT += p.hw; exT += p.ex;
                hucreler += hwHucreYap(p) + `<td style="font-weight:bold; color:var(--accent);">${p.ex.toFixed(2)}</td>`;
            });
            table.insertRow().innerHTML = `
                <td>${behKacis(s.name || '')}</td>
                ${hucreler}
                <td style="font-weight:bold; background:#EAF7F3;">${(hwT / ds.length).toFixed(2)}</td>
                <td style="font-weight:bold; color:var(--accent); background:#EAF7F3;">${(exT / ds.length).toFixed(2)}</td>
            `;
        });
        return;
    }

    /* ---- TEK DONEM ---- */
    const dnm = aktifDonem(curLId);
    table.innerHTML = `<tr><th>Öğrenci</th><th>Ödev Ort. (%100)</th><th>Sınav Ort. (%100)</th></tr>`;
    lvl.classes[curCId].students.forEach(s => {
        const p = donemSkoru(s, dnm);
        table.insertRow().innerHTML = `
            <td>${behKacis(s.name || '')}</td>
            ${hwHucreYap(p)}
            <td style="font-weight:bold; color:var(--accent);">${p.ex.toFixed(2)}</td>
        `;
    });
}
function addConfigRow(type, name = "", weight = 0) {
    const container = document.getElementById(type === "hw" ? "lvlHwList" : "lvlExList");
    if (!container) return;

    const row = document.createElement("div");
    row.style = "margin-bottom:8px; display:flex; gap:5px; align-items:center;";
    row.innerHTML = `
        <input type="text" class="${type}-n" value="${name}" placeholder="Ad" style="flex:2; padding:5px; border:1px solid #ddd; border-radius:4px;">
        <input type="number" class="${type}-w" value="${weight}" placeholder="%" style="flex:1; padding:5px; border:1px solid #ddd; border-radius:4px;">
        <button onclick="this.parentElement.remove()" style="background:#e74c3c; color:white; border:none; border-radius:4px; padding:5px 8px; cursor:pointer;">${llIcon('kapat')}</button>
    `;
    container.appendChild(row);
}

let mevcutMod = 'login'; // Varsayılan mod giriş

function llModuDegistir() {
    const title = document.getElementById('auth-title');
    const subTitle = document.querySelector('.auth-header-area p'); // Açıklama metnini seçer
    const btn = document.getElementById('auth-action-btn');
    const link = document.getElementById('auth-switch-link');
    const text = document.getElementById('auth-switch-text');
    const passLabel = document.getElementById('password-label');
    const rePassGroup = document.getElementById('re-password-group');
    const hata = document.getElementById('hata-mesaji');

    if (hata) hata.style.display = "none";

    if (mevcutMod === 'login') {
        // --- KAYIT OLMA MODUNA GEÇİŞ ---
        mevcutMod = 'signup';
        title.innerText = "Yeni Hesap Oluştur";
        if (subTitle) subTitle.innerText = "Verilerinizi senkronize etmek için kayıt olun."; // İSTEDİĞİN DEĞİŞİKLİK
        
        if (passLabel) passLabel.innerText = "Şifre Oluştur";
        if (rePassGroup) rePassGroup.style.display = "flex"; 
        
        btn.innerText = "Kayıt Ol";
        text.innerText = "Zaten hesabınız var mı?";
        link.innerText = "Giriş Yapın";
    } else {
        // --- GİRİŞ YAPMA MODUNA GEÇİŞ ---
        mevcutMod = 'login';
        title.innerText = "Öğretmen Girişi";
        if (subTitle) subTitle.innerText = "Verilerinizi senkronize etmek için giriş yapın.";
        
        if (passLabel) passLabel.innerText = "Şifre";
        if (rePassGroup) rePassGroup.style.display = "none";
        
        btn.innerText = "Giriş Yap";
        text.innerText = "Hesabınız yok mu?";
        link.innerText = "Kayıt Olun";
    }
}


async function llAuthIslemi() {
    const emailInput = document.getElementById('email').value.trim();
    const pass = document.getElementById('password').value;
    const rePass = document.getElementById('re-password') ? document.getElementById('re-password').value : ""; 
    const hata = document.getElementById('hata-mesaji');

    if (hata) hata.style.display = "none";

    // --- ÖĞRENCİ GİRİŞ KONTROLÜ ---
    if (currentRole === 'student') {
        const inputCode = emailInput.toUpperCase();
        if (!inputCode) {
            hata.innerText = "Lütfen giriş kodunu yazın.";
            hata.style.display = "block";
            return;
        }

        // KRİTİK YAMA: Eğer global 'data' boşsa, yerel hafızadan yükle
        if (!window.data || !window.data.levels) {
            const localData = localStorage.getItem('schoolData');
            if (localData) window.data = JSON.parse(localData);
        }

        let foundStudent = null;
        let coords = null;

        // Veri yapısı hala yoksa hata ver
        if (!window.data || !window.data.levels) {
            hata.innerText = "Sistem verileri yüklenemedi. Lütfen sayfayı yenileyin.";
            hata.style.display = "block";
            return;
        }

        // Tüm Seviyeleri ve Sınıfları Tara
        for (let lId in window.data.levels) {
            for (let cId in window.data.levels[lId].classes) {
                const students = window.data.levels[lId].classes[cId].students || [];
                const sIdx = students.findIndex(s => 
                    (s.loginCode || "").toString().trim().toUpperCase() === inputCode
                );

                if (sIdx !== -1) {
                    foundStudent = students[sIdx];
                    coords = { lId, cId, sIdx };
                    break;
                }
            }
            if (foundStudent) break;
        }

        if (foundStudent) {
            // Giriş bilgilerini kaydet
            localStorage.setItem('logged_student', JSON.stringify({ ...coords, name: foundStudent.name, role: 'student' }));
            
            alert("Hoş geldin, " + foundStudent.name);
            modalKapat();
            
            // Görünümü güncelle
            llRootEl().classList.add('logged-in');
            
            // Öğrenci panelini otomatik aç
            if (typeof switchView === "function") {
                switchView('student');
            }
            return;
        } else {
            hata.innerText = "Geçersiz giriş kodu!";
            hata.style.display = "block";
            return;
        }
    }

    // --- ÖĞRETMEN (FIREBASE) GİRİŞİ ---
    if (!emailInput || !pass) {
        hata.innerText = "Lütfen e-posta ve şifre giriniz.";
        hata.style.display = "block";
        return;
    }

    try {
        hata.style.display = "none";
        await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION);

        let userCredential;
        if (mevcutMod === 'login') {
            userCredential = await firebase.auth().signInWithEmailAndPassword(emailInput, pass);
            
            const doc = await db.collection("kullanicilar").doc(userCredential.user.uid).get();
            if (doc.exists && doc.data().teacherStaticCode) {
                localStorage.setItem('teacher_static_code', doc.data().teacherStaticCode);
            }
        } else {
            /* KAYIT KİPİ KALDIRILDI (04.10.2026).
               Buradaki eski kayıt yalnız e-posta + şifre alıyor, kullanıcı
               belgesine role/ad/telefon/meslek/cinsiyet ve öğretmen onayını
               YAZMIYORDU. Firestore kuralı rolsüz belgeyi reddettiği için
               Firebase hesabı açılıyor ama belge hiç oluşmuyordu — öğretmen
               sonraki girişte öğrenci görünüyor, bilgileri yok oluyordu.
               Kayıt tek yerden yapılır: hesap/auth.js → authIslemi, alanlar
               ve belge biçimi hesap/kayitalani.js'ten. */
            if (typeof window.authIslemi === 'function') { window.authIslemi(); return; }
            throw new Error("Kayıt bu ekrandan yapılmıyor. Lütfen ana sayfadaki «Kayıt Ol» penceresini kullan.");
        }
        
        modalKapat();
        llRootEl().classList.add('logged-in');
        
        // Öğretmen verilerini çek
        if (typeof verileriGetir === "function") {
            verileriGetir(userCredential.user.uid);
        }
    } catch (error) {
        hata.innerText = "Hata: " + error.message;
        hata.style.display = "block";
    }
}

// --- ENTER TUŞU ÖZELLİĞİ ---
document.addEventListener('keydown', function(event) {
    const modal = document.getElementById('login-modal');
    if (modal && modal.style.display !== 'none' && event.key === 'Enter') {
        if (event.target.tagName !== 'TEXTAREA') {
            event.preventDefault();
            // Sitenin gercek kimlik katmani auth.js'tir; varsa ONA yonlendir.
            if (typeof window.authIslemi === 'function') window.authIslemi();
            else llAuthIslemi();
        }
    }
});

function llTogglePassword(id) {
    const input = document.getElementById(id);
    if (input.type === "password") {
        input.type = "text";
    } else {
        input.type = "password";
    }
}


/* firebaseConfig kaldirildi - paylasilan firebase kullaniliyor */

// Firebase Config zaten sizde var...

/* listelerim kendi login onAuthStateChanged'i kaldirildi - index unified auth yonetiyor. Veri yukleme initListelerim() ile view acilinca yapilir. */

function verileriGetir(uid) {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.style.display = 'flex';

    // Sayfa yenilendiğinde eski ID'leri temizle ki taze veri yüklensin
    curLId = null; 
    curCId = null;

    db.collection("kullanicilar").doc(uid).get()
    .then((doc) => {
        /* ====== SINIF LİSTESİ NEREDEN GELECEK? (08.10.2026) ==============
           Eskiden koşulsuz bulut kazanıyordu: bulutta veri yoksa yerel
           kopya BOŞ veriyle eziliyordu. Bu yüzden bir cihazda oluşan
           demo/boş veri bir kez buluta gidince, öğretmenin kendi
           tarayıcısındaki gerçek sınıflar da siliniyordu.
           Artık: bulutta gerçek sınıf varsa o kullanılır. Bulut boşsa ya
           da yalnızca DEMO sınıflar varsa, bu tarayıcıda AYNI HESABA ait
           gerçek sınıflar duruyorsa onlar korunur ve buluta geri yüklenir.
           Üzerine yazılacak her gerçek liste ayrıca yedeklenir.        */
        var bulut = null;
        if (doc.exists && doc.data().userData) {
            try { bulut = JSON.parse(doc.data().userData); }
            catch (e) { console.error("JSON ayrıştırma hatası:", e); bulut = null; }
        }
        if (!bulut || typeof bulut !== 'object') bulut = null;
        if (bulut && !bulut.levels) bulut.levels = {};

        var yerel = null;
        try { yerel = JSON.parse(localStorage.getItem('schoolData') || 'null'); } catch (e) { }
        var yerelSahip = false;
        try {
            var _sh = JSON.parse(localStorage.getItem('kidefSiniflarimSahip') || 'null');
            yerelSahip = !!(_sh && _sh.u === uid);
        } catch (e) { }
        /* kalan demo şubeler iki kopyadan da düşülür; buluttan düştüyse aşağıda yazılır (21.10.2026) */
        var bTemiz = llDemoMu(bulut) ? 0 : llDemoTemizle(bulut); llDemoTemizle(yerel);
        var bSay = llSinifSayisi(bulut), ySay = llSinifSayisi(yerel);
        var bGercek = !!bulut && bSay > 0 && !llDemoMu(bulut);
        var yGercek = yerelSahip && ySay > 0 && !llDemoMu(yerel);
        var geriYukle = false;

        var _bekleyen = false;
        try { _bekleyen = llUygulamaMi() && localStorage.getItem(LL_BEKLEYEN) === uid; } catch (e) { }
        if (bGercek && yGercek && _bekleyen) {                /* uygulamada internetsiz yapılan değişiklik (25.12.2026) */
            var _asil = null;
            try { var _as = JSON.parse(localStorage.getItem(LL_ASIL) || 'null'); if (_as && _as.u === uid) _asil = JSON.parse(_as.v); } catch (e) { }
            try { localStorage.setItem('schoolData_yedek', JSON.stringify({ t: Date.now(), uid: uid, veri: bulut })); } catch (e) { }
            data = llBirlestir(_asil, yerel, bulut);
            geriYukle = true;
        } else if (bGercek) {
            data = bulut;
            console.log("Bulut verileri başarıyla senkronize edildi! 🔄");
        } else if (yGercek) {
            data = yerel;
            geriYukle = true;
            console.warn("Bulutta sınıf yok/demo — bu tarayıcıdaki sınıflar korundu ve buluta geri yükleniyor.");
        } else {
            data = bulut || { levels: {}, levelOrder: [] };
        }
        if (!data.levels) data.levels = {};
        /* Üzerine yazılan gerçek liste varsa kaybolmasın */
        try {
            if (ySay > 0 && !llDemoMu(yerel) && llSinifSayisi(data) === 0)
                localStorage.setItem('schoolData_yedek', JSON.stringify({ t: Date.now(), uid: uid, veri: yerel }));
        } catch (e) { }
        /* TANI SATIRI — sorun olursa konsolda tek bakışta görünsün */
        try {
            console.log('[KIDEF sınıf verisi]', JSON.stringify({
                uid: uid, belgeVar: !!(doc && doc.exists),
                userDataVar: !!(doc.exists && doc.data().userData),
                bulutSinif: bSay, bulutDemo: llDemoMu(bulut),
                yerelSinif: ySay, yerelSahip: yerelSahip, yerelDemo: llDemoMu(yerel),
                kaynak: bGercek ? 'bulut' : (yGercek ? 'yerel (geri yüklendi)' : 'boş')
            }));
        } catch (e) { }
        if (!geriYukle && bGercek) llEsitlendi(uid, JSON.stringify(data));
        if (geriYukle) {
            var _gy = JSON.stringify(data);
            try {
                db.collection("kullanicilar").doc(uid).set({
                    userData: JSON.stringify(data),
                    lastUpdate: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true })
                .then(function () { llEsitlendi(uid, _gy); console.log("Yerel sınıflar buluta geri yüklendi ✅"); })
                .catch(function (e) { console.error("Geri yükleme hatası:", e); });
            } catch (e) { }
        } else if (bTemiz && data === bulut) {
            /* buluttaki demo şubeler silindi: temizlenmiş liste buluta (21.10.2026) */
            try {
                db.collection("kullanicilar").doc(uid).set({
                    userData: JSON.stringify(data),
                    lastUpdate: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true })
                .then(function () { console.warn("Buluttaki demo şubeler silindi (" + bTemiz + ") 🧹"); })
                .catch(function (e) { console.error("Demo temizliği yazılamadı:", e); });
            } catch (e) { }
        }
        // Yerel kopyayi ve ogretmen kodunu da bu hesaba gore guncelle (hesaplar arasi sizinti engellenir)
        try { localStorage.setItem('schoolData', JSON.stringify(data)); } catch(e){}
        /* Bu hesabin verisi artik elimizde: save() buluta yazabilir. */
        window._llBulutGeldi = uid;
        /* Sitede gecirilen sure ozeti (sistem/kullanimsure.js yazar) —
           belge zaten okundugu icin ayri bir sorgu gerekmiyor. */
        try { window._llKullanim = (doc.exists && doc.data().kullanim) || {}; } catch (e) { }
        /* OGRETMENIN ADI (08.10.2026) — anasayfadaki "Siniflarim" basligi
           yaninda gosterilir (sistem/siniflarim.js). */
        try {
            var _ad = (doc.exists && doc.data().name) ? String(doc.data().name).trim() : '';
            if (_ad && _ad !== 'Belirtilmedi' && _ad.indexOf('@') < 0) {
                window.KidefOgretmenAdi = _ad;
                if (window.appState && !appState.currentUserName) appState.currentUserName = _ad;
            }
        } catch (e) { }
        /* ÇIKIŞTAN SONRA DA SINIFLAR GÖRÜNSÜN (07.10.2026) — öğretmen:
           "eğer çıkarsa da tarayıcı hafızası hatırlasın sınıfları".
           Bu işaret, yerel kopyanın bir ÖĞRETMENE ait olduğunu söyler;
           siniflarim.js çıkış sonrası salt görünümü buna bakarak açar.
           Misafir bayrağı da temizlenir: artık gerçek bir hesap var. */
        try {
            localStorage.setItem('kidefSiniflarimSahip', JSON.stringify({ u: uid, t: Date.now() }));
            localStorage.removeItem('auth_status');
        } catch(e){}
        try {
            var _sc = (doc.exists && doc.data().teacherStaticCode) ? doc.data().teacherStaticCode : null;
            if (_sc) localStorage.setItem('teacher_static_code', _sc);
            else localStorage.removeItem('teacher_static_code');
        } catch(e){}

        // 1. Sidebar'ı oluştur
        renderSidebar(); 
        llRootEl().classList.add('logged-in'); 
        /* Anasayfadaki "Sınıflarım" kategorisi de taze veriyle çizilsin */
        try { if (window.KidefSiniflarim) window.KidefSiniflarim.ciz(); } catch (e) { }

        // 2. Otomatik secim YOK - kullanici secene kadar placeholder goster
        if (typeof showLLPlaceholder === "function") showLLPlaceholder();

        // 3. Yükleme ekranını kaldır
        setTimeout(() => {
            if (overlay) overlay.style.display = 'none';
        }, 300);
    })
    .catch((err) => {
        console.error("Veritabanı bağlantı hatası:", err);
        /* İNDİRME BAŞARISIZ (08.10.2026): kilidi aç ki sonraki deneme
           (initListelerim / sınıf açma) yeniden indirmeyi başlatabilsin.
           Ayrıca çevrimdışı çalışılabilsin diye save()'in bulut kapısına
           "bu hesapta indirme hata verdi" işareti bırakılır. */
        try { if (window._llLoadedUid === uid) window._llLoadedUid = null; } catch (e) { }
        window._llBulutHata = uid;
        if (overlay) overlay.style.display = 'none';
        renderSidebar();
    });
}

/* ========= GİRİŞ YAPINCA VERİ OTOMATİK GELSİN (08.10.2026) =========
   Öğretmen: "başka cihazdan hesabıma giriş yapınca normalde kaydettiğim
   sınıflar görünmüyor ... giriş yapınca verilerin otomatik gelmesi lazım,
   hatayı bul."

   HATA: verileriGetir() yalnızca initListelerim() içinden çağrılıyordu;
   o da ancak "Listelerim" ekranı AÇILINCA çalışıyordu. Anasayfadaki
   "Sınıflarım" kategorisi ise yerel kopyadan çiziliyor. Yeni bir cihazda
   yerel kopya olmadığı için yukarıdaki demo veri kuruluyor ve ekranda
   öğretmenin gerçek sınıfları yerine o görünüyordu. Artık oturum açılır
   açılmaz — hangi ekranda olunursa olunsun — hesabın kendi verisi
   buluttan iniyor. (_llLoadedUid koruması iki kez indirmeyi engeller.) */
(function llBulutOtoYukle() {
    if (window.__llBulutIzleyici) return;
    function kur() {
        try {
            if (!(window.firebase && firebase.auth)) return false;
            window.__llBulutIzleyici = 1;
            firebase.auth().onAuthStateChanged(function (u) {
                if (!u || u.isAnonymous) return;
                if (window._llLoadedUid === u.uid) return;
                window._llLoadedUid = u.uid;
                try { verileriGetir(u.uid); }
                catch (e) { window._llLoadedUid = null; console.error('oto veri', e); }
            });
            return true;
        } catch (e) { return false; }
    }
    if (kur()) return;
    var n = 0, t = setInterval(function () { if (kur() || ++n > 100) clearInterval(t); }, 150);
})();

function misafirGiris() {
    // 1. Önce hafızadaki (varsa misafir modunda girilen) veriyi tazeleyelim
    loadDataFromLocal();
    
    // 2. Modalı gizle ve kilitleri aç
    document.getElementById('login-modal').style.display = 'none';
    llRootEl().classList.add('logged-in');
    
    // 3. Misafir modunu hafızaya al
    localStorage.setItem('auth_status', 'guest');
    
    // 4. Sidebar'ı çiz ve ilk sınıfı seç
    if (typeof renderSidebar === "function") {
        renderSidebar();
        setTimeout(() => {
            const firstLevel = document.querySelector('.level-container');
            if (firstLevel) {
                const firstClassList = firstLevel.querySelector('.class-list');
                if (firstClassList) firstClassList.style.display = "block";
                const firstClassLink = firstLevel.querySelector('.class-link');
                if (firstClassLink) firstClassLink.click();
            }
        }, 300);
    }
}
  

// --- ÖĞRENCİ MODÜLÜ ---

let isStudentViewOpen = false;

function switchView(role) {
    const overlay = document.getElementById('student-overlay');
    const studentContent = document.getElementById('student-dynamic-content');
    const emailInput = document.getElementById('email'); 

    if (role === 'student') {
        // --- ÖĞRENCİ PANELİNİ AÇ ---
        overlay.style.display = 'block';
        isStudentViewOpen = true; // Global değişkeni güncelle
        llRootEl().classList.add('role-student');
        
        /* Kartlar TEK yerden cizilir: renderStudentDashboardContent().
           Burada ikinci bir kopya duruyordu ve uc kart cizdigi icin
           "Ogretmenimden Mesajlar" ile "Ogretmenlerim" kartlari panel
           bu yoldan acildiginda hic gorunmuyordu. Kopya kaldirildi. */
        if (typeof renderStudentDashboardContent === 'function') renderStudentDashboardContent();
    } else {
        // --- ÇIKIŞ MANTIĞI ---
        
        // localStorage'da kayıtlı bir öğrenci var mı kontrol et
        const loggedStudent = localStorage.getItem('logged_student');

        if (loggedStudent) {
            // DURUM 1: GERÇEK ÖĞRENCİ GİRİŞİ YAPILMIŞSA
            overlay.style.display = 'none';
            isStudentViewOpen = false;
            
            // Tamamen sistemden çıkar ve giriş ekranına at
            llRootEl().classList.remove('role-student');
            llRootEl().classList.remove('logged-in'); 
            localStorage.removeItem('logged_student'); 
            
            if (emailInput) emailInput.value = "";
            
            if (typeof modalAc === "function") {
                modalAc(); 
                if (typeof llSetRole === "function") llSetRole('student');
            }
        } else {
            // DURUM 2: ÖĞRETMEN SADECE GÖRÜNÜME BAKIP KAPATIYORSA
            overlay.style.display = 'none';
            isStudentViewOpen = false;
            
            // Sadece öğrenci rolü sınıfını kaldır, logged-in (öğretmen oturumu) kalsın
            llRootEl().classList.remove('role-student');
            
            // Not: modalAc() çağrılmaz, öğretmen kaldığı yerden devam eder.
        }
    }
}



/* ÖĞRETMENLERİM KARTI — öğrenci panelinde görünür.
   Bir öğrenci birden çok öğretmenin öğrencisi olabilir; bu kart
   öğretmenlerini listeler, aralarında geçiş yaptırır ve yenisini
   eklemeyi başlatır.
   Listenin KENDİSİ OH.ogretmenlerHtml() içinde — aynı liste öğrenci
   profilinde de (sistem/gorev.js) çizildiği için tek kaynaktan gelir.
   OH yoksa ya da öğrencinin hiç bağı yoksa kart HİÇ çizilmez; panel
   eskisi gibi kalır. */
function llOgretmenKarti() {
    try {
        if (!(window.OH && OH.ogretmenlerHtml)) return '';
        var ic = OH.ogretmenlerHtml();
        if (!ic) return '';
        var coklu = (OH.seciciBaglar ? OH.seciciBaglar().length : 0) > 1;
        return '' +
            '<div class="student-card" style="background:#D7CCC8; padding:28px 24px; border-radius:25px;' +
            'text-align:center; box-shadow:0 4px 15px rgba(0,0,0,0.05);">' +
            '<div>' + llIcon('okul', 'lli-xxl') + '</div>' +
            '<h3 style="margin-top:12px;">' + (coklu ? 'Öğretmenlerim' : 'Öğretmenim') + '</h3>' +
            '<div style="text-align:left;">' + ic + '</div>' +
            '</div>';
    } catch (e) { return ''; }
}
window.llOgretmenKarti = llOgretmenKarti;

function renderStudentDashboardContent() {
    const studentContent = document.getElementById('student-dynamic-content');
    if (!studentContent) return;

    const okunmamisMesaj = (typeof ogrMesajOkunmamis === 'function') ? ogrMesajOkunmamis() : 0;

    studentContent.innerHTML = `
        <div class="student-card" onclick="alert('Satranç Dünyam Açılıyor...')" style="background: #FFF9C4; padding: 40px; border-radius: 25px; cursor: pointer; text-align:center; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <div>${llIcon('piyon','lli-xxl')}</div>
            <h3 style="margin-top:15px;">Satranç Dünyam</h3>
        </div>
        
        <div class="student-card" style="background: #C8E6C9; padding: 40px; border-radius: 25px; text-align:center; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <div>${llIcon('kupa','lli-xxl')}</div>
            <h3 style="margin-top:15px;">Puan Durumum</h3>
            <p style="font-size: 32px; font-weight: bold; color: #2E7D32;">Giriş Yapıldı ${llIcon('onay')}</p>
        </div>

        <div class="student-card" style="background: #E3F2FD; padding: 40px; border-radius: 25px; text-align:center; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <div>${llIcon('takvim','lli-xxl')}</div>
            <h3 style="margin-top:15px;">Haftalık Görevler</h3>
            <p style="font-size: 14px; color: #666;">Görevlerini buradan takip edebilirsin.</p>
        </div>

        <div class="student-card" onclick="ogrMesajAc()" style="background: #FFE0B2; padding: 40px; border-radius: 25px; cursor: pointer; text-align:center; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <div>${llIcon('duyuru','lli-xxl')}</div>
            <h3 style="margin-top:15px;">Öğretmenimden Mesajlar${okunmamisMesaj ? `<span id="ogrMesajRozet" class="ogr-mesaj-rozet">${okunmamisMesaj}</span>` : ''}</h3>
            <p style="font-size: 14px; color: #666;">Sadece sen ve öğretmenin görebilir.</p>
        </div>

        ${llOgretmenKarti()}
    `;
}

function syncLevelActions(){ try{ document.querySelectorAll('#ll-root .level-container').forEach(function(lc){ var list=lc.querySelector('.class-list'); var acts=lc.querySelector('.level-actions'); if(acts) acts.style.display=(list && list.style.display==='block')?'flex':'none'; }); }catch(e){} }
window.syncLevelActions=syncLevelActions;

// --- Seviye ismi: tek tik ac/kapa, cift tik yerinde duzenle ---
var _lvlClickTimer={};
function handleLevelNameClick(lId, spanEl){
  try{
    if(_lvlClickTimer[lId]){ clearTimeout(_lvlClickTimer[lId]); _lvlClickTimer[lId]=null; inlineRenameLevel(lId, spanEl); }
    else { _lvlClickTimer[lId]=setTimeout(function(){ _lvlClickTimer[lId]=null; if(typeof toggleClasses==='function') toggleClasses(lId); }, 220); }
  }catch(e){ if(typeof toggleClasses==='function') toggleClasses(lId); }
}
window.handleLevelNameClick=handleLevelNameClick;
function inlineRenameLevel(lId, spanEl){
  if(!spanEl || spanEl.querySelector('input')) return;
  if(!data.levels || !data.levels[lId]) return;
  var cur=data.levels[lId].name||'';
  spanEl.textContent='';
  var inp=document.createElement('input'); inp.type='text'; inp.value=cur;
  inp.setAttribute('style','width:88%; font-weight:bold; font-family:inherit; font-size:inherit; border:1px solid rgba(255,255,255,0.7); border-radius:4px; padding:2px 6px; background:rgba(255,255,255,0.2); color:#fff;');
  inp.onclick=function(e){ e.stopPropagation(); };
  spanEl.appendChild(inp); inp.focus(); inp.select();
  var done=false;
  function finish(sv){ if(done) return; done=true; var v=(inp.value||'').trim(); var name=(sv&&v)?v:cur; if(sv&&v&&v!==cur){ data.levels[lId].name=v; if(typeof save==='function') save(); } spanEl.innerHTML=llIcon('sinif')+' '+behKacis(name); }
  inp.onblur=function(){ finish(true); };
  inp.onkeydown=function(e){ if(e.key==='Enter'){ e.preventDefault(); finish(true); inp.blur(); } else if(e.key==='Escape'){ finish(false); } };
}
window.inlineRenameLevel=inlineRenameLevel;

function showLLPlaceholder(){ try{ var content=document.getElementById('content'); if(!content) return; content.style.display='block'; var hint=document.getElementById('ll-select-hint'); if(hint) hint.style.display='block'; var tabs=content.querySelector('.tabs'); if(tabs) tabs.style.display='none'; content.querySelectorAll('.tab-panel').forEach(function(p){ p.classList.remove('active'); }); var vt=document.getElementById('viewTitle'); if(vt) vt.innerHTML=''; }catch(e){} }
window.showLLPlaceholder=showLLPlaceholder;


/* ==========================================================================
   VELİ BİLGİLERİ  —  öğrenci başına ayrıntılı aile/durum kaydı
   ========================================================================== */

const VELI_DURUM = ['Sağ', 'Vefat etti', 'Bilinmiyor'];
const VELI_MADDI = ['İyi', 'Orta', 'Kötü', 'Çok kötü', 'Belirtilmedi'];
const VELI_BIRLIKTE = ['Anne ve baba ile', 'Sadece anne ile', 'Sadece baba ile', 'Akraba/vasi ile', 'Yurt/pansiyon', 'Diğer'];

/* Öğrencinin veli kaydını getirir; yoksa boş şablonu kurar. */
function veliAyar(s) {
    if (!s) return null;
    if (!s.veli || typeof s.veli !== 'object') s.veli = {};
    const v = s.veli;
    const alanlar = {
        anneAd: '', anneTel: '', anneMeslek: '', anneDurum: 'Bilinmiyor',
        babaAd: '', babaTel: '', babaMeslek: '', babaDurum: 'Bilinmiyor',
        veliKim: '', veliTel: '', evTel: '', adres: '',
        maddi: 'Belirtilmedi', birlikte: '', kardes: '',
        ayriMi: false, saglik: '', ozelDurum: ''
    };
    Object.keys(alanlar).forEach(k => { if (v[k] === undefined) v[k] = alanlar[k]; });
    return v;
}

/* Kartta küçük bir işaret göstermek için: veli bilgisi girilmiş mi? */
function veliDolu(s) {
    const v = s && s.veli;
    if (!v) return false;
    return !!(v.anneAd || v.babaAd || v.anneTel || v.babaTel || v.veliTel ||
              (v.maddi && v.maddi !== 'Belirtilmedi') ||
              (v.anneDurum && v.anneDurum !== 'Bilinmiyor') ||
              (v.babaDurum && v.babaDurum !== 'Bilinmiyor'));
}

let curVeliStuIdx = null;

function veliSecenek(liste, secili) {
    return liste.map(o => `<option value="${behKacis(o)}"${o === secili ? ' selected' : ''}>${behKacis(o)}</option>`).join('');
}

function openVeliModal(idx) {
    return;                                   /* VELİ BİLGİLERİ KALDIRILDI (10.12.2026) — yönetici: "veli bilgileri kısmına baksana … siteden silelim, bu kadar özel bilgilere gerek yok": pencere açılmaz */
    curVeliStuIdx = idx;
    const s = data.levels[curLId].classes[curCId].students[idx];
    if (!s) return;
    const v = veliAyar(s);

    const govde = document.getElementById('veliModalGovde');
    const baslik = document.getElementById('veliModalTitle');
    if (baslik) baslik.innerHTML = llIcon('veli') + ' ' + behKacis(s.name || 'Öğrenci') + ' — Veli Bilgileri';
    if (!govde) return;

    govde.innerHTML = `
        <div class="veli-izgara">

            <div class="veli-kart anne">
                <h4>${llIcon('kisi')} Anne</h4>
                <label>Adı Soyadı<input type="text" id="vAnneAd" value="${behKacis(v.anneAd)}" placeholder="Anne adı"></label>
                <label>${llIcon('telefon')} Telefon<input type="tel" id="vAnneTel" value="${behKacis(v.anneTel)}" placeholder="05xx xxx xx xx"></label>
                <label>${llIcon('meslek')} Meslek<input type="text" id="vAnneMeslek" value="${behKacis(v.anneMeslek)}" placeholder="Mesleği"></label>
                <label>Durum<select id="vAnneDurum">${veliSecenek(VELI_DURUM, v.anneDurum)}</select></label>
            </div>

            <div class="veli-kart baba">
                <h4>${llIcon('kisi')} Baba</h4>
                <label>Adı Soyadı<input type="text" id="vBabaAd" value="${behKacis(v.babaAd)}" placeholder="Baba adı"></label>
                <label>${llIcon('telefon')} Telefon<input type="tel" id="vBabaTel" value="${behKacis(v.babaTel)}" placeholder="05xx xxx xx xx"></label>
                <label>${llIcon('meslek')} Meslek<input type="text" id="vBabaMeslek" value="${behKacis(v.babaMeslek)}" placeholder="Mesleği"></label>
                <label>Durum<select id="vBabaDurum">${veliSecenek(VELI_DURUM, v.babaDurum)}</select></label>
            </div>

            <div class="veli-kart iletisim">
                <h4>${llIcon('telefon')} İletişim</h4>
                <label>Birincil veli (kim?)<input type="text" id="vVeliKim" value="${behKacis(v.veliKim)}" placeholder="Anne / Baba / Amca / Vasi..."></label>
                <label>Veli telefonu<input type="tel" id="vVeliTel" value="${behKacis(v.veliTel)}" placeholder="05xx xxx xx xx"></label>
                <label>Ev telefonu<input type="tel" id="vEvTel" value="${behKacis(v.evTel)}" placeholder="0xxx xxx xx xx"></label>
                <label>Adres<textarea id="vAdres" rows="2" placeholder="Mahalle / sokak / ilçe">${behKacis(v.adres)}</textarea></label>
            </div>

            <div class="veli-kart durum">
                <h4>${llIcon('para')} Aile Durumu</h4>
                <label>Maddi durum<select id="vMaddi">${veliSecenek(VELI_MADDI, v.maddi)}</select></label>
                <label>Kiminle yaşıyor<select id="vBirlikte"><option value="">Belirtilmedi</option>${veliSecenek(VELI_BIRLIKTE, v.birlikte)}</select></label>
                <label>Kardeş sayısı<input type="number" id="vKardes" min="0" max="20" value="${behKacis(String(v.kardes || ''))}" placeholder="0"></label>
                <label class="veli-onay"><input type="checkbox" id="vAyriMi" ${v.ayriMi ? 'checked' : ''}><span>Anne–baba ayrı yaşıyor / boşanmış</span></label>
            </div>

            <div class="veli-kart genis saglik">
                <h4>${llIcon('kalp')} Sağlık ve Özel Durum</h4>
                <label>Sağlık notu (alerji, kronik rahatsızlık, ilaç…)<textarea id="vSaglik" rows="2" placeholder="Varsa yazın">${behKacis(v.saglik)}</textarea></label>
                <label>Diğer özel durumlar (öğretmenin bilmesi gerekenler)<textarea id="vOzelDurum" rows="3" placeholder="Varsa yazın">${behKacis(v.ozelDurum)}</textarea></label>
            </div>

        </div>
        <p class="veli-gizlilik">${llIcon('anahtar')} Bu bilgiler yalnızca sizin hesabınızda saklanır; öğrenciler ve diğer veliler göremez.</p>`;

    document.getElementById('veliModal').style.display = 'flex';
}

function veliKaydet() {
    const s = data.levels[curLId].classes[curCId].students[curVeliStuIdx];
    if (!s) return veliKapat();
    const v = veliAyar(s);
    const al = id => { const e = document.getElementById(id); return e ? (e.value || '').trim() : ''; };

    v.anneAd = al('vAnneAd');  v.anneTel = al('vAnneTel');  v.anneMeslek = al('vAnneMeslek');  v.anneDurum = al('vAnneDurum');
    v.babaAd = al('vBabaAd');  v.babaTel = al('vBabaTel');  v.babaMeslek = al('vBabaMeslek');  v.babaDurum = al('vBabaDurum');
    v.veliKim = al('vVeliKim'); v.veliTel = al('vVeliTel'); v.evTel = al('vEvTel'); v.adres = al('vAdres');
    v.maddi = al('vMaddi'); v.birlikte = al('vBirlikte'); v.kardes = al('vKardes');
    const ay = document.getElementById('vAyriMi');
    v.ayriMi = !!(ay && ay.checked);
    v.saglik = al('vSaglik'); v.ozelDurum = al('vOzelDurum');

    save();
    renderStudents();
    veliKapat();
}

function veliKapat() {
    const m = document.getElementById('veliModal');
    if (m) m.style.display = 'none';
    curVeliStuIdx = null;
}

window.openVeliModal = openVeliModal;
window.veliKaydet = veliKaydet;
window.veliKapat = veliKapat;


/* ==========================================================================
   VELİ & DURUM TARAMASI  —  tüm seviye ve sınıflarda süzme
   ========================================================================== */

const TARAMA_SUZGECLER = [
    { id: 'maddiKotu',   ad: 'Maddi durumu kötü',        ikon: 'para',    test: v => v.maddi === 'Kötü' || v.maddi === 'Çok kötü' },
    { id: 'anneVefat',   ad: 'Annesi vefat etmiş',       ikon: 'vefat',   test: v => v.anneDurum === 'Vefat etti' },
    { id: 'babaVefat',   ad: 'Babası vefat etmiş',       ikon: 'vefat',   test: v => v.babaDurum === 'Vefat etti' },
    { id: 'yetim',       ad: 'Anne veya babası vefat',   ikon: 'kalp',    test: v => v.anneDurum === 'Vefat etti' || v.babaDurum === 'Vefat etti' },
    { id: 'ikisiDe',     ad: 'İkisi de vefat etmiş',     ikon: 'vefat',   test: v => v.anneDurum === 'Vefat etti' && v.babaDurum === 'Vefat etti' },
    { id: 'ayri',        ad: 'Anne–baba ayrı',           ikon: 'veli',    test: v => !!v.ayriMi },
    { id: 'saglik',      ad: 'Sağlık notu olanlar',      ikon: 'kalp',    test: v => !!(v.saglik && v.saglik.trim()) },
    { id: 'ozel',        ad: 'Özel durumu olanlar',      ikon: 'uyari',   test: v => !!(v.ozelDurum && v.ozelDurum.trim()) },
    { id: 'telYok',      ad: 'İletişim bilgisi eksik',   ikon: 'telefon', test: v => !(v.veliTel || v.anneTel || v.babaTel || v.evTel) },
    { id: 'bosKayit',    ad: 'Veli bilgisi hiç girilmemiş', ikon: 'not',  test: (v, s) => !veliDolu(s) }
];

let taramaSecili = 'maddiKotu';
let taramaArama = '';

/* Tüm seviye/sınıflardaki öğrencileri düz bir listeye çevirir. */
function taramaTumOgrenciler() {
    const cikti = [];
    const sira = (data.levelOrder && data.levelOrder.length) ? data.levelOrder : Object.keys(data.levels || {});
    sira.forEach(lId => {
        const lvl = data.levels[lId];
        if (!lvl) return;
        Object.keys(lvl.classes || {}).forEach(cId => {
            const snf = lvl.classes[cId];
            (snf.students || []).forEach((s, si) => {
                cikti.push({ s: s, si: si, lId: lId, cId: cId, seviye: lvl.name || '', sinif: snf.name || '' });
            });
        });
    });
    return cikti;
}

function taramaSuzgecSec(id) {
    taramaSecili = id;
    renderTarama();
}

function taramaAramaDegisti(el) {
    /* Ham metin de saklanir: profil yeniden cizilince kutuya geri yazilir. */
    window.taramaAramaHam = el.value || '';
    taramaArama = (el.value || '').toLocaleLowerCase('tr');
    renderTarama();
}

/* Tarama artik PROFILDE oldugu icin once Listelerim gorunumune gecilir,
   sonra sinif secilir ve veli penceresi acilir. */
function taramaAc(lId, cId, si) {
    if (window.KidefSekme && KidefSekme.sinifAc) {
        KidefSekme.sinifAc(lId, cId, function (w) { w.switchTab(0); });
        return;
    }
    curLId = lId; curCId = cId;
    try { if (typeof changeView === 'function') changeView('listelerim-section'); } catch (e) { }
    try { if (typeof initListelerim === 'function') initListelerim(); } catch (e) { }
    setTimeout(function () {
        if (typeof selectClass === 'function') { try { selectClass(lId, cId); } catch (e) { } }
        try { switchTab(0); } catch (e) { }
        setTimeout(function () { try { openVeliModal(si); } catch (e) { } }, 90);
    }, 180);
}

function renderTarama() {
    const kutu = document.getElementById('taramaSonuc');
    const cipKutu = document.getElementById('taramaCipler');
    if (!kutu) return;

    const hepsi = taramaTumOgrenciler();

    if (cipKutu) {
        cipKutu.innerHTML = TARAMA_SUZGECLER.map(f => {
            const adet = hepsi.filter(o => { try { return f.test(veliAyar(o.s), o.s); } catch (e) { return false; } }).length;
            return `<button class="tarama-cip ${f.id === taramaSecili ? 'secili' : ''}" onclick="taramaSuzgecSec('${f.id}')">
                        ${llIcon(f.ikon)} <span>${behKacis(f.ad)}</span> <b>${adet}</b>
                    </button>`;
        }).join('');
    }

    const suz = TARAMA_SUZGECLER.find(f => f.id === taramaSecili) || TARAMA_SUZGECLER[0];
    let liste = hepsi.filter(o => { try { return suz.test(veliAyar(o.s), o.s); } catch (e) { return false; } });

    if (taramaArama) {
        liste = liste.filter(o => (
            (o.s.name || '') + ' ' + o.seviye + ' ' + o.sinif + ' ' +
            (o.s.veli ? [o.s.veli.anneAd, o.s.veli.babaAd, o.s.veli.veliKim, o.s.veli.anneMeslek, o.s.veli.babaMeslek].join(' ') : '')
        ).toLocaleLowerCase('tr').includes(taramaArama));
    }

    const ozet = document.getElementById('taramaOzet');
    if (ozet) {
        ozet.innerHTML = `${llIcon(suz.ikon)} <strong>${behKacis(suz.ad)}</strong> —
            toplam <strong>${liste.length}</strong> öğrenci
            <span class="tarama-toplam">(taranan: ${hepsi.length} öğrenci, ${Object.keys(data.levels || {}).length} seviye)</span>`;
    }

    if (!liste.length) {
        kutu.innerHTML = `<p class="tarama-bos">${llIcon('tarama')} Bu ölçüte uyan öğrenci bulunamadı.</p>`;
        return;
    }

    kutu.innerHTML = `<table class="tarama-tablo">
        <thead><tr>
            <th>#</th><th>Öğrenci</th><th>Seviye</th><th>Sınıf</th>
            <th>Anne</th><th>Baba</th><th>Maddi</th><th>İletişim</th><th>Not</th><th></th>
        </tr></thead>
        <tbody>${liste.map((o, i) => {
            const v = veliAyar(o.s);
            const dur = d => d === 'Vefat etti' ? `<span class="tarama-vefat">${llIcon('vefat')} vefat</span>` : (d === 'Sağ' ? 'sağ' : '—');
            const tel = v.veliTel || v.anneTel || v.babaTel || v.evTel || '';
            const notlar = [v.saglik, v.ozelDurum].filter(Boolean).join(' • ');
            return `<tr>
                <td>${i + 1}</td>
                <td class="tarama-ad">${behKacis(o.s.name || '')}</td>
                <td>${behKacis(o.seviye)}</td>
                <td>${behKacis(o.sinif)}</td>
                <td>${behKacis(v.anneAd || '—')}<br><small>${dur(v.anneDurum)}${v.anneMeslek ? ' · ' + behKacis(v.anneMeslek) : ''}</small></td>
                <td>${behKacis(v.babaAd || '—')}<br><small>${dur(v.babaDurum)}${v.babaMeslek ? ' · ' + behKacis(v.babaMeslek) : ''}</small></td>
                <td><span class="tarama-maddi m-${behKacis((v.maddi || '').replace(/\s+/g, ''))}">${behKacis(v.maddi || '—')}</span></td>
                <td>${tel ? behKacis(tel) : '<span class="tarama-eksik">eksik</span>'}</td>
                <td class="tarama-not">${behKacis(notlar) || '—'}</td>
                <td><button class="tarama-git" onclick="taramaAc('${o.lId}','${o.cId}',${o.si})" title="Veli bilgilerini aç">${llIcon('veli')}</button></td>
            </tr>`;
        }).join('')}</tbody></table>`;
}

window.renderTarama = renderTarama;
window.taramaSuzgecSec = taramaSuzgecSec;
window.taramaAramaDegisti = taramaAramaDegisti;
window.taramaAc = taramaAc;


/* ==========================================================================
   SINIF MESAJLARI — öğretmenden toplu duyuru, öğrenciden özel cevap
   Gizlilik: hiçbir öğrenci başka bir öğrencinin adını, kodunu veya
   iletişim bilgisini göremez; öğrenciler birbirine yazamaz. Yazışma
   yalnızca öğretmen ile tek bir öğrenci arasındadır.
   ========================================================================== */

const DUYURU_SINIR = 1000;

function duyuruDepo() {
    if (typeof data === 'undefined' || !data) return [];
    if (!Array.isArray(data.mesajlar)) data.mesajlar = [];
    return data.mesajlar;
}

function duyuruAnahtar(lId, cId, si) { return lId + '|' + cId + '|' + si; }

function duyuruZaman(d) {
    const i = n => String(n).padStart(2, '0');
    return `${i(d.getDate())}.${i(d.getMonth() + 1)}.${d.getFullYear()} ${i(d.getHours())}:${i(d.getMinutes())}`;
}

/* Seçilen kapsamdaki öğrencileri çözer. */
function duyuruAlicilar(kapsam) {
    const cikti = [];
    const sira = (data.levelOrder && data.levelOrder.length) ? data.levelOrder : Object.keys(data.levels || {});
    sira.forEach(lId => {
        const lvl = data.levels[lId];
        if (!lvl) return;
        if (kapsam.tur === 'seviye' && lId !== kapsam.lId) return;
        Object.keys(lvl.classes || {}).forEach(cId => {
            if (kapsam.tur === 'sinif' && (lId !== kapsam.lId || cId !== kapsam.cId)) return;
            (lvl.classes[cId].students || []).forEach((s, si) => {
                cikti.push({ lId, cId, si, ad: s.name || '' });
            });
        });
    });
    return cikti;
}

function duyuruEtiket(kapsam) {
    if (kapsam.tur === 'tum') return 'Tüm seviyeler — bütün sınıflarım';
    const lvl = data.levels[kapsam.lId];
    if (kapsam.tur === 'seviye') return (lvl ? lvl.name : '?') + ' — bu seviyedeki tüm sınıflar';
    const snf = lvl && lvl.classes ? lvl.classes[kapsam.cId] : null;
    return (lvl ? lvl.name : '?') + ' / ' + (snf ? snf.name : '?');
}

let duyuruKapsamSecim = { tur: 'tum', lId: null, cId: null };

function duyuruKapsamCiz() {
    const kutu = document.getElementById('duyuruKapsam');
    if (!kutu) return;
    const sira = (data.levelOrder && data.levelOrder.length) ? data.levelOrder : Object.keys(data.levels || {});
    const seviyeler = sira.filter(l => data.levels[l]);

    const k = duyuruKapsamSecim;
    const seviyeSec = `<select id="duyuruSeviye" onchange="duyuruSeviyeDegisti(this.value)">
        <option value="">Seviye seçin…</option>
        ${seviyeler.map(l => `<option value="${behKacis(l)}"${l === k.lId ? ' selected' : ''}>${behKacis(data.levels[l].name || l)}</option>`).join('')}
    </select>`;

    let sinifSec = '';
    if (k.tur === 'sinif') {
        const lvl = k.lId ? data.levels[k.lId] : null;
        const sinflar = lvl ? Object.keys(lvl.classes || {}) : [];
        sinifSec = `<select id="duyuruSinif" onchange="duyuruSinifDegisti(this.value)">
            <option value="">Sınıf seçin…</option>
            ${sinflar.map(c => `<option value="${behKacis(c)}"${c === k.cId ? ' selected' : ''}>${behKacis(lvl.classes[c].name || c)}</option>`).join('')}
        </select>`;
    }

    kutu.innerHTML = `
        <label class="duyuru-secenek ${k.tur === 'tum' ? 'secili' : ''}">
            <input type="radio" name="duyuruTur" value="tum" ${k.tur === 'tum' ? 'checked' : ''} onchange="duyuruTurDegisti('tum')">
            <span>${llIcon('kitaplar')} <b>Tüm seviyeler</b> — bütün sınıflarım</span>
        </label>
        <label class="duyuru-secenek ${k.tur === 'seviye' ? 'secili' : ''}">
            <input type="radio" name="duyuruTur" value="seviye" ${k.tur === 'seviye' ? 'checked' : ''} onchange="duyuruTurDegisti('seviye')">
            <span>${llIcon('klasor')} <b>Bir seviyedeki tüm sınıflar</b></span>
        </label>
        <label class="duyuru-secenek ${k.tur === 'sinif' ? 'secili' : ''}">
            <input type="radio" name="duyuruTur" value="sinif" ${k.tur === 'sinif' ? 'checked' : ''} onchange="duyuruTurDegisti('sinif')">
            <span>${llIcon('klasorAcik')} <b>Tek bir sınıf</b></span>
        </label>
        ${(k.tur === 'seviye' || k.tur === 'sinif') ? `<div class="duyuru-secim">${seviyeSec}${sinifSec}</div>` : ''}
        <div class="duyuru-hedef" id="duyuruHedefOzet"></div>`;

    duyuruHedefOzet();
}

function duyuruHedefOzet() {
    const el = document.getElementById('duyuruHedefOzet');
    if (!el) return;
    const k = duyuruKapsamSecim;
    if ((k.tur === 'seviye' && !k.lId) || (k.tur === 'sinif' && (!k.lId || !k.cId))) {
        el.innerHTML = `<span class="duyuru-uyari">${llIcon('uyari')} Önce hedefi seçin.</span>`;
        return;
    }
    const adet = duyuruAlicilar(k).length;
    el.innerHTML = `${llIcon('kisi')} <strong>${adet}</strong> öğrenciye gidecek — <em>${behKacis(duyuruEtiket(k))}</em>`;
}

function duyuruTurDegisti(t) {
    duyuruKapsamSecim.tur = t;
    if (t === 'tum') { duyuruKapsamSecim.lId = null; duyuruKapsamSecim.cId = null; }
    if (t === 'seviye') duyuruKapsamSecim.cId = null;
    if ((t === 'seviye' || t === 'sinif') && !duyuruKapsamSecim.lId && curLId) duyuruKapsamSecim.lId = curLId;
    if (t === 'sinif' && !duyuruKapsamSecim.cId && curCId) duyuruKapsamSecim.cId = curCId;
    duyuruKapsamCiz();
}
function duyuruSeviyeDegisti(v) { duyuruKapsamSecim.lId = v || null; duyuruKapsamSecim.cId = null; duyuruKapsamCiz(); }
function duyuruSinifDegisti(v) { duyuruKapsamSecim.cId = v || null; duyuruKapsamCiz(); }

function duyuruSayacGuncelle() {
    const t = document.getElementById('duyuruMetin');
    const s = document.getElementById('duyuruSayac');
    if (t && s) {
        if (t.value.length > DUYURU_SINIR) t.value = t.value.slice(0, DUYURU_SINIR);
        s.innerText = t.value.length + ' / ' + DUYURU_SINIR;
    }
}

function duyuruDurumYaz(metin, iyi) {
    const el = document.getElementById('duyuruDurum');
    if (!el) return;
    el.className = 'duyuru-durum ' + (iyi ? 'iyi' : 'kotu');
    el.innerHTML = (iyi ? llIcon('onay') : llIcon('uyari')) + ' ' + behKacis(metin);
    setTimeout(() => { if (el) { el.innerHTML = ''; el.className = 'duyuru-durum'; } }, 5000);
}

function duyuruGonder() {
    const k = duyuruKapsamSecim;
    if ((k.tur === 'seviye' && !k.lId) || (k.tur === 'sinif' && (!k.lId || !k.cId))) {
        return duyuruDurumYaz('Önce mesajın kime gideceğini seçin.', false);
    }
    const metin = (document.getElementById('duyuruMetin').value || '').trim();
    if (!metin) return duyuruDurumYaz('Boş mesaj gönderilemez.', false);

    const alicilar = duyuruAlicilar(k);
    if (!alicilar.length) return duyuruDurumYaz('Bu kapsamda hiç öğrenci yok.', false);

    const d = new Date();
    const kayit = {
        id: 'M' + d.getTime() + '-' + Math.floor(Math.random() * 1000),
        kapsam: { tur: k.tur, lId: k.lId, cId: k.cId },
        etiket: duyuruEtiket(k),
        baslik: (document.getElementById('duyuruBaslik').value || '').trim(),
        metin: metin,
        ts: d.getTime(),
        tarih: duyuruZaman(d),
        gonderen: 'ogretmen',
        hedef: alicilar.map(a => duyuruAnahtar(a.lId, a.cId, a.si)),
        okuyan: [],
        cevaplar: []
    };

    duyuruDepo().push(kayit);
    save();

    // Bulut kopyası (öğrenci başka cihazdan bakarsa görebilsin diye)
    try {
        if (window.firebase && firebase.auth && firebase.auth().currentUser && window.db) {
            db.collection('sinifMesajlari').add({
                ogretmenUid: firebase.auth().currentUser.uid,
                mesajId: kayit.id,
                etiket: kayit.etiket,
                baslik: kayit.baslik,
                metin: kayit.metin,
                hedefSayi: alicilar.length,
                olusturma: firebase.firestore.FieldValue.serverTimestamp()
            }).catch(e => console.warn('Duyuru bulut kaydı yapılamadı:', e));
        }
    } catch (e) { console.warn('Duyuru bulut kaydı atlandı:', e); }

    document.getElementById('duyuruMetin').value = '';
    document.getElementById('duyuruBaslik').value = '';
    duyuruSayacGuncelle();
    duyuruDurumYaz(alicilar.length + ' öğrenciye gönderildi.', true);
    duyuruGecmisCiz();
}

function duyuruSil(id) {
    llOnay('Bu mesaj tüm öğrencilerden kaldırılsın mı?', () => {
        const dep = duyuruDepo();
        const i = dep.findIndex(m => m.id === id);
        if (i > -1) dep.splice(i, 1);
        save();
        duyuruGecmisCiz();
    }, { evet: 'Kaldır' });
}

function duyuruGecmisCiz() {
    const kutu = document.getElementById('duyuruGecmis');
    if (!kutu) return;
    const liste = duyuruDepo().slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    if (!liste.length) {
        kutu.innerHTML = `<p class="tarama-bos">${llIcon('duyuru')} Henüz mesaj göndermediniz.</p>`;
        return;
    }
    kutu.innerHTML = liste.map(m => {
        const cevapSayi = (m.cevaplar || []).length;
        const okundu = (m.okuyan || []).length;
        return `<div class="duyuru-kayit">
            <div class="duyuru-kayit-ust">
                <span class="duyuru-etiket-rozet">${behKacis(m.etiket || '')}</span>
                <span class="duyuru-tarih">${behKacis(m.tarih || '')}</span>
                <button class="duyuru-sil" onclick="duyuruSil('${m.id}')" title="Mesajı kaldır">${llIcon('cop')}</button>
            </div>
            ${m.baslik ? `<div class="duyuru-baslik">${behKacis(m.baslik)}</div>` : ''}
            <div class="duyuru-metin-oku">${behKacis(m.metin || '')}</div>
            <div class="duyuru-kayit-alt">
                ${llIcon('kisi')} ${(m.hedef || []).length} alıcı ·
                ${llIcon('onay')} ${okundu} okundu ·
                ${llIcon('not')} ${cevapSayi} cevap
                ${cevapSayi ? `<button class="duyuru-cevap-tus" onclick="duyuruCevaplar('${m.id}')">Cevapları gör</button>` : ''}
            </div>
        </div>`;
    }).join('');
}

function duyuruCevaplar(id) {
    const m = duyuruDepo().find(x => x.id === id);
    if (!m) return;
    const kutu = document.getElementById('duyuruGecmis');
    const hedef = kutu ? kutu.querySelector('[data-cevap="' + id + '"]') : null;
    if (hedef) { hedef.remove(); return; }
    const blok = document.createElement('div');
    blok.className = 'duyuru-cevap-liste';
    blok.setAttribute('data-cevap', id);
    blok.innerHTML = (m.cevaplar || []).map(c => `
        <div class="duyuru-cevap ${c.from === 'ogretmen' ? 'benim' : ''}">
            <b>${behKacis(c.from === 'ogretmen' ? 'Siz' : (c.ad || 'Öğrenci'))}</b>
            <span class="duyuru-tarih">${behKacis(c.tarih || '')}</span>
            <p>${behKacis(c.metin || '')}</p>
        </div>`).join('');
    if (kutu) kutu.appendChild(blok);
}

function renderDuyuru() {
    duyuruKapsamCiz();
    duyuruSayacGuncelle();
    duyuruGecmisCiz();
}

/* ---------- ÖĞRENCİ TARAFI ---------- */

/* Giriş yapmış öğrenciye gelen mesajlar (başka öğrenciyi asla göstermez). */
function ogrenciMesajlari() {
    let g = null;
    try { g = JSON.parse(localStorage.getItem('logged_student') || 'null'); } catch (e) { return []; }
    if (!g) return [];
    const anahtar = duyuruAnahtar(g.lId, g.cId, g.sIdx);
    return duyuruDepo()
        .filter(m => (m.hedef || []).indexOf(anahtar) > -1)
        .sort((a, b) => (b.ts || 0) - (a.ts || 0))
        .map(m => ({
            id: m.id,
            baslik: m.baslik,
            metin: m.metin,
            tarih: m.tarih,
            // Öğrenciye yalnızca kendi yazışması gösterilir.
            cevaplar: (m.cevaplar || []).filter(c => c.k === anahtar)
        }));
}

function ogrenciMesajOkundu(id) {
    let g = null;
    try { g = JSON.parse(localStorage.getItem('logged_student') || 'null'); } catch (e) { return; }
    if (!g) return;
    const m = duyuruDepo().find(x => x.id === id);
    if (!m) return;
    if (!Array.isArray(m.okuyan)) m.okuyan = [];
    const a = duyuruAnahtar(g.lId, g.cId, g.sIdx);
    if (m.okuyan.indexOf(a) === -1) { m.okuyan.push(a); save(); }
}

function ogrenciCevapYaz(id, metin) {
    let g = null;
    try { g = JSON.parse(localStorage.getItem('logged_student') || 'null'); } catch (e) { return false; }
    if (!g || !metin || !metin.trim()) return false;
    const m = duyuruDepo().find(x => x.id === id);
    if (!m) return false;
    if (!Array.isArray(m.cevaplar)) m.cevaplar = [];
    const d = new Date();
    m.cevaplar.push({
        k: duyuruAnahtar(g.lId, g.cId, g.sIdx),
        ad: g.name || 'Öğrenci',
        metin: metin.trim().slice(0, DUYURU_SINIR),
        from: 'ogrenci',
        ts: d.getTime(),
        tarih: duyuruZaman(d)
    });
    save();
    return true;
}

window.renderDuyuru = renderDuyuru;
window.duyuruGonder = duyuruGonder;
window.duyuruSil = duyuruSil;
window.duyuruCevaplar = duyuruCevaplar;
window.duyuruTurDegisti = duyuruTurDegisti;
window.duyuruSeviyeDegisti = duyuruSeviyeDegisti;
window.duyuruSinifDegisti = duyuruSinifDegisti;
window.duyuruSayacGuncelle = duyuruSayacGuncelle;
window.ogrenciMesajlari = ogrenciMesajlari;
window.ogrenciMesajOkundu = ogrenciMesajOkundu;
window.ogrenciCevapYaz = ogrenciCevapYaz;


/* ==========================================================================
   ÖĞRENCİ TARAFI — Öğretmenden gelen mesajlar
   Öğrenci yalnızca kendisine gelen mesajı ve kendi cevaplarını görür.
   Başka öğrencinin adı, numarası veya cevabı hiçbir şekilde gösterilmez.
   ========================================================================== */

function ogrMesajOkunmamis() {
    let g = null;
    try { g = JSON.parse(localStorage.getItem('logged_student') || 'null'); } catch (e) { return 0; }
    if (!g) return 0;
    const a = duyuruAnahtar(g.lId, g.cId, g.sIdx);
    return duyuruDepo().filter(m =>
        (m.hedef || []).indexOf(a) > -1 && (m.okuyan || []).indexOf(a) === -1
    ).length;
}

function ogrMesajKatman() {
    let k = document.getElementById('ogrMesajModal');
    if (k) return k;
    k = document.createElement('div');
    k.id = 'ogrMesajModal';
    k.className = 'veli-modal';
    k.style.display = 'none';
    k.innerHTML = `
        <div class="veli-modal-kutu" style="max-width:760px;">
            <div class="veli-modal-bas">
                <h3>${llIcon('duyuru')} Öğretmenimden Mesajlar</h3>
                <button class="veli-kapat-tus" onclick="ogrMesajKapat()" title="Kapat" aria-label="Kapat">&times;</button>
            </div>
            <div id="ogrMesajGovde" class="veli-modal-govde"></div>
        </div>`;
    (typeof llRootEl === 'function' ? llRootEl() : document.body).appendChild(k);
    return k;
}

function ogrMesajCiz() {
    const govde = document.getElementById('ogrMesajGovde');
    if (!govde) return;
    const th = (typeof ogrenciThread === 'function') ? ogrenciThread() : [];
    const balonlar = th.length ? th.map(b => `
        <div class="im-balon ${b.from === 'ogretmen' ? 'ogrenci' : 'benim'}">
            ${b.baslik ? `<b class="im-balon-baslik">${behKacis(b.baslik)}</b>` : ''}
            <p>${behKacis(b.metin || '')}</p>
            <span class="im-balon-tarih">${behKacis(b.from === 'ogretmen' ? 'Öğretmenim' : 'Ben')} · ${behKacis(b.tarih || '')}</span>
        </div>`).join('')
        : `<p class="im-sohbet-bos">${llIcon('duyuru')} Henüz mesajın yok. Öğretmenine buradan yazabilirsin.</p>`;
    govde.innerHTML = `
        <div class="im-sohbet ogr">${balonlar}</div>
        <div class="im-yaz">
            <input type="text" id="ogrYeniMesaj" maxlength="1000" placeholder="Öğretmenine mesaj yaz…"
                onkeypress="if(event.key==='Enter') ogrCevapGonder()">
            <button onclick="ogrCevapGonder()">${llIcon('gonder')} Gönder</button>
        </div>
        <p class="veli-gizlilik">${llIcon('anahtar')} Bu yazışmayı yalnızca sen ve öğretmenin görebilir. Sınıftaki diğer öğrenciler mesajlarını, adını veya numaranı göremez; sen de onlarınkini göremezsin.</p>`;
    const kut = govde.querySelector('.im-sohbet');
    if (kut) kut.scrollTop = kut.scrollHeight;
}

/* Öğrenci gönder tuşu: yeni mesaj (id verilirse eski cevap kutusu da çalışır). */
function ogrCevapGonder(id) {
    if (id) {
        const eski = document.getElementById('ogrCvp-' + id);
        if (eski) {
            const m2 = (eski.value || '').trim();
            if (m2 && ogrenciCevapYaz(id, m2)) { eski.value = ''; ogrMesajCiz(); }
            return;
        }
    }
    const el = document.getElementById('ogrYeniMesaj');
    if (!el) return;
    const metin = (el.value || '').trim();
    if (!metin) return;
    if (typeof ogrenciYeniMesaj === 'function' && ogrenciYeniMesaj(metin)) { el.value = ''; ogrMesajCiz(); }
}

function ogrMesajAc() {
    const k = ogrMesajKatman();
    ogrMesajCiz();
    k.style.display = 'flex';
    // Açılınca hepsi okundu sayılır
    ogrenciMesajlari().forEach(m => ogrenciMesajOkundu(m.id));
    const r = document.getElementById('ogrMesajRozet');
    if (r) r.style.display = 'none';
}

function ogrMesajKapat() {
    const k = document.getElementById('ogrMesajModal');
    if (k) k.style.display = 'none';
    if (typeof renderStudentDashboardContent === 'function') renderStudentDashboardContent();
}

window.ogrMesajAc = ogrMesajAc;
window.ogrMesajKapat = ogrMesajKapat;
window.ogrCevapGonder = ogrCevapGonder;
window.ogrMesajOkunmamis = ogrMesajOkunmamis;


/* ==========================================================================
   İLETİŞİM MERKEZİ — kulaklık (İletişim) pop-up'ının içine gömülür.
   Öğretmen/yönetici: Seviyeler → Sınıflar → Öğrenciler şeklinde açılır.
     • Seviyeye mesaj  → o seviyedeki BÜTÜN sınıflara gider
     • Sınıfa mesaj    → yalnızca o sınıfa gider
     • Öğrenciye mesaj → yalnızca o öğrenciye gider (birebir yazışma)
   Gizlilik: hiçbir öğrenci başka öğrencinin adını, numarasını veya mesajını
   göremez; öğrenciler birbirine yazamaz. Öğrenci yalnızca öğretmenine yazar.
   ========================================================================== */

let imDurum = { gorunum: 'seviye', lId: null, cId: null, si: null, tur: null };

/* data henüz yüklenmediyse (Listelerim hiç açılmadıysa) yerel kopyadan al. */
function imVeriYukle() {
    try {
        if (typeof data !== 'undefined' && data && data.levels && Object.keys(data.levels).length) return true;
        const s = localStorage.getItem('schoolData');
        if (s) {
            const p = JSON.parse(s);
            if (p && typeof p === 'object' && p.levels) {
                if (typeof data === 'undefined' || !data || !data.levels || !Object.keys(data.levels).length) data = p;
                return Object.keys(p.levels).length > 0;
            }
        }
    } catch (e) { }
    return false;
}
/* ==========================================================================
   YETKI KILIDI — Kod ile giris yapmis bir ogrenci oturumu varsa, ogretmen
   mesajlasma yuzeyinin TAMAMI kapalidir. Ogrenci yalnizca kendi kutusunu
   (ogrMesajAc) kullanabilir; seviye/sinif/ogrenci listelerine, toplu mesaja
   ve mesaj silmeye erisemez.
   ========================================================================== */
function imOgrenciOturumu() {
    try {
        /* 1) Kod ile acilmis yerel ogrenci oturumu -> her kosulda ogrenci. */
        if (localStorage.getItem('logged_student')) return true;
        /* 2) Firebase'de rolu "student" (veya misafir) olan hesap HER ZAMAN
              ogrencidir. Yalnizca 'teacher' / 'admin' ogretmen yuzeyini gorur.
              Bu kontrol sart; cunku e-posta ile giren ogrencide (1) numarali
              anahtar henuz bulunmayabilir -> eskiden buradan sizinti oluyordu. */
        if (typeof appState !== 'undefined' && appState.userRole)
            return (appState.userRole !== 'teacher' && appState.userRole !== 'admin');
        /* 3) Rol hic cozulmediyse kapali tarafa dus. */
        return true;
    } catch (e) { return true; }
}
function imOgretmenMi() { return !imOgrenciOturumu(); }
window.imOgrenciOturumu = imOgrenciOturumu;
window.imOgretmenMi = imOgretmenMi;

function imVar() { return imOgretmenMi() && imVeriYukle(); }

function imJs(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }

function imSeviyeler() {
    if (!imVeriYukle()) return [];
    const sira = (data.levelOrder && data.levelOrder.length) ? data.levelOrder : Object.keys(data.levels || {});
    return sira.filter(l => data.levels[l]);
}
function imSiniflar(lId) {
    const lvl = data.levels ? data.levels[lId] : null;
    return lvl ? Object.keys(lvl.classes || {}) : [];
}
function imOgrenciler(lId, cId) {
    const lvl = data.levels ? data.levels[lId] : null;
    const snf = lvl && lvl.classes ? lvl.classes[cId] : null;
    return snf ? (snf.students || []) : [];
}
function imSeviyeAd(lId) { const l = data.levels ? data.levels[lId] : null; return l ? (l.name || lId) : lId; }
function imSinifAd(lId, cId) {
    const l = data.levels ? data.levels[lId] : null;
    const c = l && l.classes ? l.classes[cId] : null;
    return c ? (c.name || cId) : cId;
}

/* ---------- okunmamış sayaçları (öğrenciden öğretmene gelenler) ---------- */

function imOkunmamisAnahtar(K) {
    let n = 0;
    duyuruDepo().forEach(m => {
        if ((m.hedef || []).indexOf(K) === -1) return;
        if (m.gonderen === 'ogrenci' && !m.ogretmenOkudu) n++;
        (m.cevaplar || []).forEach(c => {
            if (c.k === K && c.from !== 'ogretmen' && !c.ogretmenOkudu) n++;
        });
    });
    return n;
}
function imOkunmamisSinif(lId, cId) {
    let n = 0;
    imOgrenciler(lId, cId).forEach((s, si) => { n += imOkunmamisAnahtar(duyuruAnahtar(lId, cId, si)); });
    return n;
}
function imOkunmamisSeviye(lId) {
    let n = 0;
    imSiniflar(lId).forEach(cId => { n += imOkunmamisSinif(lId, cId); });
    return n;
}
function imOkunmamisToplam() {
    if (!imOgretmenMi()) return 0;
    if (!imVeriYukle()) return 0;
    let n = 0;
    imSeviyeler().forEach(lId => { n += imOkunmamisSeviye(lId); });
    return n;
}
function imRozet(n) { return n ? `<span class="im-rozet">${n}</span>` : ''; }

function imOkuduIsaretle(K) {
    let dokun = false;
    duyuruDepo().forEach(m => {
        if ((m.hedef || []).indexOf(K) === -1) return;
        if (m.gonderen === 'ogrenci' && !m.ogretmenOkudu) { m.ogretmenOkudu = true; dokun = true; }
        (m.cevaplar || []).forEach(c => {
            if (c.k === K && c.from !== 'ogretmen' && !c.ogretmenOkudu) { c.ogretmenOkudu = true; dokun = true; }
        });
    });
    if (dokun) save();
}

/* ---------- birebir yazışma dizisi ---------- */

/* NOT: imThread ortak okuma yardimcisidir; ogrenci kutusu da (ogrenciThread)
   bunu kullanir. Gizlilik anahtar (K) ile saglanir, yetki kilidi burada degil
   cizim/gonderim fonksiyonlarindadir. */
function imThread(K) {
    const out = [];
    duyuruDepo().forEach(m => {
        if ((m.hedef || []).indexOf(K) === -1) return;
        out.push({
            tip: 'mesaj', id: m.id,
            from: (m.gonderen === 'ogrenci') ? 'ogrenci' : 'ogretmen',
            baslik: m.baslik || '', metin: m.metin || '',
            ts: m.ts || 0, tarih: m.tarih || '',
            toplu: (m.hedef || []).length > 1,
            etiket: m.etiket || ''
        });
        (m.cevaplar || []).forEach(c => {
            if (c.k !== K) return;
            out.push({
                tip: 'cevap', id: m.id,
                from: (c.from === 'ogretmen') ? 'ogretmen' : 'ogrenci',
                baslik: '', metin: c.metin || '', ts: c.ts || 0, tarih: c.tarih || '', toplu: false, etiket: ''
            });
        });
    });
    return out.sort((a, b) => (a.ts || 0) - (b.ts || 0));
}

/* ---------- gezinme ---------- */

function imGit(gorunum, lId, cId, si) {
    if (!imOgretmenMi()) return imCiz();
    imDurum = { gorunum: gorunum, lId: lId || null, cId: cId || null, si: (si == null ? null : si), tur: imDurum.tur };
    imCiz();
}
function imGeri() {
    if (!imOgretmenMi()) return imCiz();
    const d = imDurum;
    if (d.gorunum === 'thread') return imGit('ogrenci', d.lId, d.cId);
    if (d.gorunum === 'toplu') {
        if (d.tur === 'sinif') return imGit('sinif', d.lId);
        if (d.tur === 'seviye') return imGit('seviye');
        return imGit('seviye');
    }
    if (d.gorunum === 'ogrenci') return imGit('sinif', d.lId);
    if (d.gorunum === 'sinif') return imGit('seviye');
    imGit('seviye');
}
function imToplu(tur, lId, cId) {
    if (!imOgretmenMi()) return imCiz();
    imDurum = { gorunum: 'toplu', tur: tur, lId: lId || null, cId: cId || null, si: null };
    imCiz();
}

/* ---------- çizim ---------- */

function imYol() {
    const d = imDurum;
    const par = [`<button class="im-yol-tus" onclick="imGit('seviye')">${llIcon('kitaplar')} Seviyeler</button>`];
    if (d.lId) par.push(`<button class="im-yol-tus" onclick="imGit('sinif','${imJs(d.lId)}')">${behKacis(imSeviyeAd(d.lId))}</button>`);
    if (d.cId) par.push(`<button class="im-yol-tus" onclick="imGit('ogrenci','${imJs(d.lId)}','${imJs(d.cId)}')">${behKacis(imSinifAd(d.lId, d.cId))}</button>`);
    if (d.gorunum === 'thread' && d.si != null) {
        const s = imOgrenciler(d.lId, d.cId)[d.si];
        par.push(`<span class="im-yol-son">${behKacis(s ? s.name : 'Öğrenci')}</span>`);
    }
    if (d.gorunum === 'toplu') par.push(`<span class="im-yol-son">Toplu mesaj</span>`);
    return `<div class="im-yol">${par.join('<span class="im-yol-ayrac">›</span>')}</div>`;
}

function imCiz() {
    const kok = document.getElementById('imGovde');
    if (!kok) return;
    /* Ogrenci oturumu acikken ogretmen paneli hicbir sekilde cizilmez. */
    if (!imOgretmenMi()) {
        imDurum = { gorunum: 'seviye', lId: null, cId: null, si: null, tur: null };
        kok.innerHTML = `<div class="im-bos">${llIcon('uyari')}
            <p>Bu bölüm yalnızca öğretmen ve yöneticiler içindir.</p>
            <p class="im-bos-alt">Öğretmeninize mesaj yazmak için öğrenci panelindeki
            “Öğretmenimden Mesajlar” bölümünü kullanın.</p></div>`;
        kok.style.display = 'none';
        return;
    }
    if (!imVeriYukle()) {
        kok.innerHTML = `<div class="im-bos">${llIcon('uyari')}
            <p>Henüz seviye ve sınıf oluşturmadınız.</p>
            <p class="im-bos-alt">Listelerim bölümünden seviye ve sınıf ekleyince öğrencilerinize buradan mesaj gönderebilirsiniz.</p></div>`;
        return;
    }
    const d = imDurum;
    if (d.gorunum === 'sinif' && !d.lId) d.gorunum = 'seviye';
    if (d.gorunum === 'ogrenci' && (!d.lId || !d.cId)) d.gorunum = 'seviye';
    let govde = '';
    if (d.gorunum === 'seviye') govde = imSeviyeListesi();
    else if (d.gorunum === 'sinif') govde = imSinifListesi();
    else if (d.gorunum === 'ogrenci') govde = imOgrenciListesi();
    else if (d.gorunum === 'thread') govde = imThreadCiz();
    else if (d.gorunum === 'toplu') govde = imTopluCiz();
    /* Kok gorunumde yol cizgisi gereksiz (tek parca) -> gizle. */
    kok.innerHTML = (d.gorunum === 'seviye' ? '' : imYol()) + govde;
    const kut = kok.querySelector('.im-sohbet');
    if (kut) kut.scrollTop = kut.scrollHeight;
}

function imSeviyeListesi() {
    const sev = imSeviyeler();
    if (!sev.length) return `<div class="im-bos">${llIcon('uyari')}<p>Hiç seviye yok.</p></div>`;
    const satir = sev.map(lId => {
        const sn = imSiniflar(lId);
        let ogr = 0; sn.forEach(c => ogr += imOgrenciler(lId, c).length);
        const ok = imOkunmamisSeviye(lId);
        return `<div class="im-satir">
            <button class="im-satir-ana" onclick="imGit('sinif','${imJs(lId)}')">
                <span class="im-ikon">${llIcon('klasor')}</span>
                <span class="im-metin"><b>${behKacis(imSeviyeAd(lId))}</b>
                    <em>${sn.length} sınıf · ${ogr} öğrenci</em></span>
                ${imRozet(ok)}
                <span class="im-ok">›</span>
            </button>
            <button class="im-mesaj-tus" onclick="imToplu('seviye','${imJs(lId)}')" title="Bu seviyedeki tüm sınıflara mesaj">
                ${llIcon('duyuru')} Seviyeye yaz
            </button>
        </div>`;
    }).join('');
    return `<div class="im-baslik-satir">
            <h4>${llIcon('kitaplar')} Seviyeler</h4>
            <button class="im-hepsi-tus" onclick="imToplu('tum')">${llIcon('duyuru')} Tüm öğrencilerime yaz</button>
        </div>
        <p class="im-aciklama">Bir seviyeye yazarsanız o seviyedeki bütün sınıflara gider. Sınıfa girip tek bir öğrenciye de yazabilirsiniz.</p>
        <div class="im-liste">${satir}</div>`;
}

function imSinifListesi() {
    const lId = imDurum.lId;
    const sn = imSiniflar(lId);
    const satir = sn.length ? sn.map(cId => {
        const ok = imOkunmamisSinif(lId, cId);
        return `<div class="im-satir">
            <button class="im-satir-ana" onclick="imGit('ogrenci','${imJs(lId)}','${imJs(cId)}')">
                <span class="im-ikon">${llIcon('klasorAcik')}</span>
                <span class="im-metin"><b>${behKacis(imSinifAd(lId, cId))}</b>
                    <em>${imOgrenciler(lId, cId).length} öğrenci</em></span>
                ${imRozet(ok)}
                <span class="im-ok">›</span>
            </button>
            <button class="im-mesaj-tus" onclick="imToplu('sinif','${imJs(lId)}','${imJs(cId)}')" title="Yalnızca bu sınıfa mesaj">
                ${llIcon('duyuru')} Sınıfa yaz
            </button>
        </div>`;
    }).join('') : `<div class="im-bos">${llIcon('uyari')}<p>Bu seviyede sınıf yok.</p></div>`;
    return `<div class="im-baslik-satir">
            <h4>${llIcon('klasor')} ${behKacis(imSeviyeAd(lId))}</h4>
            <button class="im-hepsi-tus" onclick="imToplu('seviye','${imJs(lId)}')">${llIcon('duyuru')} Seviyenin tamamına yaz</button>
        </div>
        <div class="im-liste">${satir}</div>`;
}

function imOgrenciListesi() {
    const { lId, cId } = imDurum;
    const ogr = imOgrenciler(lId, cId);
    const satir = ogr.length ? ogr.map((s, si) => {
        const K = duyuruAnahtar(lId, cId, si);
        const ok = imOkunmamisAnahtar(K);
        const th = imThread(K);
        const son = th.length ? th[th.length - 1] : null;
        const onizle = son ? ((son.from === 'ogretmen' ? 'Siz: ' : '') + (son.metin || '').slice(0, 46)) : 'Henüz yazışma yok';
        return `<div class="im-satir">
            <button class="im-satir-ana" onclick="imGit('thread','${imJs(lId)}','${imJs(cId)}',${si})">
                <span class="im-ikon">${llIcon('kisi')}</span>
                <span class="im-metin"><b>${behKacis(s.name || ('Öğrenci ' + (si + 1)))}</b>
                    <em>${behKacis(onizle)}</em></span>
                ${imRozet(ok)}
                <span class="im-ok">›</span>
            </button>
        </div>`;
    }).join('') : `<div class="im-bos">${llIcon('uyari')}<p>Bu sınıfta öğrenci yok.</p></div>`;
    return `<div class="im-baslik-satir">
            <h4>${llIcon('klasorAcik')} ${behKacis(imSinifAd(lId, cId))}</h4>
            <button class="im-hepsi-tus" onclick="imToplu('sinif','${imJs(lId)}','${imJs(cId)}')">${llIcon('duyuru')} Sınıfın tamamına yaz</button>
        </div>
        <p class="im-aciklama">Bir öğrenciye tıklayınca yalnızca onunla yazışırsınız. Diğer öğrenciler bu yazışmayı göremez.</p>
        <div class="im-liste">${satir}</div>`;
}

function imThreadCiz() {
    const { lId, cId, si } = imDurum;
    const s = imOgrenciler(lId, cId)[si];
    if (!s) return `<div class="im-bos">${llIcon('uyari')}<p>Öğrenci bulunamadı.</p></div>`;
    const K = duyuruAnahtar(lId, cId, si);
    imOkuduIsaretle(K);
    const th = imThread(K);
    const balon = th.length ? th.map(b => `
        <div class="im-balon ${b.from === 'ogretmen' ? 'benim' : 'ogrenci'}">
            ${b.toplu ? `<span class="im-toplu-rozet">${llIcon('duyuru')} ${behKacis(b.etiket || 'Toplu mesaj')}</span>` : ''}
            ${b.baslik ? `<b class="im-balon-baslik">${behKacis(b.baslik)}</b>` : ''}
            <p>${behKacis(b.metin)}</p>
            <span class="im-balon-tarih">${behKacis(b.tarih)}</span>
        </div>`).join('') : `<p class="im-sohbet-bos">${llIcon('duyuru')} Henüz yazışma yok. İlk mesajı siz yazın.</p>`;
    return `<div class="im-baslik-satir">
            <h4>${llIcon('kisi')} ${behKacis(s.name || 'Öğrenci')}</h4>
            <span class="im-etiket-kucuk">${behKacis(imSeviyeAd(lId))} / ${behKacis(imSinifAd(lId, cId))}</span>
        </div>
        <div class="im-sohbet">${balon}</div>
        <div class="im-yaz">
            <input type="text" id="imYaziAlani" maxlength="1000" placeholder="${behKacis(s.name || 'Öğrenci')} için mesaj yazın…"
                onkeypress="if(event.key==='Enter') imBireBirGonder()">
            <button onclick="imBireBirGonder()">${llIcon('gonder')} Gönder</button>
        </div>
        <p class="im-gizlilik">${llIcon('anahtar')} Bu yazışmayı yalnızca siz ve bu öğrenci görebilir. Sınıftaki diğer öğrenciler göremez.</p>`;
}

function imTopluCiz() {
    const d = imDurum;
    const kapsam = { tur: d.tur, lId: d.lId, cId: d.cId };
    const alici = duyuruAlicilar(kapsam);
    const etiket = duyuruEtiket(kapsam);
    const gecmis = duyuruDepo()
        .filter(m => m.gonderen !== 'ogrenci' && (m.hedef || []).length > 1 && m.kapsam &&
            m.kapsam.tur === d.tur && (m.kapsam.lId || null) === (d.lId || null) && (m.kapsam.cId || null) === (d.cId || null))
        .sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const gec = gecmis.length ? gecmis.map(m => `
        <div class="im-gecmis-kayit">
            <div class="im-gecmis-ust">
                <span class="im-tarih">${behKacis(m.tarih || '')}</span>
                <button class="im-sil" onclick="imMesajSil('${imJs(m.id)}')" title="Mesajı geri çek">${llIcon('cop')}</button>
            </div>
            ${m.baslik ? `<b>${behKacis(m.baslik)}</b>` : ''}
            <p>${behKacis(m.metin || '')}</p>
            <div class="im-gecmis-alt">${llIcon('kisi')} ${(m.hedef || []).length} alıcı · ${llIcon('onay')} ${(m.okuyan || []).length} okudu</div>
        </div>`).join('') : `<p class="im-sohbet-bos">${llIcon('duyuru')} Bu kapsama henüz mesaj göndermediniz.</p>`;
    return `<div class="im-baslik-satir">
            <h4>${llIcon('duyuru')} Toplu mesaj</h4>
        </div>
        <div class="im-hedef-kutu">${llIcon('hedef')} <b>${alici.length}</b> öğrenciye gidecek — <em>${behKacis(etiket)}</em></div>
        <input type="text" id="imTopluBaslik" class="im-input" maxlength="80" placeholder="Başlık (isteğe bağlı)">
        <textarea id="imTopluMetin" class="im-metin" rows="4" maxlength="1000" placeholder="Mesajınızı yazın…" oninput="imSayac()"></textarea>
        <div class="im-yaz-alt">
            <span id="imSayacYazi" class="im-sayac">0 / 1000</span>
            <button class="im-gonder-tus" onclick="imTopluGonder()">${llIcon('gonder')} Gönder</button>
        </div>
        <div id="imDurumYazi" class="im-durum"></div>
        <p class="im-gizlilik">${llIcon('anahtar')} Toplu mesajda öğrenciler birbirinin adını, numarasını veya cevabını göremez. Cevaplar yalnızca size gelir.</p>
        <h5 class="im-alt-baslik">${llIcon('saat')} Bu kapsama gönderilenler</h5>
        <div class="im-gecmis">${gec}</div>`;
}

function imSayac() {
    const t = document.getElementById('imTopluMetin');
    const s = document.getElementById('imSayacYazi');
    if (t && s) s.innerText = t.value.length + ' / ' + DUYURU_SINIR;
}
function imDurumYaz(metin, iyi) {
    const el = document.getElementById('imDurumYazi');
    if (!el) return;
    el.className = 'im-durum ' + (iyi ? 'iyi' : 'kotu');
    el.innerHTML = (iyi ? llIcon('onay') : llIcon('uyari')) + ' ' + behKacis(metin);
    setTimeout(() => { const e2 = document.getElementById('imDurumYazi'); if (e2) { e2.innerHTML = ''; e2.className = 'im-durum'; } }, 4000);
}

function imKayitYaz(kayit) {
    duyuruDepo().push(kayit);
    if (duyuruDepo().length > 4000) duyuruDepo().splice(0, duyuruDepo().length - 4000);
    save();
}

function imBireBirGonder() {
    if (!imOgretmenMi()) return;
    const { lId, cId, si } = imDurum;
    const el = document.getElementById('imYaziAlani');
    if (!el) return;
    const metin = (el.value || '').trim();
    if (!metin) return;
    const s = imOgrenciler(lId, cId)[si];
    if (!s) return;
    const d = new Date();
    imKayitYaz({
        id: 'M' + d.getTime() + '-' + Math.floor(Math.random() * 1000),
        kapsam: { tur: 'ogrenci', lId: lId, cId: cId, si: si },
        etiket: imSeviyeAd(lId) + ' / ' + imSinifAd(lId, cId) + ' — ' + (s.name || 'Öğrenci'),
        baslik: '',
        metin: metin.slice(0, DUYURU_SINIR),
        ts: d.getTime(),
        tarih: duyuruZaman(d),
        gonderen: 'ogretmen',
        ozel: true,
        hedef: [duyuruAnahtar(lId, cId, si)],
        okuyan: [],
        cevaplar: []
    });
    el.value = '';
    imCiz();
}

function imTopluGonder() {
    if (!imOgretmenMi()) return;
    const d0 = imDurum;
    const kapsam = { tur: d0.tur, lId: d0.lId, cId: d0.cId };
    const metinEl = document.getElementById('imTopluMetin');
    const metin = metinEl ? (metinEl.value || '').trim() : '';
    if (!metin) return imDurumYaz('Boş mesaj gönderilemez.', false);
    const alicilar = duyuruAlicilar(kapsam);
    if (!alicilar.length) return imDurumYaz('Bu kapsamda hiç öğrenci yok.', false);
    const d = new Date();
    const basEl = document.getElementById('imTopluBaslik');
    const kayit = {
        id: 'M' + d.getTime() + '-' + Math.floor(Math.random() * 1000),
        kapsam: { tur: kapsam.tur, lId: kapsam.lId, cId: kapsam.cId },
        etiket: duyuruEtiket(kapsam),
        baslik: basEl ? (basEl.value || '').trim() : '',
        metin: metin.slice(0, DUYURU_SINIR),
        ts: d.getTime(),
        tarih: duyuruZaman(d),
        gonderen: 'ogretmen',
        hedef: alicilar.map(a => duyuruAnahtar(a.lId, a.cId, a.si)),
        okuyan: [],
        cevaplar: []
    };
    imKayitYaz(kayit);
    try {
        if (window.firebase && firebase.auth && firebase.auth().currentUser && window.db) {
            db.collection('sinifMesajlari').add({
                ogretmenUid: firebase.auth().currentUser.uid,
                mesajId: kayit.id, etiket: kayit.etiket, baslik: kayit.baslik, metin: kayit.metin,
                hedefSayi: alicilar.length,
                olusturma: firebase.firestore.FieldValue.serverTimestamp()
            }).catch(e => console.warn('Toplu mesaj bulut kaydı yapılamadı:', e));
        }
    } catch (e) { }
    if (metinEl) metinEl.value = '';
    if (basEl) basEl.value = '';
    imCiz();
    imDurumYaz(alicilar.length + ' öğrenciye gönderildi.', true);
}

function imMesajSil(id) {
    if (!imOgretmenMi()) return;
    llOnay('Bu mesaj tüm öğrencilerden kaldırılsın mı?', () => {
        const dep = duyuruDepo();
        const i = dep.findIndex(m => m.id === id);
        if (i > -1) dep.splice(i, 1);
        save();
        imCiz();
    }, { evet: 'Kaldır' });
}

/* Pop-up açıldığında çağrılır. */
function imAcildi() {
    if (!imOgretmenMi()) return imCiz();
    if (!imDurum || !imDurum.gorunum) imDurum = { gorunum: 'seviye', lId: null, cId: null, si: null, tur: null };
    if (imDurum.gorunum === 'toplu') imDurum.gorunum = 'seviye';
    imCiz();
}

window.imVar = imVar;
window.imOgretmenMi = imOgretmenMi;
window.imOgrenciOturumu = imOgrenciOturumu;
window.imAcildi = imAcildi;
window.imCiz = imCiz;
window.imGit = imGit;
window.imGeri = imGeri;
window.imToplu = imToplu;
window.imTopluGonder = imTopluGonder;
window.imBireBirGonder = imBireBirGonder;
window.imMesajSil = imMesajSil;
window.imSayac = imSayac;
window.imOkunmamisToplam = imOkunmamisToplam;
window.imThread = imThread;

/* ---------- ÖĞRENCİ: öğretmenine yeni mesaj yazabilir ---------- */

function ogrenciYeniMesaj(metin) {
    let g = null;
    try { g = JSON.parse(localStorage.getItem('logged_student') || 'null'); } catch (e) { return false; }
    if (!g || !metin || !metin.trim()) return false;
    if (typeof data === 'undefined' || !data) { try { data = JSON.parse(localStorage.getItem('schoolData') || 'null'); } catch (e) { } }
    if (!data) return false;
    const d = new Date();
    duyuruDepo().push({
        id: 'S' + d.getTime() + '-' + Math.floor(Math.random() * 1000),
        kapsam: { tur: 'ogrenci', lId: g.lId, cId: g.cId, si: g.sIdx },
        etiket: 'Öğrenciden mesaj',
        baslik: '',
        metin: metin.trim().slice(0, DUYURU_SINIR),
        ts: d.getTime(),
        tarih: duyuruZaman(d),
        gonderen: 'ogrenci',
        ad: g.name || 'Öğrenci',
        ozel: true,
        ogretmenOkudu: false,
        hedef: [duyuruAnahtar(g.lId, g.cId, g.sIdx)],
        okuyan: [duyuruAnahtar(g.lId, g.cId, g.sIdx)],
        cevaplar: []
    });
    save();
    return true;
}
window.ogrenciYeniMesaj = ogrenciYeniMesaj;

/* Öğrencinin kendi yazışma dizisi — yalnızca kendisine gelenler + kendi yazdıkları. */
function ogrenciThread() {
    let g = null;
    try { g = JSON.parse(localStorage.getItem('logged_student') || 'null'); } catch (e) { return []; }
    if (!g) return [];
    return imThread(duyuruAnahtar(g.lId, g.cId, g.sIdx));
}
window.ogrenciThread = ogrenciThread;

/* ==========================================================================
   LİSTE MENÜSÜ (01.11.2026) — öğretmen: "sınıf listelerinde bi güncelleme yapalım, sınav ve performans listeleri liste
   başlığına tıklayınca aşağıda çıksın, isim ekleme ve değiştirme kısmı sınav ve performans kısmında da eklenip
   çıkartılabilsin" (seçimi: «Liste» hapında açılır menü; isim kısmı hep açık).
   · Şeritteki «Liste» hapı açılır menü olur: Öğrenci Listesi · Performans · Sınavlar. Performans ve Sınavlar ayrı hap
     olmaktan çıkar (DOM'da gizli durur — eski çağrılar çalışır). Hap açık listeyi de yazar: «Liste · Sınavlar ▾».
     Başka bir moddayken «Liste»ye basınca son açılan liste gelir ve menü açılır; listedeyken basınca menü açılır / kapanır.
   · Performans ve Sınavlar listelerinde de üstte «Öğrenci Adı Soyadı… + Ekle» (hep açık; Öğrenci Listesi'ndekiyle aynı
     ekleme: güvenli giriş kodu), isimler yerinde değiştirilir, her satırda sil (aynı onay / işlem şifresi).
   ========================================================================== */
var LL_LISTE_AD = { liste: 'Öğrenci Listesi', hw: 'Performans', ex: 'Sınavlar' };
var llListeSon = 'liste';
function llListeMi(m) { return m === 'liste' || m === 'hw' || m === 'ex'; }
function llListeHap() { return document.querySelector('#llNotModlar .ll-mod-hap[data-mod="liste"]'); }
function llListeIkon(m) { var i = document.querySelector('#llNotModlar .ll-mod-hap[data-mod="' + m + '"] .hap-ikon'); return i ? i.outerHTML : ''; }
function llListeAlt(m) {                                              /* menüde ikinci satır */
    try {
        var lvl = data.levels[curLId], s = lvl && lvl.classes && lvl.classes[curCId];
        if (m === 'liste') return ((s && s.students) ? s.students.length : 0) + ' öğrenci · ad, numara, giriş kodu';
        var c = (lvl && lvl.config && lvl.config[m]) || [];
        return c.length ? c.map(function (x) { return x.n; }).join(' · ') : 'Başlık yok — ⚙ ile eklenir';
    } catch (e) { return ''; }
}
function llListeKur() {
    var serit = document.getElementById('llNotModlar'), b = llListeHap();
    if (!serit || !b || b.classList.contains('ll-liste-tetik')) return;
    serit.classList.add('ll-liste-menulu');                          /* CSS: Performans / Sınavlar hapları gizli */
    b.classList.add('ll-liste-tetik');
    b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
    b.title = 'Listeler: Öğrenci Listesi · Performans · Sınavlar';
    var alt = document.createElement('span'); alt.className = 'll-liste-alt'; alt.hidden = true; b.appendChild(alt);
    var ok = document.createElement('i'); ok.className = 'll-liste-ok'; ok.setAttribute('aria-hidden', 'true');
    ok.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.appendChild(ok);
    b.onclick = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } llListeTik(); };
}
function llListeHapGuncelle() {
    var b = llListeHap(); if (!b) return;
    var m = llNotModu, ic = llListeMi(m);
    if (ic) llListeSon = m;
    b.classList.toggle('aktif', ic);
    var alt = b.querySelector('.ll-liste-alt');
    if (alt) { var g = ic && m !== 'liste'; alt.textContent = g ? LL_LISTE_AD[m] : ''; alt.hidden = !g; }
    if (!ic) llListeMenuKapat();
}
function llListeTik() {
    if (!llListeMi(llNotModu)) llNotModSec(llListeSon);              /* başka moddan: son açılan liste hemen gelir */
    if (llListeMenuAcik()) llListeMenuKapat(); else llListeMenuAc();
}
function llListeMenuAcik() { var m = document.getElementById('llListeMenu'); return !!(m && !m.hidden); }
function llListeMenuAc() {
    var b = llListeHap(); if (!b) return;
    var m = document.getElementById('llListeMenu');
    if (!m) {
        m = document.createElement('div'); m.id = 'llListeMenu'; m.className = 'll-liste-menu'; m.setAttribute('role', 'menu');
        m.setAttribute('aria-label', 'Listeler'); m.hidden = true;
        m.addEventListener('click', function (e) {
            var t = e.target && e.target.closest ? e.target.closest('[data-llm]') : null; if (!t) return;
            e.preventDefault(); llListeMenuKapat(); llNotModSec(t.getAttribute('data-llm'));
        });
        m.addEventListener('keydown', function (e) {                   /* ↑ ↓ ile gezinme */
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            var L = [].slice.call(m.querySelectorAll('[data-llm]')), i = L.indexOf(document.activeElement);
            i = (i + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length; if (L[i]) L[i].focus(); e.preventDefault();
        });
        document.body.appendChild(m);
    }
    m.innerHTML = ['liste', 'hw', 'ex'].map(function (k) {
        var s = llNotModu === k;
        return '<button type="button" role="menuitemradio" aria-checked="' + s + '" data-llm="' + k + '" class="ll-liste-oge' + (s ? ' secili' : '') + '">' +
            llListeIkon(k) + '<span class="ll-liste-ad"><b>' + LL_LISTE_AD[k] + '</b><small>' + behKacis(llListeAlt(k)) + '</small></span>' +
            (s ? '<i class="ll-liste-isaret" aria-hidden="true">✓</i>' : '') + '</button>';
    }).join('');
    var r = b.getBoundingClientRect();
    m.hidden = false;
    m.style.left = Math.max(8, Math.min(r.left, window.innerWidth - m.offsetWidth - 8)) + 'px';
    m.style.top = (r.bottom + 6) + 'px';
    b.setAttribute('aria-expanded', 'true');
    var o = m.querySelector('.secili') || m.querySelector('[data-llm]');
    if (o) { try { o.focus({ preventScroll: true }); } catch (e) { } }
}
function llListeMenuKapat() {
    var m = document.getElementById('llListeMenu'); if (m) m.hidden = true;
    var b = llListeHap(); if (b) b.setAttribute('aria-expanded', 'false');
}
document.addEventListener('pointerdown', function (e) {
    if (!llListeMenuAcik()) return;
    var m = document.getElementById('llListeMenu'), b = llListeHap();
    if ((m && m.contains(e.target)) || (b && b.contains(e.target))) return;
    llListeMenuKapat();
}, true);
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && llListeMenuAcik()) { e.stopPropagation(); llListeMenuKapat(); var b = llListeHap(); if (b) { try { b.focus(); } catch (x) { } } }
}, true);
window.addEventListener('resize', function () { if (llListeMenuAcik()) llListeMenuKapat(); });
window.addEventListener('scroll', function (e) {
    var m = document.getElementById('llListeMenu');
    if (llListeMenuAcik() && !(m && e.target && m.contains && e.target.nodeType === 1 && m.contains(e.target))) llListeMenuKapat();
}, true);
/* PERFORMANS VE SINAVLAR AÇIKTA (02.12.2026) — öğretmen: "bi sınıfa girince liste açılıyor ya en başta, listeye basınca
   performans ve sınavlar ekstra basınca listeleniyor, bu iki başlık listenin yanında açık şekilde görünsün".
   «Liste» hapı artık açılır menü DEĞİL: Performans ve Sınavlar şeritte kendi haplarıyla, Liste'nin hemen yanında
   (index.html: Liste · Performans · Sınavlar · Kurayla Seç · Görev Gönder · Etkinlikler · Genel Sonuç). Hap açık olan
   modu llNotModSec'in kendisi işaretler. Menü işlevleri (llListeKur, llListeMenuAc…) yerinde ama çağrılmıyor —
   llNotModSec artık sarmalanmıyor. Performans / Sınavlar'daki isim ekleme, isim değiştirme ve silme aynen. */

/* Performans / Sınavlar: üstte isim ekleme (hep açık), satırlarda isim yerinde, sil */
function llIsimEkleSatiri(type, table) {
    if (!table || !table.parentElement) return;
    var id = 'llIsimEkle_' + type, k = document.getElementById(id);
    if (!k) {
        k = document.createElement('div'); k.id = id; k.className = 'll-isim-ekle';
        k.innerHTML = '<input type="text" class="ll-isim-ekle-ad" placeholder="Öğrenci Adı Soyadı..." aria-label="Yeni öğrencinin adı soyadı"' +
            ' onkeydown="if(event.key===\'Enter\'){event.preventDefault(); llIsimEkle(this);}">' +
            '<button type="button" class="btn-add" data-i18n="g.ekle" onclick="llIsimEkle(this)">+ Ekle</button>';
    }
    var ds = document.getElementById('donemSerit_' + type);
    var hedef = (ds && ds.parentElement === table.parentElement) ? ds : table;
    if (k.parentElement !== table.parentElement || k.nextElementSibling !== hedef) table.parentElement.insertBefore(k, hedef);
}
function llIsimEkle(el) {
    var k = el && el.closest ? el.closest('.ll-isim-ekle') : null, inp = k ? k.querySelector('input') : null;
    if (!inp) return;
    var ad = inp.value.trim();
    if (!ad) { try { inp.focus(); } catch (e) { } return; }
    var asil = document.getElementById('singleStuName');
    if (!asil || typeof addSingleStudent !== 'function') return;
    asil.value = ad; addSingleStudent();                              /* Öğrenci Listesi'ndekiyle aynı yol (kod, kayıt) */
    inp.value = ''; try { inp.focus(); } catch (e) { }
}
function llNotIsimDegis(si, v) {
    if (!String(v == null ? '' : v).trim()) { renderGrades(llNotModu === 'ex' ? 'ex' : 'hw'); return; }   /* boşsa eski ad geri */
    updateStudentName(si, v);
}
function llNotSilHucre(row, si) {
    var c = row.insertCell(); c.className = 'll-not-sil';
    c.innerHTML = '<button type="button" class="big-action-btn delete-btn" onclick="deleteStu(' + si + ')" title="Öğrenciyi sil">' + llIcon('cop') + '</button>';
}
window.llIsimEkle = llIsimEkle; window.llNotIsimDegis = llNotIsimDegis; window.llListeMenuKapat = llListeMenuKapat;

/* ==========================================================================
   BOŞ SATIR (02.11.2026) — öğretmen: "sınıf listelerinde en son öğrencinin altında her zaman bi satır boş
   kalsın yeni öğrenci eklenmek istediğinde altta yer olsun, bi öğrenci eklenirse tekrar boş bi satır eklensin".
   · Öğrenci Listesi, Performans ve Sınavlar tablolarının sonunda (tfoot — sayımlar ve eski seçiciler
     yalnız öğrencileri görsün) hep bir boş satır.
   · Ada yazıp Enter (ya da Tab) → öğrenci eklenir (addSingleStudent yolu: giriş kodu, kayıt), tablolar
     yeniden çizilir, altına yeni boş satır gelir, imleç oraya geçer: art arda yazılabilir.
   · Alandan çıkınca da eklenir (kısa beklemeyle: başka yere yapılan tıklama işini bitirsin); imleç
     gittiği alanda kalır. Adı yazıp okul no kutusuna dönen, yeni öğrencinin okul nosuna geçer.
   · Öğrenci Listesi'nde okul no önce yazıldıysa yeni öğrenciye işlenir. Esc boş satırı temizler.
   · Üstteki «+ Ekle» kutuları yerinde.
   ========================================================================== */
function llBosSatirStu(table, n) {
    if (!table) return;
    var tf = table.createTFoot();
    tf.innerHTML = '';
    var r = tf.insertRow();
    r.className = 'll-bos-satir';
    r.innerHTML =
        '<td class="ll-bos-sira">' + (n + 1) + '</td>' +
        '<td style="text-align:center;"><input type="text" class="student-no-input ll-bos-no" placeholder="—" inputmode="numeric"' +
            ' maxlength="6" autocomplete="off" title="Okul numarası (isteğe bağlı)" aria-label="Yeni öğrencinin okul numarası"' +
            ' onkeydown="llBosTus(event, this)"></td>' +
        '<td><input type="text" class="student-name-input ll-bos-ad" placeholder="+ Yeni öğrenci adı" autocomplete="off"' +
            ' aria-label="Yeni öğrencinin adı soyadı" onkeydown="llBosTus(event, this)" onblur="llBosBirak(this)"></td>' +
        '<td colspan="3" class="ll-bos-not">Adını yaz, Enter\'a bas — giriş kodu kendiliğinden verilir</td>';
}
function llBosSatirNot(table, type, kolon) {
    if (!table) return;
    var tf = table.createTFoot();
    tf.innerHTML = '';
    var r = tf.insertRow();
    r.className = 'll-bos-satir';
    r.innerHTML =
        '<td><input type="text" class="student-name-input ll-bos-ad" placeholder="+ Yeni öğrenci adı" autocomplete="off"' +
            ' aria-label="Yeni öğrencinin adı soyadı" onkeydown="llBosTus(event, this)" onblur="llBosBirak(this)"></td>' +
        '<td colspan="' + ((kolon || 0) + 2) + '" class="ll-bos-not">Adını yaz, Enter\'a bas — öğrenci listeye eklenir</td>';
}
function llBosTus(e, inp) {
    if (!e || !inp) return;
    if (!inp.classList.contains('ll-bos-ad')) {                  /* okul no: Enter ada geçer (ad yazılıysa ekler) */
        if (e.key === 'Enter') {
            e.preventDefault();
            var ad = inp.closest('tr') ? inp.closest('tr').querySelector('.ll-bos-ad') : null;
            if (ad && ad.value.trim()) llBosEkle(ad, 'sonraki'); else if (ad) ad.focus();
        }
        return;
    }
    if ((e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) && inp.value.trim()) {
        e.preventDefault();
        llBosEkle(inp, 'sonraki');
    } else if (e.key === 'Escape') {
        inp.value = '';
        var no = inp.closest('tr') ? inp.closest('tr').querySelector('.ll-bos-no') : null;
        if (no) no.value = '';
    }
}
function llBosBirak(inp) {
    if (!inp || inp.__llBosEklendi || !inp.value.trim()) return;
    setTimeout(function () {
        if (inp.__llBosEklendi || !inp.isConnected || !inp.value.trim()) return;
        if (document.activeElement === inp) return;              /* geri döndü */
        llBosEkle(inp, 'yerinde');
    }, 160);
}
/* odaklı alanın tablodaki yeri: yeniden çizimden sonra aynı alana dönülür */
function llOdakAdres(el) {
    try {
        if (!el || !el.closest) return null;
        var t = el.closest('#stuTable, #hwTable, #exTable');
        if (!t) return null;
        var tr = el.closest('tr');
        if (tr && tr.classList.contains('ll-bos-satir')) return { t: t.id, bos: true, no: el.classList.contains('ll-bos-no') };
        var satirlar = [].slice.call(t.querySelectorAll('tbody tr')), ri = satirlar.indexOf(tr);
        var alanlar = tr ? [].slice.call(tr.querySelectorAll('input, button')) : [], ai = alanlar.indexOf(el);
        return (ri < 0 || ai < 0) ? null : { t: t.id, ri: ri, ai: ai };
    } catch (e) { return null; }
}
function llBosEkle(inp, odak) {
    if (!inp || inp.__llBosEklendi) return;
    var ad = inp.value.trim();
    if (!ad) return;
    var sinif = null;
    try { sinif = data.levels[curLId].classes[curCId]; } catch (e) { sinif = null; }
    var asil = document.getElementById('singleStuName');
    if (!sinif || !asil || typeof addSingleStudent !== 'function') return;
    inp.__llBosEklendi = true;
    var tr = inp.closest('tr'), tablo = inp.closest('table'), tid = tablo ? tablo.id : 'stuTable';
    var noInp = tr ? tr.querySelector('.ll-bos-no') : null, no = noInp ? noInp.value : '';
    var adres = (odak === 'yerinde') ? llOdakAdres(document.activeElement) : null;
    if (!Array.isArray(sinif.students)) sinif.students = [];
    var once = sinif.students.length, eski = asil.value;
    asil.value = ad;
    try { addSingleStudent(); } finally { asil.value = eski; }       /* üstteki kutuda yazılan kalsın */
    var L = sinif.students;
    if (L.length > once && no) {
        var temiz = String(no).replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '').slice(0, 6);
        if (temiz) { L[L.length - 1].numara = temiz; save(); renderStudents(); }
    }
    var t = document.getElementById(tid), hedef = null;
    if (!t) return;
    if (odak === 'sonraki') hedef = t.querySelector('tfoot .ll-bos-ad');
    else if (adres && adres.bos && adres.t === tid && adres.no) {
        var sat = t.querySelectorAll('tbody tr'), son = sat[sat.length - 1];   /* yeni öğrencinin okul nosu */
        hedef = son ? son.querySelector('.student-no-input') : null;
    } else if (adres && adres.bos) {
        var t2 = document.getElementById(adres.t);
        hedef = t2 ? t2.querySelector('tfoot ' + (adres.no ? '.ll-bos-no' : '.ll-bos-ad')) : null;
    } else if (adres) {
        var t3 = document.getElementById(adres.t), rows = t3 ? t3.querySelectorAll('tbody tr') : [], row = rows[adres.ri];
        hedef = row ? row.querySelectorAll('input, button')[adres.ai] : null;
    }
    if (hedef && hedef.focus) { try { hedef.focus(); } catch (e) { } }
}
window.llBosTus = llBosTus; window.llBosBirak = llBosBirak; window.llBosEkle = llBosEkle;

/* ==========================================================================
   KURA NUMARAYLA (01.11.2026) — öğretmen: "bi öğretmen sınıf açtığında kura çekmek istediğinde sınıfta 30 öğrenci varmış
   gbi 30 sayıdan kura çekilsin ama öğretmen listeye öğrenci eklediğinde bu 30 hayali öğrenci rakamı sıfırlansın, amaç
   isimleri eklenmeyen öğrencilerin sıra numarasından kura çekmek, öğretmen isim eklese bile isterse bu şekilde öğrenci
   sayısı kadar rakam girerek kura çekebilmeli, kura kısmında bu özelliğe vurgu da ekleyelim".
   · Sınıfta isim yoksa kura 1–30 arası sıra numarasından çekilir (sayı değiştirilebilir); her kura başlığının kendi numara
     havuzu var, çekilen numara o başlıkta tükenene dek yeniden gelmez. İsim eklenince bu hayali 30 sıfırlanır: kura
     isimlerden çekilir.
   · İsimler varken de «Numarayla çek» açılıp öğrenci sayısı yazılabilir (isimleri eksik sınıf).
   · Kura bölümünün başında vurgulu kart (Numarayla kura): ne olduğu, aralık (1–N), öğrenci sayısı, anahtar.
   · Veri: sınıfta kuraNo = { n, oto (isimsiz sınıfın hayali sayısı), acik (isimler varken açık), gecmis: { no: [renk…] } }.
   · Havuzlar artık sınıf başına (önce sınıf değişince bir öncekinin sırası taşınabiliyordu).
   ========================================================================== */
var KURA_NO_VARSAYILAN = 30;
function kuraHavuzAnah(type) { return (curLId || '') + ':' + (curCId || '') + ':' + type; }
function kuraAktifSinif() { try { return data.levels[curLId].classes[curCId] || null; } catch (e) { return null; } }
function kuraNoHavuzSil() {
    var on = (curLId || '') + ':' + (curCId || '') + ':#';
    Object.keys(pools).forEach(function (k) { if (k.indexOf(on) === 0) delete pools[k]; });
}
function kuraNoDurum(cls) {                                          /* { acik, n, oto } — isim eklenince hayali sayı sıfırlanır */
    cls = cls || kuraAktifSinif();
    if (!cls) return { acik: false, n: KURA_NO_VARSAYILAN, oto: false };
    var bos = !(cls.students && cls.students.length), k = cls.kuraNo;
    if (!bos && k && k.oto) { delete cls.kuraNo; k = null; kuraNoHavuzSil(); try { save(); } catch (e) { } }
    var n = (k && k.n >= 1) ? Math.min(99, Math.round(k.n)) : (bos ? KURA_NO_VARSAYILAN : cls.students.length);
    return { acik: bos || !!(k && k.acik), n: n, oto: bos };
}
function kuraNoKur(cls, kn) {                                        /* veri kaydı (yoksa) */
    var k = cls.kuraNo;
    if (!k) k = cls.kuraNo = { n: kn.n, gecmis: {} };
    if (kn.oto) { k.oto = true; delete k.acik; } else { k.acik = true; delete k.oto; }
    if (!k.gecmis) k.gecmis = {};
    if (!(k.n >= 1)) k.n = kn.n;
    return k;
}
function kuraNoSayi(v) {                                             /* «Öğrenci sayısı» */
    var cls = kuraAktifSinif(); if (!cls) return;
    var n = Math.max(1, Math.min(99, parseInt(v, 10) || 0)), kn = kuraNoDurum(cls);
    if (!n) { kuraNoCiz(); return; }
    var k = kuraNoKur(cls, kn);
    if (!kn.acik) k.acik = false;                                     /* kapalıyken yalnız sayı saklanır */
    if (k.n !== n) { k.n = n; k.gecmis = {}; kuraNoHavuzSil(); }      /* sayı değişince numara havuzu baştan */
    save(); renderActivityStatus();
}
function kuraNoAcKapa(acik) {                                        /* isimler varken «Numarayla çek» */
    var cls = kuraAktifSinif(); if (!cls || !(cls.students && cls.students.length)) return;
    if (acik) { var k = kuraNoKur(cls, { n: (cls.kuraNo && cls.kuraNo.n) || cls.students.length, oto: false }); k.acik = true; }
    else if (cls.kuraNo) cls.kuraNo.acik = false;
    var d = document.getElementById('luckyStudent'); if (d) d.innerText = 'Öğrenci Seçin';
    var t = document.getElementById('activityType'); if (t) t.innerHTML = '';
    save(); renderActivityStatus();
}
function kuraNoYaz(disp, no, son) {
    disp.innerHTML = '<span class="kura-no-sonuc' + (son ? ' son' : '') + '"><b>' + no + '</b><small>' + (son ? 'numaralı öğrenci' : 'sıra no') + '</small></span>';
}
function kuraNoCek(cls, kn, type, color) {
    var hk = kuraHavuzAnah('#' + type), N = kn.n;
    if (pools[hk]) pools[hk] = pools[hk].filter(function (x) { return x >= 1 && x <= N; });
    if (!pools[hk] || !pools[hk].length) pools[hk] = Array.from({ length: N }, function (_, i) { return i + 1; });
    var disp = document.getElementById('luckyStudent'), count = 0;
    var int = setInterval(function () {
        kuraNoYaz(disp, 1 + Math.floor(Math.random() * N));
        if (++count > 20) {
            clearInterval(int);
            var no = pools[hk].splice(Math.floor(Math.random() * pools[hk].length), 1)[0];
            kuraNoYaz(disp, no, true);
            document.getElementById('activityType').innerHTML = llIcon('hedef') + ' ' + behKacis(type || '');
            var k = kuraNoKur(cls, kn); k.n = N;
            (k.gecmis[no] = k.gecmis[no] || []).push(color);
            llKuraSesi();
            save(); renderActivityStatus();
        }
    }, 80);
}
function kuraNoCiz() {                                               /* kura bölümünün başındaki vurgulu kart */
    var kap = document.getElementById('llAracKura'), lb = document.getElementById('luckyBox');
    if (!kap || !lb) return;
    var kart = document.getElementById('kuraNoKart');
    if (!kart) { kart = document.createElement('div'); kart.id = 'kuraNoKart'; kart.className = 'kura-no-kart'; kart.setAttribute('role', 'region'); kart.setAttribute('aria-label', 'Numarayla kura'); }
    if (kart.nextElementSibling !== lb) lb.parentNode.insertBefore(kart, lb);
    var cls = kuraAktifSinif(); if (!cls) { kart.hidden = true; return; }
    kart.hidden = false;
    var kn = kuraNoDurum(cls), isimli = !kn.oto, aralik = '1–' + kn.n;
    var ac = document.activeElement, yaziyor = ac && kart.contains(ac) && ac.type === 'number';
    kart.classList.toggle('acik', kn.acik);
    var metin = kn.oto
        ? 'Bu sınıfa henüz isim eklenmedi: kura <b>' + aralik + '</b> arası <b>sıra numarasından</b> çekilir — sınıfta ' + kn.n + ' öğrenci varmış gibi. İsimleri ekleyince kura isimlerden çekilir.'
        : (kn.acik
            ? 'Kura isimlerden değil, <b>' + aralik + '</b> arası <b>sıra numarasından</b> çekiliyor. İsimleri eklenmemiş öğrencilerin de sırası gelir.'
            : 'İsimleri eklenmemiş öğrencin mi var? Sağdaki <b>Numarayla çek</b> anahtarını aç, öğrenci sayısını yaz: kura <b>sıra numarasından</b> çekilsin.');
    var h = '<div class="kura-no-rozet" aria-hidden="true"><small>No</small><b>' + aralik + '</b></div>' +
        '<div class="kura-no-metin"><div class="kura-no-bas">Numarayla kura <span class="kura-no-yeni">YENİ</span></div><p>' + metin + '</p></div>' +
        '<div class="kura-no-ayar">' +
        '<label class="kura-no-sayi"><span>Öğrenci sayısı</span><input type="number" min="1" max="99" inputmode="numeric" value="' + kn.n + '"' + (kn.acik ? '' : ' disabled') +
        ' onchange="kuraNoSayi(this.value)" onkeydown="if(event.key===\'Enter\'){event.preventDefault(); this.blur();}" aria-label="Kaç numaradan çekilsin (öğrenci sayısı)"></label>' +
        (isimli ? '<label class="kura-no-anahtar"><input type="checkbox"' + (kn.acik ? ' checked' : '') + ' onchange="kuraNoAcKapa(this.checked)"><i aria-hidden="true"></i><span>Numarayla çek</span></label>' : '') +
        '</div>';
    if (!yaziyor) kart.innerHTML = h;
}
function kuraNoDurumCiz(kn, cls) {                                   /* numara kurasında: çekilen numaralar (her renk bir başlık) */
    var t = document.getElementById('activityStatusTable'); if (!t || !t.parentNode) return;
    var d = document.getElementById('kuraNoDurum');
    if (!d) { d = document.createElement('div'); d.id = 'kuraNoDurum'; d.className = 'kura-no-durum'; t.parentNode.insertBefore(d, t); }
    d.hidden = !kn.acik; t.style.display = kn.acik ? 'none' : '';
    if (!kn.acik) return;
    var G = (cls.kuraNo && cls.kuraNo.gecmis) || {}, h = '', i;
    for (i = 1; i <= kn.n; i++) {
        var R = G[i] || [];
        h += '<span class="kura-no-cip' + (R.length ? ' cekildi' : '') + '" title="' + i + '. sıra' + (R.length ? ' — ' + R.length + ' kez çekildi' : '') + '"><b>' + i + '</b><i>' +
            R.map(function (c) { return '<em style="background:' + behKacis(c) + '"></em>'; }).join('') + '</i></span>';
    }
    d.innerHTML = '<div class="kura-no-durum-bas"><b>Çekilen numaralar</b> <span>— renkli nokta: o kura başlığında çekildi; bir başlıkta numaralar bitince havuz baştan dolar</span></div><div class="kura-no-izgara">' + h + '</div>';
}
window.kuraNoSayi = kuraNoSayi; window.kuraNoAcKapa = kuraNoAcKapa;
