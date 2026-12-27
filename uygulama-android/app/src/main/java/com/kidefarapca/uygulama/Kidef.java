package com.kidefarapca.uygulama;

import android.app.Application;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.BatteryManager;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArraySet;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Uygulamanın ortak durumu: giriş kaydı, indirilen paketler, süren indirme. */
public class Kidef extends Application {
    static final String TAG = "Kidef", SITE = "https://kidefarapca.com/";
    interface Dinleyici { void durumDegisti(); void siteYenilendi(); default void bildirimDegisti() { } }

    static Kidef uyg;
    Depo depo;
    Onbellek onbellek;
    final Kitabim kitabim = new Kitabim(this);
    SharedPreferences kayit;
    final Handler ana = new Handler(Looper.getMainLooper());
    final ExecutorService ag = Executors.newCachedThreadPool();
    final Set<Dinleyici> dinleyiciler = new CopyOnWriteArraySet<>();

    /* süren indirme */
    private boolean calisiyor;
    volatile boolean iptal;
    volatile String suren = "", hata = "";
    volatile long inen, toplam, hiz;
    private long olcumZ, olcumInen;
    private boolean haberBekliyor;
    /* ses, resim ve belgelerin yenisi arkada, sessizce iner: kullanıcı bir şey isteyince yol verir, olmazsa düğmesi görünür */
    private volatile boolean sessiz, yolVer, arkadaOlmadi;
    volatile boolean gorunur;                                       // ekran açık mı (AnaEkran)

