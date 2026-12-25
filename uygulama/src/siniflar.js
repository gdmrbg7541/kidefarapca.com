'use strict';
/* Öğretmenin sitedeki kurum ve sınıf listesini uygulamanın diline çevirir.
   Seviye tanıma sitedekiyle aynıdır (hesap/listelerim.js › llSeviyeTani). */
const { SINIFLAR } = require('./ayar');
const HARF = 'A-Za-zÇĞİIÖŞÜçğıiöşü';
const SIRA = { 'birinci': 1, 'ikinci': 2, 'üçüncü': 3, 'ucuncu': 3, 'dördüncü': 4, 'dorduncu': 4, 'beşinci': 5, 'besinci': 5,
  'altıncı': 6, 'altinci': 6, 'yedinci': 7, 'sekizinci': 8, 'dokuzuncu': 9, 'onuncu': 10,
  'beşler': 5, 'besler': 5, 'altılar': 6, 'altilar': 6, 'yediler': 7, 'sekizler': 8, 'dokuzlar': 9 };
const ROMA = { V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10, XI: 11, XII: 12 };

function seviyeNo(ad) {
  const s = String(ad == null ? '' : ad).trim();
  let no = 0;
  for (const m of s.matchAll(/\d+/g)) if (m[0].length < 4) { no = parseInt(m[0], 10); break; }
  if (!no && !/\d/.test(s.replace(/\d{4,}/g, ''))) {
    const bol = new RegExp('[^' + HARF + ']+');
    const kucuk = s.toLocaleLowerCase('tr-TR').split(bol).filter(Boolean);
    for (let i = 0; i < kucuk.length && !no; i++) {
      if (kucuk[i] === 'on' && kucuk[i + 1] === 'birinci') no = 11;
      else if (kucuk[i] === 'on' && kucuk[i + 1] === 'ikinci') no = 12;
      else no = SIRA[kucuk[i]] || 0;
    }
    if (!no) for (const t of s.split(bol)) if (ROMA[t]) { no = ROMA[t]; break; }
  }
  return no >= 1 && no <= 12 ? no : 0;
}

/* → [{ id, ad, siniflar: [{ lId, cId, ad, no }] }] — kitabı olmayan sınıflar (no: 0) da listelenir. */
function kurumlar(userData) {
  let d = userData;
  if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = null; } }
  if (!d || !d.levels) return [];
  const K = d.kurumlar || {}, grup = new Map(Object.keys(K).map((id) => [id, []]));
  const sira = [...new Set([...(d.levelOrder || []), ...Object.keys(d.levels)])];
  for (const lId of sira) {
    const l = d.levels[lId];
    if (!l) continue;
    const k = K[l.kurumId] ? l.kurumId : '';
    if (!grup.has(k)) grup.set(k, []);
    for (const [cId, c] of Object.entries(l.classes || {})) {
      const n = seviyeNo(l.name) || seviyeNo(c && c.name);
      grup.get(k).push({ lId, cId, ad: String((c && c.name) || l.name || 'Sınıf'), no: SINIFLAR[n] ? n : 0 });
    }
  }
  return [...grup].filter(([, s]) => s.length)
    .map(([id, siniflar]) => ({ id, ad: String((K[id] && K[id].name) || 'Sınıflarım'), siniflar }));
}

module.exports = { seviyeNo, kurumlar };
