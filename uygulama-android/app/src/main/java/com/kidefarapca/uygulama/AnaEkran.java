package com.kidefarapca.uygulama;

import android.Manifest;
import android.app.Activity;
import android.app.job.JobScheduler;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Insets;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.os.Message;
import android.provider.Settings;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.ScriptHandler;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** Tek ekran: site. Uygulamaya özgü her şey siteye kopru.js ile eklenir. */
public class AnaEkran extends Activity implements Kidef.Dinleyici {
    private static final Set<String> KOKEN = Collections.singleton("https://kidefarapca.com");
    private static final int DOSYA = 1, IZIN = 2, BILDIRIM = 3;

    private Kidef u;
    private FrameLayout kok;
    private WebView web;
    private Sunucu sunucu;
    private Okuyucu okuyucu;
    private Dosyalar dosyalar;
    private ScriptHandler betik;
    private final Deque<WebView> pencereler = new ArrayDeque<>();              // sitenin açtığı ayrı pencereler
    private final List<JavaScriptReplyProxy> sayfalar = new ArrayList<>();
    private ValueCallback<Uri[]> dosyaBekleyen;
    private PermissionRequest izinBekleyen;
    private View tamEkran;
    private WebChromeClient.CustomViewCallback tamEkranBitti;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        u = Kidef.al(this);
        kok = new FrameLayout(this);
        kok.setBackgroundColor(getColor(R.color.zemin));
        setContentView(kok);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            kok.setOnApplyWindowInsetsListener((v, i) -> {
                Insets k = tamEkran != null ? Insets.NONE : i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(k.left, k.top, k.right, k.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        okuyucu = new Okuyucu(this);
        dosyalar = new Dosyalar(this);
        if (BuildConfig.DEBUG) {
            WebView.setWebContentsDebuggingEnabled(true);
            String rol = getIntent().getStringExtra("deneme_rol");             // yalnız deneme derlemesinde: hesapsız sınama
            if (rol != null) u.kayit.edit().putString("uid", "deneme").putString("rol", rol).putLong("giris", System.currentTimeMillis()).commit();
            String sinif = getIntent().getStringExtra("deneme_siniflar");
            if (sinif != null) u.kayit.edit().putString("siniflar", sinif).commit();
            String surum = getIntent().getStringExtra("deneme_surum");
            if (surum != null) { Surum.adres = surum; Surum.bekle = getIntent().getLongExtra("deneme_bekle", Surum.bekle); }
            ara = getIntent().getLongExtra("deneme_ara", 0);
            String haber = getIntent().getStringExtra("deneme_bildirim");      // sunucudan gelmiş gibi, 20 sn sonra
            if (haber != null) {
                Map<String, String> v = new HashMap<>();
                v.put("uid", "deneme"); v.put("tur", haber); v.put("etiket", haber + ":deneme1"); v.put("baslik", "Yeni öğretmen kaydı"); v.put("metin", "Ayşe Yılmaz onayını bekliyor.");
                u.ana.postDelayed(() -> Bildirim.goster(u, v), 20000);
            }
        }
        u.saatIsle();
        if (b == null) dokunulan(getIntent());
        web = yeniWeb();
        kok.addView(web);
        cubuklar();
        web.loadUrl(Kidef.SITE + (u.kayit.contains("secim") || !kopruVar() ? "index.html" : "__uygulama/secim.html"));
        u.dinleyiciler.add(this);
        getSystemService(ConnectivityManager.class).registerDefaultNetworkCallback(agIzle);
    }

    /** Açılışta ve ağ değişince (internet gelince, mobil veriden kablosuza geçince) arka plan işi yeniden denenir. */
    private final ConnectivityManager.NetworkCallback agIzle = new ConnectivityManager.NetworkCallback() {
        private int son;
        @Override public void onCapabilitiesChanged(Network n, NetworkCapabilities k) {
            int d = 1 + (k.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED) ? 2 : 0) + (k.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED) ? 4 : 0);
            if (d == son) return;
            son = d;
            u.ana.post(() -> { if (!isDestroyed()) arkaPlan(); });
        }
        @Override public void onLost(Network n) { son = 0; }
    };
    /** Site uygulamayla birlikte, sorulmadan iner (Geylani, 25.12.2026); yarım kalan bölümler kablosuz ağda sürer. */
    private void arkaPlan() {
        if (u.depo.liste(Paketler.CEKIRDEK) == null) u.indir(Collections.singleton(Paketler.CEKIRDEK));
        else if (!u.istenen().isEmpty() && (u.sinirsizAg() || u.kitabim.mobilIzinli())) u.indir(u.istenen());
        else u.ag.execute(() -> u.esitle(false));
        u.ag.execute(() -> Surum.denetle(u));
        sonDenetim = SystemClock.elapsedRealtime();
    }
    /** Depolardaki değişiklik uygulama açıkken de görülür (Geylani, 26.12.2026): 10 dakikada bir, mobil veride saatte bir;
        denetim sonuçsuz kaldıysa 2 dakika sonra yeniden. Uygulama arkadayken durur, öne gelince süresi geçmişse hemen bakar. */
    private long sonDenetim = SystemClock.elapsedRealtime(), ara;
    private static final long DAKIKA = 60_000, SAAT = 60 * DAKIKA;
    private final Runnable yokla = this::yokla;
    private void yokla() {
        long sure = ara > 0 ? ara : !u.hata.isEmpty() ? 2 * DAKIKA : u.sinirsizAg() ? 10 * DAKIKA : SAAT, gecen = SystemClock.elapsedRealtime() - sonDenetim;
        if (gecen >= sure && !u.calisiyorMu() && u.internetVar()) { arkaPlan(); gecen = 0; }
        u.ana.removeCallbacks(yokla);
        u.ana.postDelayed(yokla, Math.min(DAKIKA, Math.max(1000, sure - gecen)));
    }

