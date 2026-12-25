package com.kidefarapca.uygulama;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * İndirilebilen bölümler (Geylani, 25.12.2026: «tüm kategoriler ayrı ayrı indirilebilsin, sınıfım kategorisi de… kitap tek
 * indirilebilir veya belgeler»). Bölümler, adları ve sırası bilgisayar uygulamasıyla aynıdır: uygulama/src/parcalar.js.
 * Site (sınıf bilgileri, oyunlar, alan becerileri) uygulamayla birlikte iner, menüde görünmez, silinmez.
 * Sınıf bölümleri: k5 kitap, m5 ses, video ve karekodlar, e5 etkinlikler, b5 belgeler.
 */
final class Paketler {
    static final String SAHIP = "gdmrbg7541", SITE = "kidefarapca.com", CEKIRDEK = "site";
    /** Bölümlerin dosya kuralı değişince artırılır: cihazdaki listeler bir kez yeniden çıkarılır. */
    static final String TANIM = "2";

    static final class Paket {
        final String id, ad;
        final int no, mb;                   // sınıf (yoksa 0), yaklaşık boyut
        private final List<String> depolar;
        Paket(String id, int no, String ad, int mb, String... depolar) { this.id = id; this.no = no; this.ad = ad; this.mb = mb; this.depolar = Arrays.asList(depolar); }
        List<String> depolar() { return depolar; }
        boolean icerir(String depo, String yol) { return id.equals(paketi(depo, yol)); }
        String tamAd() { return no == 0 ? ad : no + ". sınıf: " + ad; }
    }

    /* yaklaşık indirme boyutları (MB, 25.12.2026). Aynı içerik bir kez indiği için bilgisayardakinden (uygulama/src/boyut.json) küçüktür. */
    private static final Map<String, Integer> BOYUT = new HashMap<>();
    static final Map<String, Paket> HEPSI;
    static {
        String[] b = ("k5 445 m5 1 e5 1 b5 50 k6 300 m6 1 e6 1 b6 48 k7 379 m7 77 e7 28 b7 65 k8 122 m8 548 e8 1 b8 47 k9 149 m9 678 e9 23 b9 39 "
            + "k10 142 m10 857 e10 1 b10 30 kidef 296 sunum 239 metin 5 dosya 44").split(" ");
        for (int i = 0; i < b.length; i += 2) BOYUT.put(b[i], Integer.parseInt(b[i + 1]));
        Map<String, Paket> m = new LinkedHashMap<>();
        ekle(m, new Paket(CEKIRDEK, 0, "Site", 86, SITE));
        String[] tur = { "k", "Kitap", "m", "Ses, video ve karekodlar", "e", "Etkinlikler", "b", "Belgeler" };
        int[] depo = { 8, 7, 7, 8, 9, 10 };         // 5-10. sınıf dosyalarının materyal deposu
        for (int n = 5; n <= 10; n++) {
            String materyal = "kidefarapca-materyal-" + depo[n - 5];
            for (int i = 0; i < tur.length; i += 2) {
                String id = tur[i] + n;
                if (kucuk(id)) continue;
                if (tur[i].equals("k") || tur[i].equals("m")) ekle(m, new Paket(id, n, tur[i + 1], BOYUT.get(id), SITE, materyal));
                else ekle(m, new Paket(id, n, tur[i + 1], BOYUT.get(id), SITE));
            }
        }
        ekle(m, new Paket("kidef", 0, "Kidef Arapça kitabı", BOYUT.get("kidef"), SITE, "kidefarapca-materyal-kidef"));
        ekle(m, new Paket("sunum", 0, "Kidef kitabının sunumları", BOYUT.get("sunum"), "kidefarapca-materyal-kidef"));
        ekle(m, new Paket("metin", 0, "Metinlerle Arapça", BOYUT.get("metin"), SITE));
        ekle(m, new Paket("dosya", 0, "Genel belgeler", BOYUT.get("dosya"), SITE));
        HEPSI = Collections.unmodifiableMap(m);
    }
    private static void ekle(Map<String, Paket> m, Paket p) { m.put(p.id, p); }
    /** Neredeyse boş bölüm menüde ayrı yazılmaz, kitapla birlikte iner. */
    private static boolean kucuk(String parca) { return parca.matches("[meb]\\d+") && BOYUT.get(parca) <= 1; }