    @Override public void onCreate() {
        super.onCreate();
        uyg = this;
        kayit = getSharedPreferences("kayit", MODE_PRIVATE);
        depo = new Depo(new File(getFilesDir(), "depo"));
        onbellek = new Onbellek(new File(getFilesDir(), "yan"));
        ag.execute(() -> { if (istenen().isEmpty() && depo.bekleyenler().isEmpty()) depo.temizle(); });
        JobScheduler js = getSystemService(JobScheduler.class);
        if (js.getPendingJob(1) == null) {
            js.schedule(new JobInfo.Builder(1, new ComponentName(this, GuncellemeIsi.class))
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED).setPeriodic(6 * 3600_000L).setPersisted(true).build());
        }
    }

    /* ---------------- giriş ve hak ---------------- */
    boolean kitapAcik() {
        long t = System.currentTimeMillis(), son = kayit.getLong("sonGorulen", 0);
        return Hak.indirebilir(kayit.getString("rol", ""), kayit.getLong("hakBit", 0), Hak.simdi(t, son)) && !Hak.sureDoldu(kayit.getLong("giris", 0), t, son);
    }

    /** Bu bölüm bu hesapta iner ve açılır mı? */
    boolean acik(String id) { return id.equals(Paketler.CEKIRDEK) || kitapAcik() || kitabim.acik(id); }

    /** Zaman ilerlesin; ay dolduysa giriş silinsin. → az önce dolduysa true */
    boolean saatIsle() {
        long t = Hak.simdi(System.currentTimeMillis(), kayit.getLong("sonGorulen", 0));
        kayit.edit().putLong("sonGorulen", t).apply();
        if (!Hak.sureDoldu(kayit.getLong("giris", 0), t, t)) return false;
        kayit.edit().remove("uid").remove("rol").remove("hakBit").remove("siniflar").remove("giris").putBoolean("temizle", true).apply();
        haber();
        return true;
    }
    /** Sitede giriş yapıldı: rol sitedeki kayıttan okunur (jeton yalnız kendi kaydını okuyabilir). */
    void oturum(String uid, String jeton) {
        if (!uid.matches("[A-Za-z0-9_-]{1,128}")) return;
        if (!uid.equals(kayit.getString("uid", ""))) {
            long t = System.currentTimeMillis();
            kayit.edit().putString("uid", uid).remove("rol").remove("hakBit").remove("siniflar").putLong("giris", t).putLong("sonGorulen", t).apply();
        }
        ag.execute(() -> {
            try {
                JSONObject r = alan(jeton, "kullanicilar/" + uid + "?mask.fieldPaths=role", "role");
                if (r == null) throw new IOException("Rol okunamadı");
                String rol = r.optString("stringValue");
                /* hak kaydı yoksa destek yoktur; kurallar yayınlanmadıysa da okunamaz */
                JSONObject h = "teacher".equals(rol) ? alan(jeton, "uygulamaHak/" + uid, "bit") : null;
                String sinif = Hak.ogrenciMi(rol) ? Kitabim.baglar(uid, jeton) : null;
                if (uid.equals(kayit.getString("uid", ""))) (sinif == null ? kayit.edit().remove("siniflar") : kayit.edit().putString("siniflar", sinif)).putString("rol", rol).putLong("hakBit", h == null ? 0 : Hak.an(h.optString("timestampValue"))).apply();
                haber();
            } catch (IOException | JSONException e) { Log.w(TAG, "Oturum: " + e.getMessage()); }
        });
    }
    /** Firestore belgesinin bir alanı; belge yoksa ya da okuma izni yoksa null, ağ ve sunucu hatasında IOException */
    private static JSONObject alan(String jeton, String yol, String ad) throws IOException, JSONException {
        HttpURLConnection c = Depo.ac("https://firestore.googleapis.com/v1/projects/kidefarapca-98f9c/databases/(default)/documents/" + yol);
        c.setRequestProperty("Authorization", "Bearer " + jeton);
        int kod = c.getResponseCode();
        if (kod != 200) { Depo.bosalt(c); if (kod == 403 || kod == 404) return null; throw new IOException("Hesap okunamadı: " + kod); }
        JSONObject f = new JSONObject(new String(Depo.hepsi(c.getInputStream()), StandardCharsets.UTF_8)).optJSONObject("fields");
        return f == null ? null : f.optJSONObject(ad);
    }
    /** Firestore sorgusu; okuma izni yoksa boş liste */
    static JSONArray sorgu(String jeton, JSONObject govde) throws IOException, JSONException {
        HttpURLConnection c = Depo.ac("https://firestore.googleapis.com/v1/projects/kidefarapca-98f9c/databases/(default)/documents:runQuery");
        c.setRequestProperty("Authorization", "Bearer " + jeton);
        c.setRequestProperty("Content-Type", "application/json");
        c.setDoOutput(true);
        try (OutputStream o = c.getOutputStream()) { o.write(govde.toString().getBytes(StandardCharsets.UTF_8)); }
        int kod = c.getResponseCode();
        if (kod != 200) { Depo.bosalt(c); if (kod == 403) return new JSONArray(); throw new IOException("Hesap okunamadı: " + kod); }
        return new JSONArray(new String(Depo.hepsi(c.getInputStream()), StandardCharsets.UTF_8));
    }
    void cikti() {
        if (!kayit.contains("uid") || BuildConfig.DEBUG && "deneme".equals(kayit.getString("uid", ""))) return;
        kayit.edit().remove("uid").remove("rol").remove("hakBit").remove("siniflar").remove("giris").apply();
        Bildirim.topla(this);
        haber();
    }

    /** Kişisel telefon ya da tablet mi? Pili olmayan cihaz akıllı tahtadır: orada sitenin kendi çıkış kuralları sürer. */
    boolean kisiselCihaz() {
        Intent b = registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        return b == null || b.getBooleanExtra(BatteryManager.EXTRA_PRESENT, true);
    }

    /* ---------------- ağ ---------------- */
    boolean internetVar() { return yetenek(NetworkCapabilities.NET_CAPABILITY_INTERNET); }
    boolean sinirsizAg() { return yetenek(NetworkCapabilities.NET_CAPABILITY_NOT_METERED); }
    /** Kablosuzda hiç sorulmaz; mobil veride 50 MB'tan büyükse sorulur (Geylani, 27.12.2026). */
    static final long MOBIL_SINIR = 50_000_000;
    boolean sormadanIner(long boyut) { return sinirsizAg() || internetVar() && boyut <= MOBIL_SINIR; }
    private boolean yetenek(int y) {
        ConnectivityManager c = getSystemService(ConnectivityManager.class);
        Network n = c.getActiveNetwork();
        NetworkCapabilities k = n == null ? null : c.getNetworkCapabilities(n);
        return k != null && k.hasCapability(y);
    }

    /* ---------------- indirme ---------------- */
    Set<String> istenen() { return new LinkedHashSet<>(kayit.getStringSet("istenen", Collections.emptySet())); }
    private void istenenYaz(Set<String> s) { kayit.edit().putStringSet("istenen", new HashSet<>(s)).apply(); }

    void indir(Collection<String> ids) {
        Set<String> s = istenen();
        boolean yeni = false;
        for (String id : ids) if (Paketler.HEPSI.containsKey(id) && acik(id)) { s.add(id); yeni = true; }
        if (!yeni) return;
        istenenYaz(s);
        hata = ""; iptal = false; yolVer = sessiz;
        haber();
        Intent i = new Intent(this, IndirmeServisi.class);
        if (android.os.Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
    }
    /** Kablosuz ağ gelince inecek (AnaEkran.arkaPlan, GuncellemeIsi) */
    void iste(Collection<String> ids) { Set<String> s = istenen(); s.addAll(ids); istenenYaz(s); hata = ""; haber(); }
    /** Süren bölüm bırakılır, istenenler durur: seçim değişti */
    void yenidenBasla() { yeniden = true; }
    private volatile boolean yeniden;
    void iptalEt() { iptal = true; istenenYaz(Collections.emptySet()); haber(); }
    void vazgec(String id) { Set<String> s = istenen(); s.remove(id); istenenYaz(s); haber(); }
    void sil(Collection<String> ids) {
        Set<String> s = istenen(); s.removeAll(ids); istenenYaz(s);
        for (String id : ids) if (Paketler.HEPSI.containsKey(id) && !id.equals(Paketler.CEKIRDEK)) depo.sil(id);
        yolVer = sessiz;
        haber();
        ag.execute(() -> { synchronized (this) { if (calisiyor) return; } depo.temizle(); });      // sürüyorsa sonraki açılışta temizlenir
    }

    /** İstenenleri indirir, indirilmişleri günceller: arayüzü her ağda, ses, resim ve belgeyi sormadanIner() izin verdiğinde. Aynı anda tek iş sürer; sürüyorsa hemen döner. */
    void esitle() { esitle(true); }
    /** istenenler: yarım kalan bölümler de insin mi? (mobil veride kendiliğinden sürmez) */
    void esitle(boolean istenenler) {
        synchronized (this) { if (calisiyor) return; calisiyor = true; }
        iptal = false; hata = ""; yeniden = false;
        Set<String> denenen = new HashSet<>();
        try {
            for (String id; istenenler && (id = siradaki(denenen)) != null; ) { denenen.add(id); isle(id, Collections.singleton(id)); }
            Set<String> var = depo.hazirlar();
            for (String id : depo.hazirlar()) if (!acik(id)) var.remove(id);
            if (!iptal && !var.isEmpty()) isle("guncelleme", var);
            var.retainAll(depo.bekleyenler());
            if (!iptal && !var.isEmpty() && sormadanIner(depo.bekleyenBoyut())) sessizIndir(var); else arkadaOlmadi = false;
            Log.i(TAG, "Denetlendi");
        } catch (Depo.Iptal e) { /* kullanıcı durdurdu; inen dosyalar durur, yeniden istenince kaldığı yerden sürer */ }
        catch (IOException e) { hata = e.getMessage() == null || !internetVar() ? "İnternete ulaşılamadı. Bağlantı gelince yeniden dene." : e.getMessage(); Log.w(TAG, "Eşitleme", e); }
        finally {
            boolean ayikla = istenen().isEmpty() && kitabim.ayikla();
            suren = ""; inen = toplam = hiz = 0;
            synchronized (this) { calisiyor = false; }
            if (ayikla) ag.execute(() -> { synchronized (this) { if (calisiyor) return; } depo.temizle(); });
            haber();
        }
    }
    private void sessizIndir(Set<String> paketler) {
        final long boyut = depo.bekleyenBoyut();
        suren = ""; yolVer = arkadaOlmadi = false; sessiz = true;
        haber();
        try {
            List<String> L = depo.esitle(paketler, new Depo.Izle() {
                private volatile long bakis; private volatile boolean kes;
                @Override public void ilerledi(long i, long t) { }
                @Override public boolean iptalMi() {
                    long z = android.os.SystemClock.elapsedRealtime();
                    if (z - bakis > 1000) { bakis = z; kes = !sormadanIner(boyut); }        // büyük güncellemede mobil veriye geçilirse durur
                    return kes || iptal || yolVer;
                }
            });
            onbellekle(L);
            Log.i(TAG, "Arkada yenilendi: " + L);
        } catch (Depo.Iptal e) { Log.i(TAG, "Arkadaki güncelleme sonra sürer"); }
        catch (IOException e) { arkadaOlmadi = true; Log.w(TAG, "Arkadaki güncelleme: " + e.getMessage()); }
        finally { sessiz = false; haber(); }
    }
    private String siradaki(Set<String> denenen) {
        Set<String> s = istenen();
        for (String id : Paketler.HEPSI.keySet()) if (s.contains(id) && !denenen.contains(id) && acik(id)) return id;
        return null;
    }
    private void isle(String ad, Set<String> paketler) throws IOException {
        suren = ad; inen = toplam = hiz = 0; olcumZ = 0;
        haber();
        final boolean ders = !ad.equals("guncelleme") && !ad.equals(Paketler.CEKIRDEK);
        List<String> L = depo.esitle(paketler, ad.equals("guncelleme"), ders ? kitabim.haric(ad) : null, new Depo.Izle() {
            private volatile long bakis;
            @Override public void ilerledi(long i, long t) { ilerle(i, t); }
            @Override public boolean iptalMi() {
                long z = android.os.SystemClock.elapsedRealtime();
                if (ders && z - bakis > 1000) { bakis = z; if (kitabim.beklemeli()) iptal = true; }
                return iptal || ders && yeniden;
            }
        });
        if (ders && yeniden) return;                                     // seçim bu arada değişti: bölüm istenmiş kalır
        /* Güncelleme yalnız arayüzü yeniler: o sürerken basılan bölüm istenmiş kalır, ses ve resmi ardından iner. */
        if (!ad.equals("guncelleme")) vazgec(ad);
        if (ders) kitabim.indi(ad);
        if (ad.equals("guncelleme") && L.contains(Paketler.CEKIRDEK)) ana.post(() -> { for (Dinleyici d : dinleyiciler) d.siteYenilendi(); });
        haber();
        onbellekle(L);
    }
    private void onbellekle(List<String> L) {
        for (String id : L) onbellek.onHazirla(depo, depo.liste(id), kayit.getString("tarayici", "Mozilla/5.0 (Linux; Android 14) Chrome/120.0 Mobile Safari/537.36"));
    }
    private synchronized void ilerle(long i, long t) {
        inen = i; toplam = t;
        long z = android.os.SystemClock.elapsedRealtime();
        if (olcumZ == 0) { olcumZ = z; olcumInen = i; }
        else if (z - olcumZ >= 1000) {
            long h = Math.max(0, (i - olcumInen) * 1000 / (z - olcumZ));
            hiz = hiz == 0 ? h : (hiz * 2 + h) / 3;
            olcumZ = z; olcumInen = i;
        }
        haber();
    }
    synchronized boolean calisiyorMu() { return calisiyor; }

    /** Durum değişti: en çok saniyede iki kez haber verilir. */
    void haber() {
        synchronized (ana) { if (haberBekliyor) return; haberBekliyor = true; }
        ana.postDelayed(() -> {
            synchronized (ana) { haberBekliyor = false; }
            for (Dinleyici d : dinleyiciler) d.durumDegisti();
        }, 500);
    }

    /** Sayfalara giden özet. */
    JSONObject durum() {
        try {
            JSONArray P = new JSONArray();
            Set<String> ist = istenen();
            for (Paketler.Paket p : Paketler.HEPSI.values()) {
                Depo.Liste l = depo.liste(p.id);
                P.put(new JSONObject().put("id", p.id).put("no", p.no).put("ad", p.ad).put("mb", p.mb)
                    .put("hazir", l != null && (l.haric().isEmpty() || !kitapAcik())).put("zaman", l == null ? 0 : l.zaman).put("boyut", l == null ? 0 : l.boyut).put("yeni", l == null ? 0 : l.bekleyen)
                    .put("istendi", ist.contains(p.id)).put("izin", acik(p.id)));
            }
            return new JSONObject().put("t", "durum").put("paketler", P).put("suren", suren).put("inen", inen).put("toplam", toplam).put("hiz", hiz)
                .put("hata", hata).put("girisli", kayit.contains("uid")).put("rol", kayit.getString("rol", "")).put("surum", BuildConfig.VERSION_NAME)
                .put("arkada", sormadanIner(depo.bekleyenBoyut()) && !arkadaOlmadi)
                .put("yeniSurum", Surum.elle(this) ? Surum.yeniAd : "").put("yeniHazir", Surum.hazirMi()).put("yeniBoyut", Surum.yeniBoyut).put("yeniIniyor", Surum.iniyor).put("yeniNotlar", new JSONArray(Surum.notlar))
                .put("kalanGun", Hak.kalanGun(kayit.getLong("giris", 0), System.currentTimeMillis(), kayit.getLong("sonGorulen", 0)));
        } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    static Kidef al(Context c) { return (Kidef) c.getApplicationContext(); }
}
