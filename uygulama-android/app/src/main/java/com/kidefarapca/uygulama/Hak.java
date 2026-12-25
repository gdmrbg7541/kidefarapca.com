package com.kidefarapca.uygulama;

/** Ayda bir giriş ve indirme hakkı kuralları (uygulama/src/lisans.js ile aynı). Saf işlevler: saat dışarıdan verilir. */
final class Hak {
    static final long GIRIS_OMRU = 30L * 24 * 3600 * 1000;

    /** Cihazın saati geri alınabilir: görülen en ileri an esas alınır. */
    static long simdi(long saat, long sonGorulen) { return Math.max(saat, sonGorulen); }
    static boolean sureDoldu(long giris, long saat, long sonGorulen) { return giris > 0 && simdi(saat, sonGorulen) - giris >= GIRIS_OMRU; }
    static int kalanGun(long giris, long saat, long sonGorulen) {
        return giris == 0 ? 0 : (int) Math.max(0, Math.ceil((GIRIS_OMRU - (simdi(saat, sonGorulen) - giris)) / 864e5));
    }
    /** Yayımlanana kadar kitap indirme yalnız yöneticide; öğretmenlere açılınca uygulamaHak belgesine bakılacak. */
    static boolean indirebilir(String rol) { return "admin".equals(rol); }
    private Hak() { }
}
