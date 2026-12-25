package com.kidefarapca.uygulama;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;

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

/** Uygulamanın kendini güncellemesi: yeni APK arkada iner. Bir kez elle onaylandıktan sonra (Android 12+) sormadan kurulur. */
final class Surum {
    private static final String ADRES = "https://github.com/gdmrbg7541/kidefarapca.com/releases/download/uygulama-android/";
    static volatile String hazirAd = "";
    private static File hazir;

    /** surum.json: { kod, ad, sha256 } */
    static synchronized void denetle(Kidef u) {
        if (BuildConfig.DEBUG || !hazirAd.isEmpty()) return;
        try {
            JSONObject o = new JSONObject(new String(Depo.getir(ADRES + "surum.json"), StandardCharsets.UTF_8));
            File f = new File(u.getCacheDir(), "yeni.apk");
            if (o.getInt("kod") <= BuildConfig.VERSION_CODE) { f.delete(); return; }
            String ozet = o.getString("sha256");
            if (!f.exists() || !ozet.equals(sha256(f))) {
                HttpURLConnection c = Depo.ac(ADRES + "kidef-arapca.apk");
                if (c.getResponseCode() != 200) { Depo.bosalt(c); return; }
                try (InputStream g = c.getInputStream(); OutputStream y = new FileOutputStream(f)) { kopyala(g, y); }
                if (!ozet.equals(sha256(f))) { f.delete(); return; }
            }
            hazir = f; hazirAd = o.getString("ad");
            u.haber();
        } catch (IOException | JSONException e) { Log.w(Kidef.TAG, "Sürüm: " + e.getMessage()); }
    }
    /** Android sormadan kurabilir mi? Yalnız uygulamayı daha önce kendisi güncellediyse. */
    static boolean sessizKurulur(Context c) {
        if (hazirAd.isEmpty() || Build.VERSION.SDK_INT < 31) return false;
        try { return c.getPackageName().equals(c.getPackageManager().getInstallSourceInfo(c.getPackageName()).getInstallingPackageName()); } catch (Exception e) { return false; }
    }
    static synchronized void kur(Context c) {
        if (hazir == null) return;
        PackageInstaller k = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        try (PackageInstaller.Session s = k.openSession(k.createSession(p))) {
            try (InputStream g = new FileInputStream(hazir); OutputStream y = s.openWrite("kidef.apk", 0, hazir.length())) { kopyala(g, y); s.fsync(y); }
            int b = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(c, 2, new Intent(c, Sonuc.class), b).getIntentSender());
        } catch (IOException e) { Log.w(Kidef.TAG, "Kurulum", e); }
    }
    /** Android onay isterse kendi penceresini açar. */
    public static class Sonuc extends BroadcastReceiver {
        @SuppressWarnings("deprecation")
        @Override public void onReceive(Context c, Intent i) {
            int d = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (d == PackageInstaller.STATUS_PENDING_USER_ACTION) {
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
