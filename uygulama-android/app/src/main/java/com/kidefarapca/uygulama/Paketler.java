package com.kidefarapca.uygulama;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** İndirilebilen parçalar. Her parça sitenin (ve kitap depolarının) hangi klasörlerinden oluştuğunu söyler. */
final class Paketler {
    static final String SAHIP = "gdmrbg7541", SITE = "kidefarapca.com", CEKIRDEK = "site";

    static final class Kaynak {
        final String depo, onek;
        Kaynak(String depo, String onek) { this.depo = depo; this.onek = onek; }
    }

    static final class Paket {
        final String id, ad, aciklama;
        final int no;                       // sınıf numarası (rengi için); yoksa 0
        final List<Kaynak> kaynaklar;
        Paket(String id, int no, String ad, String aciklama, Kaynak... k) {
            this.id = id; this.no = no; this.ad = ad; this.aciklama = aciklama; kaynaklar = Arrays.asList(k);
        }
        List<String> depolar() {
            List<String> L = new ArrayList<>();
            for (Kaynak k : kaynaklar) if (!L.contains(k.depo)) L.add(k.depo);
            return L;
        }
        boolean icerir(String depo, String yol) {
            for (Kaynak k : kaynaklar) if (k.depo.equals(depo) && yol.startsWith(k.onek)) return !id.equals(CEKIRDEK) || cekirdekMi(yol);
            return false;
        }
    }

    static final Map<String, Paket> HEPSI;
    static {
        Map<String, Paket> m = new LinkedHashMap<>();
        ekle(m, new Paket(CEKIRDEK, 0, "Site", "Sınıflar, oyunlar, sözlük, defter ve öbür sayfalar", new Kaynak(SITE, "")));
        ekle(m, kitap(5, "Arapça 5", "5-sinif-2026-2027", 8));
        ekle(m, kitap(6, "Arapça 6", "6-sinif-2026-2027", 7));
        ekle(m, kitap(7, "Arapça 7", "7-sinif-devlet-2026-2027", 7));
        ekle(m, kitap(8, "Arapça 8", "8-sinif-2026-2027", 8));
        ekle(m, kitap(9, "Arapça 9", "9-sinif-2026-2027", 9));
        ekle(m, kitap(10, "Arapça 10", "10-sinif-2026-2027", 10));
        ekle(m, new Paket("kidef", 0, "Kidef Arapça", "2. baskı",
            new Kaynak(SITE, "kitap/kidef-arapca-2-baski/"), new Kaynak("kidefarapca-materyal-kidef", "")));
        HEPSI = Collections.unmodifiableMap(m);
    }
    private static void ekle(Map<String, Paket> m, Paket p) { m.put(p.id, p); }
    private static Paket kitap(int no, String ad, String klasor, int materyal) {
        return new Paket(String.valueOf(no), no, ad, "Ders kitabı ve etkinlikleri", new Kaynak(SITE, "kitap/" + klasor + "/"),
            new Kaynak(SITE, "kitapetkinlikleri/" + no + "/"), new Kaynak("kidefarapca-materyal-" + materyal, klasor + "/"));
    }

    /** Sitenin her zaman hazır duran bölümü: kitaplar, baskıya hazır belgeler ve yayına girmeyen dosyalar dışında her şey. */
    private static boolean cekirdekMi(String y) {
        if (y.startsWith(".")) return false;
        int b = y.indexOf('/');
        if (b < 0) return !y.startsWith("_") && !y.matches("(?i).*\\.(pdf|txt|md|rules|py)") && !y.startsWith("firestore") && !y.equals("firebase.json") && !y.equals("vercel.json");
        String k = y.substring(0, b);
        if (k.equals("kitap")) return y.startsWith("kitap/kapaklar/") || y.equals("kitap/izle.html");
        return !k.equals("kitapetkinlikleri") && !k.equals("dosyalar") && !k.equals("functions") && !k.equals("indir") && !k.startsWith("uygulama");
    }

    /** Depodaki dosyanın sitedeki yolu. */
    static String siteYolu(String depo, String yol) { return depo.equals(SITE) ? "/" + yol : "/" + depo + "/" + yol; }

    /** İndirme hakkı isteyen (kitap) yol mu? */
    static boolean kitapMi(String yol) {
        return yol.startsWith("/kitapetkinlikleri/") || yol.startsWith("/kidefarapca-materyal-") || (yol.startsWith("/kitap/") && !yol.startsWith("/kitap/kapaklar/") && !yol.equals("/kitap/izle.html"));
    }
    private Paketler() { }
}
