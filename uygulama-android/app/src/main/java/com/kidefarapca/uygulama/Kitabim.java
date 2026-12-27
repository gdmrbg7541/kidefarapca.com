package com.kidefarapca.uygulama;

import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Öğrencinin kitabı (Geylani, 27.12.2026: «öğrenci uygulamada giriş yapınca her şey insin o sınıfla ilgili, tabi kitabını da seçsin,
 * ve değiştirebilsin»). Seçim ekranı sitededir (sistem/kitabim.js); burada seçilen kitapla sınıfın bütün bölümleri iner.
 * Kurallar bilgisayardakiyle aynıdır: uygulama/src/uygulama.js › kitabim.
 * Kayıt: siniflar («7» ya da «5,7»; yoksa hak yok), kitap_{öğrenci}, ogrPaket (öğrencinin seçimiyle inen bölümler), mobilOnay.
 */
final class Kitabim {
    private static final String ON = "kitap_";
    private final Kidef u;
    Kitabim(Kidef u) { this.u = u; }

    private boolean ogrenci() { return Hak.ogrenciMi(u.kayit.getString("rol", "")); }
    private Set<Integer> siniflar() {
        Set<Integer> s = new HashSet<>();
        for (String x : u.kayit.getString("siniflar", "").split(",")) if (!x.isEmpty()) s.add(Integer.parseInt(x));
        return s;
    }
    /** Giren öğrencinin seçtiği kitap; sınıfı değiştiyse eski kitabı sayılmaz. */
    private String kitap() {
        String k = u.kayit.getString(ON + u.kayit.getString("uid", ""), "");
        return ogrenci() && siniflar().contains(Paketler.kitapNo(k)) ? k : "";
    }
    /** Bu telefonda giren öğrencilerin seçtikleri birlikte durur: kardeşlerin kitabı birbirini silmesin. */
    private List<String> secilenler() {
        List<String> L = new ArrayList<>();
        for (Map.Entry<String, ?> e : u.kayit.getAll().entrySet()) if (e.getKey().startsWith(ON)) L.add(String.valueOf(e.getValue()));
        return L;
    }
    /** Öğrenci bu bölümü indirebilir ve açabilir mi? */
    boolean acik(String id) {
        Paketler.Paket p = Paketler.HEPSI.get(id);
        long t = System.currentTimeMillis(), son = u.kayit.getLong("sonGorulen", 0);
        return p != null && p.no != 0 && p.no == Paketler.kitapNo(kitap()) && !Hak.sureDoldu(u.kayit.getLong("giris", 0), t, son);
    }
    /** Öğrencinin inmiş kitabı internetsiz açılsın mı? */
    boolean acikMi() { String k = kitap(); return !k.isEmpty() && acik("k" + Paketler.kitapNo(k)); }
    private Set<String> benim() { return new HashSet<>(u.kayit.getStringSet("ogrPaket", Collections.emptySet())); }
    /** Bölüm inerken atlanacak baskılar; öğretmende hepsi iner, öğretmenin indirdiği bölüm öğrencinin seçimiyle daralmaz. */
    String haric(String id) {
        Paketler.Paket p = Paketler.HEPSI.get(id);
        return ogrenci() && p != null && p.no != 0 && benim().contains(id) ? Paketler.haric(p.no, secilenler()) : "";
    }
    /** Bölüm indi: öğretmen indirdiyse artık öğretmenindir, öğrencinin kitap değişikliğiyle silinmez. */
    void indi(String id) {
        Set<String> s = benim();
        if (!ogrenci() && s.remove(id)) u.kayit.edit().putStringSet("ogrPaket", s).apply();
    }
    private boolean inmis(String kitap) {
        Set<String> gerek = new HashSet<>(Paketler.KITAP.get(kitap)); gerek.add(kitap);
        for (String id : Paketler.sinifinki(Paketler.kitapNo(kitap))) {
            Depo.Liste l = u.depo.liste(id);
            if (l == null) return false;
            for (String h : l.haric().split(",")) if (gerek.contains(h)) return false;
        }
        return true;
    }

