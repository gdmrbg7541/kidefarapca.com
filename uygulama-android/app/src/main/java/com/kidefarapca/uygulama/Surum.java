package com.kidefarapca.uygulama;

import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Uygulamanın yeni sürümü: APK arkada iner (Kidef.sormadanIner). Android 12 ve üstünde uygulama ekranda değilken sormadan kurulur (Geylani, 27.12.2026).
    Bunun için kullanıcının bir kez izin vermiş olması gerekir (ilk güncellemede düğmeye basınca Android sorar).
    İzin yoksa, Android daha eskiyse ya da kurulum üç kez olmadıysa sitede düğmesi görünür. */
final class Surum {
    static final String ADRES = "https://kidefarapca.com/indir/android/";
    static volatile String adres = BuildConfig.DEBUG || BuildConfig.PLAY ? "" : ADRES;   // deneme derlemesi ve Play sürümü kendini güncellemez; sınama kendi adresini verir
    static volatile String yeniAd = "";
    static volatile long yeniBoyut;
    static volatile List<String> notlar = Collections.emptyList();
    static volatile boolean iniyor;
    private static String ozet = "";
    private static int kod;
    private static volatile File hazir;
    private static final int DENEME = 3;
    static long bekle = 120_000;                                            // ekrandan çıkınca kurulumdan önce beklenen süre (sınama kısaltır)

    /** surum.json: { kod, ad, sha256, boyut, notlar } */
    static synchronized void denetle(Kidef u) {
        if (adres.isEmpty()) return;
        try {
            JSONObject o = new JSONObject(new String(Depo.getir(adres + "surum.json"), StandardCharsets.UTF_8));
            kod = o.getInt("kod");
            if (kod <= BuildConfig.VERSION_CODE) { hazir = null; yeniAd = ""; new File(u.getCacheDir(), "yeni.apk").delete(); return; }
            if (!ozet.equals(o.getString("sha256"))) hazir = null;
            ozet = o.getString("sha256"); yeniBoyut = o.getLong("boyut"); yeniAd = o.getString("ad");
            List<String> L = new ArrayList<>();
            JSONArray n = o.optJSONArray("notlar");
            for (int i = 0; n != null && i < n.length(); i++) L.add(n.getString(i));
            notlar = L;
            if (hazir == null && u.sormadanIner(yeniBoyut)) indir(u);
            u.haber();
            if (hazir != null && !u.gorunur) sirala(u);
        } catch (IOException | JSONException e) { Log.w(Kidef.TAG, "Sürüm: " + e.getMessage()); }
    }
    static boolean hazirMi() { return hazir != null; }
    private static boolean sessizOlur(Kidef u) {
        return Build.VERSION.SDK_INT >= 31 && u.getPackageManager().canRequestPackageInstalls() && (u.kayit.getInt("kurKod", 0) != kod || u.kayit.getInt("kurDeneme", 0) < DENEME);
    }
    /** Kullanıcının basması gerekiyor mu? */
    static boolean elle(Kidef u) { return !yeniAd.isEmpty() && (hazir != null ? !sessizOlur(u) : !u.sormadanIner(yeniBoyut)); }

