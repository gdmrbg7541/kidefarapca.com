package com.kidefarapca.uygulama;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;
import java.util.Arrays;
import java.util.List;

/** Ana ekrandaki simge sitedeki profil ayarından seçilir (sistem/profilgorsel.js). Android'de her simge manifest'te ayrı bir açılış kaydıdır, yalnız biri açıktır. */
final class Simge {
    static final List<String> HEPSI = Arrays.asList("kapi", "usturlap", "dad", "sehir", "fanus", "deve", "hudhud", "hokka");
    private Simge() { }

    static String gecerli(String ad) { return HEPSI.contains(ad) ? ad : HEPSI.get(0); }
    static String secili(Context c) { return gecerli(Kidef.uyg.kayit.getString("simge", "")); }

    /** Bazı ana ekranlar değişince uygulamayı kapatır: ekrandan çıkılırken çağrılır. Önce yenisi açılır ki simgesiz an olmasın. */
    static void uygula(Context c) {
        String s = secili(c);
        ayarla(c, s, true);
        for (String ad : HEPSI) if (!ad.equals(s)) ayarla(c, ad, false);
    }
    private static void ayarla(Context c, String ad, boolean acik) {
        PackageManager p = c.getPackageManager();
        ComponentName k = new ComponentName(c.getPackageName(), "com.kidefarapca.uygulama.Simge_" + ad);
        int simdi = p.getComponentEnabledSetting(k), yeni = acik ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
        boolean suAn = simdi == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT ? ad.equals(HEPSI.get(0)) : simdi == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
        if (suAn != acik) p.setComponentEnabledSetting(k, yeni, PackageManager.DONT_KILL_APP);
    }
}
