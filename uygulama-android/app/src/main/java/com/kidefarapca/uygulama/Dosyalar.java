package com.kidefarapca.uygulama;

import android.app.Activity;
import android.app.DownloadManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.view.ViewGroup;
import android.webkit.URLUtil;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Siteden bilgisayara iner gibi inen dosyalar (PDF, zip, resim) ve yazdırma. */
final class Dosyalar {
    private final Activity e;
    Dosyalar(Activity e) { this.e = e; }

    private void soyle(String s) { e.runOnUiThread(() -> Toast.makeText(e, s, Toast.LENGTH_LONG).show()); }
    private static String duzelt(String ad) {
        String s = ad.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]+", "-").trim();
        while (s.startsWith(".")) s = s.substring(1);
        return s.isEmpty() ? "dosya" : s.length() > 120 ? s.substring(s.length() - 120) : s;
    }

    /* --- adresten --- */
    void indir(String adres, String yerlesim, String tur, Sunucu sunucu) {
        Uri a = Uri.parse(adres);
        if (!"https".equals(a.getScheme())) return;                            // blob: ve data: kopru.js'ten parça parça gelir
        String ad = duzelt(URLUtil.guessFileName(adres, yerlesim, tur));
        File f = "kidefarapca.com".equals(a.getHost()) && a.getPath() != null ? sunucu.dosya(a.getPath()) : null;
        if (f != null) { Kidef.al(e).ag.execute(() -> kaydet(f, ad)); return; }
        DownloadManager.Request i = new DownloadManager.Request(a).setTitle(ad).setMimeType(tur)
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        if (Build.VERSION.SDK_INT >= 29) i.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, ad);
        else i.setDestinationInExternalFilesDir(e, Environment.DIRECTORY_DOWNLOADS, ad);
        e.getSystemService(DownloadManager.class).enqueue(i);
        soyle("İndiriliyor: " + ad);
    }

    /* --- sayfanın kendi ürettiği dosya: { no, ad, veri (base64), son } --- */
    void parca(JSONObject m) throws JSONException {
        String no = m.getString("no"), veri = m.getString("veri"), ad = duzelt(m.optString("ad", "dosya"));
        if (!no.matches("[a-z0-9]{1,40}")) return;
        boolean ilk = m.optBoolean("ilk"), son = m.optBoolean("son");
        sira.execute(() -> {
            File f = new File(e.getCacheDir(), "kayit-" + no);
            try (OutputStream y = new FileOutputStream(f, !ilk)) { y.write(Base64.decode(veri, Base64.DEFAULT)); }
            catch (IOException | IllegalArgumentException x) { Log.w(Kidef.TAG, "Kayıt", x); f.delete(); if (son) soyle("Dosya kaydedilemedi."); return; }
            if (son) { kaydet(f, ad); f.delete(); }
        });
    }
    private final java.util.concurrent.ExecutorService sira = java.util.concurrent.Executors.newSingleThreadExecutor();

    private void kaydet(File f, String ad) {
        try (InputStream g = new FileInputStream(f)) {
            if (Build.VERSION.SDK_INT >= 29) {
                ContentResolver r = e.getContentResolver();
                ContentValues v = new ContentValues();
                v.put(MediaStore.Downloads.DISPLAY_NAME, ad);
                v.put(MediaStore.Downloads.MIME_TYPE, Sunucu.tur(ad));
                Uri u = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (u == null) throw new IOException("Yer açılamadı");
                try (OutputStream y = r.openOutputStream(u)) { kopyala(g, y); }
                soyle("İndirilenler klasörüne kaydedildi: " + ad);
            } else {
                File k = e.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (k == null) throw new IOException("Depolama yok");
                try (OutputStream y = new FileOutputStream(new File(k, ad))) { kopyala(g, y); }
                soyle("Kaydedildi: " + new File(k, ad).getPath());
            }
        } catch (IOException x) { Log.w(Kidef.TAG, "Kayıt", x); soyle("Dosya kaydedilemedi."); }
    }
    private static void kopyala(InputStream g, OutputStream y) throws IOException { byte[] t = new byte[65536]; for (int n; (n = g.read(t)) > 0; ) y.write(t, 0, n); }

    /* --- yazdırma: sayfanın o anki görüntüsü ayrı, betiksiz bir görünümde açılıp Android'in yazdırma penceresine verilir --- */
    void yazdir(String html, String adres, String ad, Sunucu sunucu, ViewGroup kok) {
        WebView w = new WebView(e);
        w.getSettings().setJavaScriptEnabled(false);
        w.getSettings().setAllowFileAccess(false);
        w.setVisibility(android.view.View.INVISIBLE);
        kok.addView(w, 0, new FrameLayout.LayoutParams(1200, 1600));
        w.setWebViewClient(new WebViewClient() {
            private boolean oldu;
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest i) { return sunucu.ver(i); }
            @Override public void onPageFinished(WebView v, String y) {
                if (oldu) return;
                oldu = true;
                String b = ad.isEmpty() ? "Kidef Arapça" : ad;
                v.postDelayed(() -> {
                    if (e.isFinishing()) return;
                    PrintManager p = (PrintManager) e.getSystemService(Context.PRINT_SERVICE);
                    p.print(b, v.createPrintDocumentAdapter(b), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
                    v.postDelayed(() -> { kok.removeView(v); v.destroy(); }, 10 * 60_000);       // yazdırma penceresi açıkken görünüm yaşamalı
                }, 400);
            }
        });
        w.loadDataWithBaseURL(adres, html, "text/html", "utf-8", null);
    }
}