    /** Uygulama ekrandan çıkınca kurulum sıraya girer; kurulum uygulamayı kapattığı için geri dönülürse beklenir. */
    static void sirala(Kidef u) {
        if (hazir == null || !sessizOlur(u)) return;
        u.getSystemService(JobScheduler.class).schedule(new JobInfo.Builder(2, new ComponentName(u, GuncellemeIsi.class)).setMinimumLatency(bekle).setOverrideDeadline(bekle * 5).build());
    }
    static void sessizKur(Kidef u) {
        if (hazir == null) denetle(u);                                      // süreç yeniden başlamış olabilir
        if (hazir == null || !sessizOlur(u) || u.gorunur || u.calisiyorMu()) return;
        int n = u.kayit.getInt("kurKod", 0) == kod ? u.kayit.getInt("kurDeneme", 0) : 0;
        u.kayit.edit().putInt("kurKod", kod).putInt("kurDeneme", n + 1).commit();
        kur(u, true);
    }
    static void indirVeKur(Kidef u) {
        synchronized (Surum.class) { if (iniyor || yeniAd.isEmpty()) return; iniyor = true; }
        u.hata = "";
        u.haber();
        u.ag.execute(() -> {
            try {
                try { indir(u); }
                catch (Eskimis e) { denetle(u); indir(u); }                  // bilgi alındıktan sonra daha yeni sürüm yayınlanmış
                kur(u, false);
            }
            catch (IOException e) { u.hata = "Yeni sürüm inmedi. Bağlantıyı denetleyip yeniden dene."; Log.w(Kidef.TAG, "Sürüm", e); }
            finally { iniyor = false; u.haber(); }
        });
    }
    private static final class Eskimis extends IOException { Eskimis() { super("APK, surum.json'daki özete uymuyor"); } }
    private static synchronized void indir(Kidef u) throws IOException {
        File f = new File(u.getCacheDir(), "yeni.apk");
        if (!f.exists() || !ozet.equals(sha256(f))) {
            HttpURLConnection c = Depo.ac(adres + "kidef-arapca.apk");
            if (c.getResponseCode() != 200) { Depo.bosalt(c); throw new IOException("Yanıt " + c.getResponseCode()); }
            try (InputStream g = c.getInputStream(); OutputStream y = new FileOutputStream(f)) { kopyala(g, y); }
            if (!ozet.equals(sha256(f))) { f.delete(); throw new Eskimis(); }
        }
        hazir = f;
    }
    private static synchronized void kur(Kidef c, boolean sessiz) {
        if (hazir == null) return;
        PackageInstaller k = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        try (PackageInstaller.Session s = k.openSession(k.createSession(p))) {
            try (InputStream g = new FileInputStream(hazir); OutputStream y = s.openWrite("kidef.apk", 0, hazir.length())) { kopyala(g, y); s.fsync(y); }
            if (sessiz && c.gorunur) { s.abandon(); return; }
            int b = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(c, sessiz ? 3 : 2, new Intent(c, Sonuc.class).putExtra("sessiz", sessiz), b).getIntentSender());
        } catch (IOException e) { Log.w(Kidef.TAG, "Kurulum", e); }
    }
    /** Android onay isterse: basılmışsa kendi penceresi açılır; arkadaysa kurulumdan vazgeçilir, sitede düğmesi görünür. */
    public static class Sonuc extends BroadcastReceiver {
        @SuppressWarnings("deprecation")
        @Override public void onReceive(Context c, Intent i) {
            int d = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            Kidef u = Kidef.al(c);
            Log.i(Kidef.TAG, "Kurulum sonucu " + d + (i.getBooleanExtra("sessiz", false) ? " (arkada)" : ""));
            if (d == PackageInstaller.STATUS_PENDING_USER_ACTION && i.getBooleanExtra("sessiz", false)) {
                u.kayit.edit().putInt("kurDeneme", DENEME).apply();
                try { c.getPackageManager().getPackageInstaller().abandonSession(i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, 0)); } catch (SecurityException e) { /* kapanmış */ }
                u.haber();
            } else if (d == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent o = i.getParcelableExtra(Intent.EXTRA_INTENT);
                if (o != null) c.startActivity(o.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            } else if (d != PackageInstaller.STATUS_SUCCESS) Log.w(Kidef.TAG, "Kurulamadı: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
        }
    }
    private static void kopyala(InputStream g, OutputStream y) throws IOException { byte[] t = new byte[65536]; for (int n; (n = g.read(t)) > 0; ) y.write(t, 0, n); }
    private static String sha256(File f) throws IOException {
        try (InputStream g = new FileInputStream(f)) {
            MessageDigest h = MessageDigest.getInstance("SHA-256");
            byte[] t = new byte[65536]; for (int n; (n = g.read(t)) > 0; ) h.update(t, 0, n);
            return Depo.onalti(h.digest());
        } catch (java.security.NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    private Surum() { }
}
