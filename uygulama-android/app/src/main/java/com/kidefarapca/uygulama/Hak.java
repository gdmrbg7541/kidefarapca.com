package com.kidefarapca.uygulama;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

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
    /** Firestore zaman damgası («2027-01-31T20:59:59.123Z») → ms; okunamazsa 0 */
    static long an(String damga) {
        if (damga == null || damga.length() < 19) return 0;
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("UTC"));
        try { Date d = f.parse(damga.substring(0, 19)); return d == null ? 0 : d.getTime(); } catch (ParseException e) { return 0; }
    }
    private Hak() { }
}