    /* ---------------- web görünümü ---------------- */
    private WebView yeniWeb() {
        WebView w = new WebView(this);
        w.setLayoutParams(new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setUserAgentString(s.getUserAgentString() + " KidefArapca/" + BuildConfig.VERSION_NAME);
        CookieManager.getInstance().setAcceptThirdPartyCookies(w, true);
        if (sunucu == null) {
            sunucu = new Sunucu(u, s.getUserAgentString());
            u.kayit.edit().putString("tarayici", s.getUserAgentString()).apply();
        }
        w.setWebViewClient(new Istemci());
        w.setWebChromeClient(new Kabuk());
        w.setDownloadListener((adres, tarayici, yerlesim, tur, boyut) -> dosyalar.indir(adres, yerlesim, tur, sunucu));
        if (kopruVar()) {
            WebViewCompat.addWebMessageListener(w, "KidefKopru", KOKEN, (g, m, k, anaCerceve, sayfa) -> {
                try { mesaj(new JSONObject(String.valueOf(m.getData())), sayfa); } catch (JSONException e) { Log.w(Kidef.TAG, "Geçersiz ileti"); }
            });
            ScriptHandler h = WebViewCompat.addDocumentStartJavaScript(w, kopru(), KOKEN);
            if (web == null) betik = h;
        } else if (web == null) Toast.makeText(this, "Kitap indirmek için Google Play'den «Android System WebView» uygulamasını güncelle.", Toast.LENGTH_LONG).show();
        return w;
    }
    /** Android System WebView çok eskiyse (2020 ve öncesi) uygulama yalnız siteyi gösterir. */
    private static boolean kopruVar() { return WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT) && WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER); }
    private String kopru() {
        try (InputStream g = getAssets().open("kopru.js")) {
            JSONObject d = new JSONObject().put("temizle", u.kayit.getBoolean("temizle", false)).put("kisisel", u.kisiselCihaz()).put("simge", Simge.secili(this)).put("kitaplar", Kitabim.boyutlar()).put("play", BuildConfig.PLAY || (BuildConfig.DEBUG && getIntent().getBooleanExtra("deneme_play", false)));
            return new String(Depo.hepsi(g), StandardCharsets.UTF_8).replace("__DURUM__", d.toString());
        } catch (IOException | JSONException e) { throw new IllegalStateException(e); }
    }
    private void betikYenile() {
        if (betik == null) return;
        betik.remove();
        betik = WebViewCompat.addDocumentStartJavaScript(web, kopru(), KOKEN);
    }

    private static boolean iceride(Uri a) {
        String s = a.getScheme(), h = a.getHost();
        if ("about".equals(s) || "blob".equals(s) || "data".equals(s)) return true;
        return ("https".equals(s) || "http".equals(s)) && h != null && (h.equals("kidefarapca.com") || h.endsWith(".kidefarapca.com") || h.equals("gdmrbg7541.github.io") || h.endsWith(".firebaseapp.com"));
    }
    void disari(Uri a) {
        String s = a.getScheme();
        if (s == null || s.equals("intent") || s.equals("file") || s.equals("content") || s.equals("javascript")) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, a).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (ActivityNotFoundException e) { Toast.makeText(this, "Bu bağlantıyı açacak uygulama yok.", Toast.LENGTH_SHORT).show(); }
    }

    private final class Istemci extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest i) { return sunucu.ver(i); }
        @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest i) {
            if (!i.isForMainFrame() || iceride(i.getUrl())) return false;
            disari(i.getUrl());
            if (w != web && w.copyBackForwardList().getSize() == 0) pencereKapat(w);
            return true;
        }
        @Override public void onReceivedError(WebView w, WebResourceRequest i, WebResourceError h) {
            if (!i.isForMainFrame() || w != web) return;
            w.loadUrl(Kidef.SITE + "__uygulama/internet.html");
        }
        @Override public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) {
            if (w != web) { pencereKapat(w); return true; }
            kok.removeView(web); web.destroy(); web = null; sayfalar.clear();
            web = yeniWeb(); kok.addView(web, 0);
            web.loadUrl(Kidef.SITE + "index.html");
            return true;
        }
    }

    private final class Kabuk extends WebChromeClient {
        @Override public boolean onCreateWindow(WebView w, boolean pencere, boolean dokunus, Message m) {
            WebView y = yeniWeb();
            pencereler.push(y);
            kok.addView(y);
            ((WebView.WebViewTransport) m.obj).setWebView(y);
            m.sendToTarget();
            return true;
        }
        @Override public void onCloseWindow(WebView w) { if (w != web) pencereKapat(w); }
        @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> geri, FileChooserParams p) {
            if (dosyaBekleyen != null) dosyaBekleyen.onReceiveValue(null);
            dosyaBekleyen = geri;
            Intent i = p.createIntent();
            if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try { startActivityForResult(i, DOSYA); } catch (ActivityNotFoundException e) { dosyaBekleyen = null; return false; }
            return true;
        }
        @Override public void onPermissionRequest(PermissionRequest i) {
            List<String> L = new ArrayList<>();
            for (String k : i.getResources()) {
                String z = k.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE) ? Manifest.permission.CAMERA : k.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE) ? Manifest.permission.RECORD_AUDIO : null;
                if (z != null && checkSelfPermission(z) != PackageManager.PERMISSION_GRANTED) L.add(z);
            }
            if (!iceride(i.getOrigin())) { i.deny(); return; }
            if (L.isEmpty()) { izinVer(i); return; }
            if (izinBekleyen != null) izinBekleyen.deny();
            izinBekleyen = i;
            requestPermissions(L.toArray(new String[0]), IZIN);
        }
        @Override public void onPermissionRequestCanceled(PermissionRequest i) { if (i == izinBekleyen) izinBekleyen = null; }
        /* videonun tam ekranı */
        @Override public void onShowCustomView(View v, CustomViewCallback geri) {
            if (tamEkran != null) { geri.onCustomViewHidden(); return; }
            tamEkran = v; tamEkranBitti = geri;
            v.setBackgroundColor(0xFF000000);
            kok.addView(v, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            cubuklar();
        }
        @Override public void onHideCustomView() { tamEkranKapat(); }
        @Override public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); }
    }

    private void tamEkranKapat() {
        if (tamEkran == null) return;
        kok.removeView(tamEkran); tamEkran = null;
        tamEkranBitti.onCustomViewHidden(); tamEkranBitti = null;
        cubuklar();
    }

    /** Yalnız sitenin istediği ve Android'in izin verdiği kaynaklar (kamera, mikrofon) açılır. */
    private void izinVer(PermissionRequest i) {
        List<String> L = new ArrayList<>();
        for (String k : i.getResources()) {
            if (k.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE) && checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) L.add(k);
            if (k.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE) && checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) L.add(k);
        }
        if (L.isEmpty()) i.deny(); else i.grant(L.toArray(new String[0]));
    }
    @Override public void onRequestPermissionsResult(int k, String[] a, int[] s) {
        super.onRequestPermissionsResult(k, a, s);
        if (k == IZIN && izinBekleyen != null) { izinVer(izinBekleyen); izinBekleyen = null; }
        if (k == BILDIRIM) bildirimDegisti();
    }
    @Override protected void onActivityResult(int k, int s, Intent v) {
        super.onActivityResult(k, s, v);
        if (k != DOSYA || dosyaBekleyen == null) return;
        Uri[] L = WebChromeClient.FileChooserParams.parseResult(s, v);
        if (s == RESULT_OK && v != null && v.getClipData() != null) {
            L = new Uri[v.getClipData().getItemCount()];
            for (int i = 0; i < L.length; i++) L[i] = v.getClipData().getItemAt(i).getUri();
        }
        dosyaBekleyen.onReceiveValue(L); dosyaBekleyen = null;
    }
    private void pencereKapat(WebView w) { if (pencereler.remove(w)) { kok.removeView(w); kok.post(w::destroy); } }

    /* ---------------- sayfalardan gelen iletiler (kopru.js) ---------------- */
    private void mesaj(JSONObject m, JavaScriptReplyProxy sayfa) throws JSONException {
        switch (m.optString("t")) {
            case "dinle":
                sayfaEkle(sayfa);
                sayfa.postMessage(u.durum().toString());
                if (!Bildirim.acilacak.isEmpty()) sayfa.postMessage(Bildirim.durum(u).toString());      // uygulama bildirimle açıldı
                break;
            case "bildirim":
                sayfaEkle(sayfa);
                sayfa.postMessage(Bildirim.durum(u).toString());
                Bildirim.hazirla(u);
                break;
            case "kitabim":
                sayfaEkle(sayfa);
                sayfa.postMessage(u.kitabim.durum().toString());
                break;
            case "kitabimSec":
                sayfa.postMessage(new JSONObject().put("t", "kitabimSonuc").put("no", m.getInt("no")).put("hata", u.kitabim.sec(m.getString("kitap"), m.optBoolean("mobil"))).toString());
                break;
            case "kitabimDurdur": u.kitabim.durdur(); break;
            case "bildirimIzin": bildirimIzni(m.optBoolean("ilk")); break;
            case "bildirimAcildi": Bildirim.acildi(); break;
            case "oturum": u.oturum(m.getString("uid"), m.getString("jeton")); break;
            case "cikti": u.cikti(); break;
            case "temizlendi": u.kayit.edit().remove("temizle").apply(); betikYenile(); break;
            case "secim":
                u.kayit.edit().putString("secim", m.getString("rol")).apply();
                break;
            case "indir":
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED && !u.kayit.contains("bildirimSoruldu")) {
                    u.kayit.edit().putBoolean("bildirimSoruldu", true).apply();
                    requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, BILDIRIM);
                }
                u.indir(idler(m));
                break;
            case "durdur": u.iptalEt(); break;
            case "vazgec": u.vazgec(m.getString("id")); break;
            case "sil": u.sil(idler(m)); break;
            case "kur": Surum.indirVeKur(u); break;
            case "simge": u.kayit.edit().putString("simge", Simge.gecerli(m.getString("ad"))).apply(); betikYenile(); break;   // ana ekranda onStop'ta değişir
            case "oku": okuyucu.oku(m, sayfa); break;
            case "sus": okuyucu.sus(); break;
            case "kaydet": dosyalar.parca(m); break;
            case "yazdir": dosyalar.yazdir(m.getString("html"), m.getString("adres"), m.optString("ad"), sunucu, kok); break;
            default: Log.w(Kidef.TAG, "Bilinmeyen ileti");
        }
    }
    private void sayfaEkle(JavaScriptReplyProxy sayfa) {
        sayfalar.remove(sayfa); sayfalar.add(sayfa);
        if (sayfalar.size() > 8) sayfalar.remove(0);
    }

    /* ---------------- bildirimler (Bildirim.java, sitede sistem/bildirim.js) ---------------- */
    /** Bildirime dokunuldu: hangi sayfanın açılacağını site bilir. */
    private void dokunulan(Intent i) {
        String tur = i.getStringExtra("bildirim");
        if (tur == null) return;
        i.removeExtra("bildirim");
        String etiket = i.getStringExtra("etiket");
        Bildirim.acilacak = tur; Bildirim.acilacakEtiket = etiket == null ? "" : etiket;
        while (!pencereler.isEmpty()) pencereKapat(pencereler.peek());        // ayrı pencere ya da tam ekran video ilgili yerin üstünde kalmasın
        tamEkranKapat();
        bildirimDegisti();
        u.ana.removeCallbacks(anaSayfaya);
        u.ana.postDelayed(anaSayfaya, 2500);
    }
    /** İlgili yeri yalnız ana sayfa açabilir: kitap gibi tek başına açılmış bir sayfadaysa oraya dönülür, bildirim orada açılır. */
    private final Runnable anaSayfaya = () -> {
        String adres = web == null ? null : web.getUrl(), yol = adres == null ? null : Uri.parse(adres).getPath();
        if (Bildirim.acilacak.isEmpty() || yol == null || yol.equals("/") || yol.equals("/index.html") || yol.startsWith("/__uygulama/")) return;
        web.loadUrl(Kidef.SITE + "index.html");
    };
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); dokunulan(i); }
    @Override public void bildirimDegisti() {
        try {
            String s = Bildirim.durum(u).toString();
            for (JavaScriptReplyProxy p : sayfalar) p.postMessage(s);
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    /** ilk: giriş yapınca bir kez kendiliğinden sorulur; ayardaki düğmede izin kapatılmışsa telefonun bildirim ayarı açılır. */
    private void bildirimIzni(boolean ilk) {
        if (Bildirim.izinVar(this)) { bildirimDegisti(); return; }
        boolean soruldu = u.kayit.contains("bildirimSoruldu");
        if (Build.VERSION.SDK_INT >= 33 && (!soruldu || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS) && !ilk)) {
            u.kayit.edit().putBoolean("bildirimSoruldu", true).apply();
            requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, BILDIRIM);
        } else if (!ilk) {
            Intent i = Build.VERSION.SDK_INT >= 26 ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())
                : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null));
            try { startActivity(i); } catch (ActivityNotFoundException e) { Toast.makeText(this, "Telefonun ayarlarından Kidef Arapça bildirimlerini aç.", Toast.LENGTH_LONG).show(); }
        }
    }
    private static List<String> idler(JSONObject m) throws JSONException {
        List<String> L = new ArrayList<>();
        for (int i = 0; i < m.getJSONArray("ids").length(); i++) L.add(m.getJSONArray("ids").getString(i));
        return L;
    }
    @Override public void durumDegisti() {
        String s = u.durum().toString(), k;
        try { k = u.kitabim.durum().toString(); } catch (JSONException e) { throw new IllegalStateException(e); }
        for (JavaScriptReplyProxy p : sayfalar) { p.postMessage(s); p.postMessage(k); }
        if (u.kayit.getBoolean("temizle", false) && web != null) { betikYenile(); web.loadUrl(Kidef.SITE + "index.html"); }
    }
    /** «Yenile» önerisi derste araya girmesin: saatte en çok bir kez çıkar; yeni sayfalar her açılışta zaten gelir. */
    @Override public void siteYenilendi() {
        yeniSite = true;
    }
    /** Sitenin yenisi sorulmadan geçerli olur: uygulamaya yarım saatten uzun aradan sonra dönülünce sayfa yenilenir, açık sekmeler durur. */
    private boolean yeniSite;
    private long gidis;
    @Override protected void onStart() {
        super.onStart();
        u.gorunur = true;
        getSystemService(JobScheduler.class).cancel(2);
        if (yeniSite && gidis > 0 && SystemClock.elapsedRealtime() - gidis > SAAT / 2 && web != null && pencereler.isEmpty() && tamEkran == null) { yeniSite = false; web.reload(); }
    }

    /* ---------------- ekran ---------------- */
    /** Dik tutunca telefonun üst çubuğu görünür, yan çevirince ve videoda bütün ekran siteye kalır. */
    @SuppressWarnings("deprecation")
    private void cubuklar() {
        boolean tam = tamEkran != null || getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if (tam) c.hide(WindowInsets.Type.systemBars()); else c.show(WindowInsets.Type.systemBars());
            kok.requestApplyInsets();
        } else {
            getWindow().getDecorView().setSystemUiVisibility((tam ? View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY : 0) | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
            if (tam) getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        }
    }
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); cubuklar(); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (tamEkran != null) { tamEkranKapat(); return; }
        if (pencereler.isEmpty() && web != null) {            // önce açık indirme menüsü ya da güncelleme penceresi kapanır (kopru.js)
            web.evaluateJavascript("!!(window.__kidefGeri && __kidefGeri())", s -> { if (!"true".equals(s)) geri(); });
        } else geri();
    }
    private void geri() {
        WebView w = pencereler.isEmpty() ? web : pencereler.peek();
        if (w != null && w.canGoBack()) w.goBack();
        else if (w != web) pencereKapat(w);
        else moveTaskToBack(true);
    }
    @Override protected void onResume() { super.onResume(); if (web != null) web.onResume(); u.saatIsle(); yokla(); bildirimDegisti(); }
    @Override protected void onPause() { u.ana.removeCallbacks(yokla); okuyucu.sus(); if (web != null) web.onPause(); CookieManager.getInstance().flush(); super.onPause(); }
    @Override protected void onStop() {
        super.onStop();
        u.gorunur = false; gidis = SystemClock.elapsedRealtime();
        Surum.sirala(u);
        if (!isChangingConfigurations()) Simge.uygula(this);
    }
    @Override protected void onDestroy() {
        u.dinleyiciler.remove(this);
        getSystemService(ConnectivityManager.class).unregisterNetworkCallback(agIzle);
        okuyucu.kapat();
        for (WebView w : pencereler) w.destroy();
        if (web != null) { kok.removeAllViews(); web.destroy(); }
        super.onDestroy();
    }
}