    /** Dosya hangi pakette iner? Yayına girmeyen dosyada null. */
    static String paketi(String depo, String yol) {
        if (depo.equals(SITE) && !yayinda(yol)) return null;
        String p = parca(depo, yol);
        if (p.isEmpty()) return depo.equals(SITE) ? CEKIRDEK : null;
        return kucuk(p) ? "k" + p.substring(1) : p;
    }

    private static final Pattern SINIF = Pattern.compile("(?:^|[/-])(\\d+)-sinif"), ARAPCA = Pattern.compile("(?:^|/)arapca-(\\d+)-"), ETKINLIK = Pattern.compile("^kitapetkinlikleri/(\\d+)/([^/]+)");
    private static String duzey(String yol) {
        Matcher m = SINIF.matcher(yol);
        if (!m.find()) { m = ARAPCA.matcher(yol); if (!m.find()) return ""; }
        return m.group(1).matches("[5-9]|10") ? m.group(1) : "";
    }
    private static String parca(String depo, String yol) {
        if (!depo.equals(SITE)) {
            if (yol.startsWith("sunu/")) return "sunum";
            if (yol.startsWith("kidef-")) return "kidef";
            String n = duzey(yol);
            return n.isEmpty() ? "" : (yol.matches("[^/]+/(ses|video|sarki|eicerik)/.*") ? "m" : "k") + n;
        }
        if (!yol.matches("(kitapetkinlikleri|kitap|dosyalar)/.*") && !yol.matches("(?i).*\\.(mp4|pdf|docx?|pptx?|zip|wav)")) return "";
        Matcher e = ETKINLIK.matcher(yol);
        if (e.find()) return (e.group(2).equals("belgeler") ? "b" : e.group(2).matches("karekod|eicerik") ? "m" : "e") + e.group(1);
        if (yol.startsWith("kitap/")) {
            if (yol.startsWith("kitap/kapaklar/")) return "";               // ana sayfadaki kapaklar siteyle iner
            if (yol.startsWith("kitap/kidef-")) return "kidef";
            if (yol.startsWith("kitap/metinlerle-")) return "metin";
            String n = duzey(yol);
            return !n.isEmpty() ? "k" + n : yol.matches(".*\\.(html|js|css)") ? "" : "dosya";
        }
        if (yol.matches("(alfabe|okumayazma)/.*|[^/]+\\.wav")) return "";
        String n = duzey(yol);
        return n.isEmpty() ? "dosya" : "b" + n;
    }

    /** Depodaki dosya sitede yayınlanıyor mu? */
    private static boolean yayinda(String y) {
        if (y.startsWith(".")) return false;
        int b = y.indexOf('/');
        if (b < 0) return !y.startsWith("_") && !y.matches("(?i).*\\.(txt|md|rules|py)") && !y.startsWith("firestore") && !y.equals("firebase.json") && !y.equals("vercel.json");
        String k = y.substring(0, b);
        return !k.equals("functions") && !k.equals("indir") && !k.startsWith("uygulama");
    }

    /** Kendiliğinden güncellenen arayüz dosyası mı? Öbürleri (ses, video, resim, belge) basınca yenilenir. */
    static boolean arayuzMu(String yol) { return yol.matches("(?i).*\\.(html?|js|css|json|svg|ttf|woff2?)"); }

    /** Depodaki dosyanın sitedeki yolu. */
    static String siteYolu(String depo, String yol) { return depo.equals(SITE) ? "/" + yol : "/" + depo + "/" + yol; }
    /** Sitedeki yolun deposu ve depodaki yolu. */
    static String[] depoYolu(String siteYolu) {
        String y = siteYolu.substring(1);
        if (!y.startsWith("kidefarapca-materyal-")) return new String[] { SITE, y };
        int b = y.indexOf('/');
        return new String[] { y.substring(0, b), y.substring(b + 1) };
    }
    private Paketler() { }
}
