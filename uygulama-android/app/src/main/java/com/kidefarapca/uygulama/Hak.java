package com.kidefarapca.uygulama;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Ayda bir giriş ve indirme hakkı kuralları (uygulama/src/lisans.js ile aynı). Saf işlevler: saat dışarıdan verilir. */
final class Hak {
    static final long GIRIS_OMRU = 30L * 24 * 3600 * 1000;

    /** Cihazın saati geri alınabilir: görülen en ileri an esas alınır. */
    static long simdi(long saat, long sonGorulen) { return Math.max(saat, sonGorulen); }
    static boolean sureDoldu(long giris, long saat, long sonGorulen) { return giris > 0 && simdi(saat, sonGorulen) - giris >= GIRIS_OMRU; }
    static int kalanGun(long giris, long saat, long sonGorulen) {
        return giris == 0 ? 0 : (int) Math.max(0, Math.ceil((GIRIS_OMRU - (simdi(saat, sonGorulen) - giris)) / 864e5));
    }
    /** İndirme yöneticide ve bu dönem destek veren öğretmende açıktır: hakBit, sitedeki uygulamaHak/{öğretmen}.bit (Geylani, 26.12.2026). */
    static boolean indirebilir(String rol, long hakBit, long simdi) { return "admin".equals(rol) || "teacher".equals(rol) && hakBit > simdi; }
    /** Sitedeki rolü öğretmen ya da yönetici olmayan herkes (rol okunmadıysa değil). */
    static boolean ogrenciMi(String rol) { return !rol.isEmpty() && !"admin".equals(rol) && !"teacher".equals(rol); }
    /** KURAL TEK YERDE (Geylani, 27.12.2026: «öğretmenine bağlı öğrenciler»): öğretmenin onayladığı bağ kitap indirme hakkı verir.
        Sorgu cevabı → sınıf düzeyleri («5,7»; öğretmenin sınıfı 5–10 değilse ""), onaylı bağ yoksa null. */
    static String siniflar(JSONArray cevap) {
        TreeSet<Integer> s = new TreeSet<>();
        boolean bagli = false;
        for (int i = 0; i < cevap.length(); i++) {
            JSONObject o = cevap.optJSONObject(i), d = o == null ? null : o.optJSONObject("document"), f = d == null ? null : d.optJSONObject("fields");
            if (f == null || !"onayli".equals(yazi(f, "durum")) || dolu(f.optJSONObject("ky"))) continue;       // ky: aynı cihazda kendi kendine onay
            bagli = true;
            int n = duzey(yazi(f, "seviyeAd"));
            if (n < 5 || n > 10) n = duzey(yazi(f, "sinifAd"));
            if (n >= 5 && n <= 10) s.add(n);
        }
        if (!bagli) return null;
        StringBuilder b = new StringBuilder();
        for (int n : s) b.append(b.length() > 0 ? "," : "").append(n);
        return b.toString();
    }
    private static String yazi(JSONObject f, String ad) { JSONObject v = f.optJSONObject(ad); return v == null ? "" : v.optString("stringValue"); }
    private static boolean dolu(JSONObject v) { return v != null && !v.optString("integerValue", "0").equals("0") || v != null && (v.optBoolean("booleanValue") || !v.optString("stringValue").isEmpty()); }

    private static final Pattern HARF_DISI = Pattern.compile("[^A-Za-zÇĞİIÖŞÜçğıiöşü]+"), RAKAM = Pattern.compile("\\d+");
    private static final List<String> SIRA = Arrays.asList("birinci,ikinci,üçüncü ucuncu,dördüncü dorduncu,beşinci besinci beşler besler,altıncı altinci altılar altilar,yedinci yediler,sekizinci sekizler,dokuzuncu dokuzlar,onuncu".split(","));
    private static final List<String> ROMA = Arrays.asList("V", "VI", "VII", "VIII", "IX", "X", "XI", "XII");
    /** Sınıf adından düzey; bilgisayardakiyle aynı kural (uygulama/src/siniflar.js › seviyeNo). Bulunamazsa 0. */
    static int duzey(String ad) {
        Matcher m = RAKAM.matcher(ad);
        while (m.find()) if (m.group().length() < 4) { int n = Integer.parseInt(m.group()); return n >= 1 && n <= 12 ? n : 0; }
        String[] k = HARF_DISI.split(ad.trim().toLowerCase(new Locale("tr", "TR"))), b = HARF_DISI.split(ad.trim());
        for (int i = 0; i < k.length; i++) {
            if (k[i].equals("on") && i + 1 < k.length && k[i + 1].equals("birinci")) return 11;
            if (k[i].equals("on") && i + 1 < k.length && k[i + 1].equals("ikinci")) return 12;
            if (!k[i].isEmpty()) for (int n = 0; n < SIRA.size(); n++) if (Arrays.asList(SIRA.get(n).split(" ")).contains(k[i])) return n + 1;
        }
        for (String x : b) if (ROMA.contains(x)) return ROMA.indexOf(x) + 5;
        return 0;
    }
    /** Firestore zaman damgası («2027-01-31T20:59:59.123Z») → ms; okunamazsa 0 */
    static long an(String damga) {
        if (damga == null || damga.length() < 19) return 0;
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("UTC"));
        try { Date d = f.parse(damga.substring(0, 19)); return d == null ? 0 : d.getTime(); } catch (ParseException e) { return 0; }
    }
    private Hak() { }
}