    /** → hata yazısı ya da "" */
    String sec(String kitap, boolean mobil) {
        int no = Paketler.kitapNo(kitap);
        if (!ogrenci() || !u.kayit.contains("siniflar")) return "Kitabın öğretmenin seni sınıfına alınca açılır.";
        if (!siniflar().contains(no)) return "Bu kitap senin sınıfının değil.";
        List<String> ids = Paketler.sinifinki(no);
        String alan = ON + u.kayit.getString("uid", ""), once = u.kayit.getString(alan, "");
        Set<String> benim = benim();
        for (String id : ids) if (u.depo.liste(id) == null) benim.add(id);
        SharedPreferences.Editor e = u.kayit.edit().putString(alan, kitap).putStringSet("ogrPaket", benim).putBoolean("mobilOnay", mobil).putBoolean("kitapDegisti", true);
        if (!once.isEmpty() && !once.equals(kitap) && inmis(once)) e.putString("once", once);
        e.apply();
        /* süren indirme varsa yeni kitapla baştan kurulsun: inmiş dosyalar yeniden inmez */
        u.yenidenBasla();
        if (mobil || u.sinirsizAg()) u.indir(ids); else u.iste(ids);
        return "";
    }
    /** Durdurunca önceki kitap cihazda tam duruyorsa ona dönülür. */
    void durdur() {
        String once = u.kayit.getString("once", "");
        u.iptalEt();
        if (!once.isEmpty() && inmis(once)) u.kayit.edit().putString(ON + u.kayit.getString("uid", ""), once).remove("once").apply();
    }
    /** Mobil veriye geçilirse öğrencinin izin vermediği büyük indirme durur, kablosuzda sürer. */
    boolean beklemeli() { return ogrenci() && !u.sinirsizAg() && u.internetVar() && !u.kayit.getBoolean("mobilOnay", false); }
    boolean mobilIzinli() { return ogrenci() && u.internetVar() && u.kayit.getBoolean("mobilOnay", false); }

    /** Seçilen kitap inince, öğrencinin seçimiyle inmiş ama artık kimsenin seçmediği sınıflar silinir; öğretmenin indirdiğine dokunulmaz. → silinen var mı */
    boolean ayikla() {
        String k = kitap();
        if (k.isEmpty() || !inmis(k)) return false;
        Set<Integer> gerek = new HashSet<>();
        for (String x : secilenler()) gerek.add(Paketler.kitapNo(x));
        Set<String> benim = benim(), kalan = new HashSet<>();
        for (String id : benim) if (gerek.contains(Paketler.HEPSI.get(id).no)) kalan.add(id); else u.depo.sil(id);
        if (kalan.size() == benim.size() && !u.kayit.contains("kitapDegisti")) return false;
        u.kayit.edit().putStringSet("ogrPaket", kalan).remove("once").remove("mobilOnay").remove("kitapDegisti").apply();
        return true;
    }

    /** Öğrencinin öğretmenince onaylanmış bağları (ogrenciBaglari) → sınıf düzeyleri; bağ yoksa null */
    static String baglar(String uid, String jeton) throws IOException, JSONException {
        JSONObject s = new JSONObject().put("structuredQuery", new JSONObject()
            .put("from", new JSONArray().put(new JSONObject().put("collectionId", "ogrenciBaglari")))
            .put("where", new JSONObject().put("fieldFilter", new JSONObject().put("field", new JSONObject().put("fieldPath", "uid")).put("op", "EQUAL").put("value", new JSONObject().put("stringValue", uid))))
            .put("limit", 50));
        return Hak.siniflar(Kidef.sorgu(jeton, s));
    }

    /** Siteye giden durum. hal: '' seçilmedi | bekliyor (kablosuz) | iner | durdu | hazir */
    JSONObject durum() throws JSONException {
        String k = kitap(), hal = "";
        JSONArray S = new JSONArray(siniflar());
        long inen = 0, toplam = 0;
        if (!k.isEmpty()) {
            List<String> ids = Paketler.sinifinki(Paketler.kitapNo(k));
            Set<String> ist = u.istenen(); ist.retainAll(ids);
            toplam = Paketler.KITAP_BOYUT.get(k) * 1_000_000L;
            if (inmis(k)) hal = "hazir";
            else if (ist.isEmpty()) hal = "durdu";
            else if (beklemeli()) hal = "bekliyor";
            else if (u.internetVar() && u.hata.isEmpty() || u.calisiyorMu()) {
                hal = "iner";
                for (String id : ids) { Depo.Liste l = u.depo.liste(id); if (l != null && !ist.contains(id)) inen += l.boyut; }
                if (ids.contains(u.suren)) inen += u.inen;
                inen = Math.min(inen, toplam);
            } else hal = "durdu";
        }
        return new JSONObject().put("t", "kitabim").put("ogrenci", ogrenci()).put("acik", ogrenci() && u.kayit.contains("siniflar")).put("siniflar", S)
            .put("kitap", k).put("mobil", u.internetVar() && !u.sinirsizAg()).put("hal", hal).put("hata", hal.equals("durdu") ? u.hata : "")
            .put("oran", toplam == 0 ? 0 : Math.round(100.0 * inen / toplam) / 100.0).put("inen", Math.round(inen / 1e6)).put("toplam", Math.round(toplam / 1e6));
    }
    static JSONObject boyutlar() { return new JSONObject(Paketler.KITAP_BOYUT); }
}
