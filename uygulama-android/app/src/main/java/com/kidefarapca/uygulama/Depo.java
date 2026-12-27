package com.kidefarapca.uygulama;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.zip.GZIPInputStream;

/**
 * İndirilmiş site ve kitap dosyaları. Dosyalar içerik özetleriyle (Git'in özeti) saklanır, her paketin bir listesi vardır:
 * sitedeki yol → özet. Yeni sürümde yalnız değişen dosyalar iner; hepsi doğrulanınca liste tek hamlede değişir,
 * yarım kalan indirme açık kitabı bozmaz. Android'e bağlı değildir (test/ bunu kullanır).
 */
class Depo {
    static final class Dosya {
        final String ozet; final long boyut;
        Dosya(String ozet, long boyut) { this.ozet = ozet; this.boyut = boyut; }
    }
    static final class Liste {
        final Map<String, String> surumler = new HashMap<>();       // depo → sürüm
        final Map<String, Dosya> dosyalar = new HashMap<>();        // sitedeki yol → dosya
        long zaman, boyut, bekleyen;                                // bekleyen: yenisi çıkmış, daha inmemiş ses, resim ve belgeler (bayt)
        /** Öğrencinin seçmediği, bu yüzden inmeyen baskılar («a,b»); hepsi indiyse  */
        String haric() { String h = surumler.get("haric"); return h == null ? "" : h; }
        /** Aynı içerik cihazda bir kez durur. */
        void boyutla() {
            Map<String, Long> m = new HashMap<>();
            for (Dosya d : dosyalar.values()) m.put(d.ozet, d.boyut);
            boyut = 0;
            for (long b : m.values()) boyut += b;
        }
    }
    interface Izle {
        void ilerledi(long inen, long toplam);
        boolean iptalMi();
    }
    static final class Iptal extends IOException { Iptal() { super("İptal edildi"); } }

    /** Sınamada değiştirilebilen sunucu adresleri. */
    String surumAdresi = "https://github.com/" + Paketler.SAHIP + "/%s.git/info/refs?service=git-upload-pack";
    String agacAdresi = "https://api.github.com/repos/" + Paketler.SAHIP + "/%s/git/trees/%s?recursive=1";
    String[] dosyaAdresleri = { "https://raw.githubusercontent.com/" + Paketler.SAHIP + "/%1$s/%2$s/%3$s", "https://" + Paketler.SAHIP + ".github.io/%1$s/%3$s" };
    int bekle = 2000;
    private static final int ISCI = 8;
    static { System.setProperty("http.maxConnections", String.valueOf(ISCI)); }        // bağlantılar dosyadan dosyaya yeniden kullanılsın

    private final File kok;
    private final Map<String, Liste> listeler = new HashMap<>();

    Depo(File kok) {
        this.kok = kok;
        new File(kok, "liste").mkdirs();
        for (String id : Paketler.HEPSI.keySet()) {
            try { listeler.put(id, coz(new String(oku(listeDosyasi(id)), StandardCharsets.UTF_8))); } catch (Exception e) { /* indirilmemiş */ }
        }
        for (int n = 5; n <= 10; n++) try { eskiyiBol(String.valueOf(n)); } catch (IOException | JSONException e) { /* eski kitap yok */ }
    }

    /** 0.1.0'da sınıf tek paketti: inmiş dosyalar yeni bölümlere dağıtılır, eksikleri ilk güncellemede iner. */
    private void eskiyiBol(String id) throws IOException, JSONException {
        File f = listeDosyasi(id);
        if (!f.exists()) return;
        Map<String, Liste> yeni = new HashMap<>();
        Liste eski = coz(new String(oku(f), StandardCharsets.UTF_8));
        for (Map.Entry<String, Dosya> d : eski.dosyalar.entrySet()) {
            String[] y = Paketler.depoYolu(d.getKey());
            String p = Paketler.paketi(y[0], y[1]);
            if (p == null || p.equals(Paketler.CEKIRDEK)) continue;
            Liste l = yeni.get(p);
            if (l == null) { yeni.put(p, l = new Liste()); l.zaman = eski.zaman; }
            l.dosyalar.put(d.getKey(), d.getValue());
        }
        for (Map.Entry<String, Liste> e : yeni.entrySet()) if (!listeler.containsKey(e.getKey())) {
            e.getValue().boyutla();
            yaz(listeDosyasi(e.getKey()), sar(e.getValue()).getBytes(StandardCharsets.UTF_8));
            listeler.put(e.getKey(), e.getValue());
        }
        f.delete();
    }

    /* ---------------- okuma ---------------- */
    synchronized Liste liste(String id) { return listeler.get(id); }
    synchronized Set<String> hazirlar() { return new HashSet<>(listeler.keySet()); }

    /** Sitedeki yolun (/kitap/…/index.html) bu cihazdaki dosyası; yoksa null. hepsi: site dışındaki bölümlere de bakılsın mı? */
    synchronized File bul(String yol, boolean hepsi) {
        if (yol.endsWith("/")) yol += "index.html";
        for (Map.Entry<String, Liste> e : listeler.entrySet()) {
            if (!hepsi && !e.getKey().equals(Paketler.CEKIRDEK)) continue;
            Dosya d = e.getValue().dosyalar.get(yol);
            if (d != null) { File f = blob(d.ozet); return f.length() == d.boyut ? f : null; }
        }
        return null;
    }
    private File blob(String ozet) { return new File(kok, "dosya/" + ozet.substring(0, 2) + "/" + ozet.substring(2)); }
    private File listeDosyasi(String id) { return new File(kok, "liste/" + id + ".json"); }

    /* ---------------- indirme ---------------- */
    /** Paketleri son sürüme getirir (indirilmemişse indirir). → listesi değişen paketler */
    List<String> esitle(Collection<String> paketler, Izle izle) throws IOException { return esitle(paketler, false, izle); }
    /** yalnizArayuz: inmiş bölümlerin sayfa ve betikleri yenilenir; ses, resim ve belgelerin eskisi kalır, yenisinin boyutu «bekleyen» olur. */
    List<String> esitle(Collection<String> paketler, boolean yalnizArayuz, Izle izle) throws IOException { return esitle(paketler, yalnizArayuz, null, izle); }
    /** haric: bölümlerin inmeyecek baskıları (öğrencinin kitap seçimi); null: inmişken neyse öyle kalır. */
    List<String> esitle(Collection<String> paketler, boolean yalnizArayuz, String haric, Izle izle) throws IOException {
        Map<String, String> son = new HashMap<>();
        Map<String, Map<String, Dosya>> agaclar = new HashMap<>();
        Map<String, Liste> yeni = new LinkedHashMap<>();
        Set<String> onceVar = hazirlar();
        for (String id : paketler) {
            Paketler.Paket p = Paketler.HEPSI.get(id);
            Liste eski = liste(id);
            String h = haric != null ? haric : eski == null ? "" : eski.haric();
            boolean ayni = eski != null && h.equals(eski.haric()) && Paketler.TANIM.equals(eski.surumler.get("tanim")) && (yalnizArayuz || eski.bekleyen == 0);
            for (String depo : p.depolar()) {
                if (!son.containsKey(depo)) son.put(depo, sonSurum(depo));
                ayni &= son.get(depo).equals(eski == null ? null : eski.surumler.get(depo));
            }
            if (ayni) continue;
            Liste l = new Liste();
            l.surumler.put("tanim", Paketler.TANIM);
            if (!h.isEmpty()) l.surumler.put("haric", h);
            for (String depo : p.depolar()) {
                if (izle.iptalMi()) throw new Iptal();
                if (!agaclar.containsKey(depo)) agaclar.put(depo, agac(depo, son.get(depo)));
                l.surumler.put(depo, son.get(depo));
                for (Map.Entry<String, Dosya> d : agaclar.get(depo).entrySet()) {
                    if (p.icerir(depo, d.getKey()) && !Paketler.haricMi(d.getKey(), h)) l.dosyalar.put(Paketler.siteYolu(depo, d.getKey()), d.getValue());
                }
            }
            if (yalnizArayuz && eski != null && !id.equals(Paketler.CEKIRDEK)) beklet(eski, l);
            l.boyutla();
            if (l.dosyalar.isEmpty()) throw new IOException("Dosya listesi boş geldi: " + p.tamAd());
            yeni.put(id, l);
        }

        List<String> degisen = new ArrayList<>();
        /* bütün paketlerin eksikleri; içerik ortaksa bir kez iner */
        Map<String, String[]> eksik = new LinkedHashMap<>();
        long toplam = 0;
        for (Map.Entry<String, Liste> e : yeni.entrySet()) {
            for (Map.Entry<String, Dosya> d : e.getValue().dosyalar.entrySet()) {
                Dosya x = d.getValue();
                if (eksik.containsKey(x.ozet) || blob(x.ozet).length() == x.boyut && blob(x.ozet).exists()) continue;
                String[] y = Paketler.depoYolu(d.getKey());
                eksik.put(x.ozet, new String[] { y[0], son.get(y[0]), y[1] });
                toplam += x.boyut;
            }
        }
        izle.ilerledi(0, toplam);
        if (kok.getUsableSpace() > 0 && kok.getUsableSpace() < toplam + 100_000_000L) {
            throw new IOException("Cihazda yer yetmiyor: " + Math.round((toplam + 100_000_000L) / 1e6) + " MB boş yer gerekli.");
        }
        indir(eksik, toplam, izle);

        for (Map.Entry<String, Liste> e : yeni.entrySet()) {
            e.getValue().zaman = System.currentTimeMillis();
            Liste eski = liste(e.getKey());
            boolean ayniIcerik = eski != null && ozetler(eski).equals(ozetler(e.getValue()));
            synchronized (this) {
                if (onceVar.contains(e.getKey()) && !listeler.containsKey(e.getKey())) continue;       // yenisi inerken silindi: geri gelmesin
                yaz(listeDosyasi(e.getKey()), sar(e.getValue()).getBytes(StandardCharsets.UTF_8));
                listeler.put(e.getKey(), e.getValue());
            }
            if (!ayniIcerik) degisen.add(e.getKey());
        }
        return degisen;
    }
    /** Yenisi çıkmış, daha inmemiş ses, resim ve belgesi olan bölümler. */
    synchronized Set<String> bekleyenler() {
        Set<String> s = new HashSet<>();
        for (Map.Entry<String, Liste> e : listeler.entrySet()) if (e.getValue().bekleyen > 0) s.add(e.getKey());
        return s;
    }
    synchronized long bekleyenBoyut() { long b = 0; for (Liste l : listeler.values()) b += l.bekleyen; return b; }
    private void beklet(Liste eski, Liste yeni) {
        Map<String, Long> bekleyen = new HashMap<>();
        for (Iterator<Map.Entry<String, Dosya>> i = yeni.dosyalar.entrySet().iterator(); i.hasNext(); ) {
            Map.Entry<String, Dosya> d = i.next();
            Dosya y = d.getValue(), x = eski.dosyalar.get(d.getKey());
            if (Paketler.arayuzMu(d.getKey()) || blob(y.ozet).exists() && blob(y.ozet).length() == y.boyut) continue;
            bekleyen.put(y.ozet, y.boyut);
            if (x == null || blob(x.ozet).length() != x.boyut) i.remove(); else d.setValue(x);
        }
        for (long b : bekleyen.values()) yeni.bekleyen += b;
    }
    private static Map<String, String> ozetler(Liste l) {
        Map<String, String> m = new HashMap<>();
        for (Map.Entry<String, Dosya> d : l.dosyalar.entrySet()) m.put(d.getKey(), d.getValue().ozet);
        return m;
    }

    private void indir(Map<String, String[]> eksik, long toplam, Izle izle) throws IOException {
        ConcurrentLinkedQueue<Map.Entry<String, String[]>> kuyruk = new ConcurrentLinkedQueue<>(eksik.entrySet());
        AtomicLong inen = new AtomicLong();
        AtomicReference<IOException> hata = new AtomicReference<>();
        List<Thread> isciler = new ArrayList<>();
        for (int i = 0; i < Math.min(ISCI, eksik.size()); i++) {
            Thread t = new Thread(() -> {
                Map.Entry<String, String[]> e;
                while (hata.get() == null && (e = kuyruk.poll()) != null) {
                    try { dosyaIndir(e.getKey(), e.getValue(), inen, toplam, izle); }
                    catch (IOException x) { hata.compareAndSet(null, x); }
                    catch (RuntimeException x) { hata.compareAndSet(null, new IOException(x)); }
                }
            }, "indir-" + i);
            t.start(); isciler.add(t);
        }
        for (Thread t : isciler) {
            try { t.join(); } catch (InterruptedException e) { hata.compareAndSet(null, new Iptal()); Thread.currentThread().interrupt(); }
        }
        if (hata.get() != null) throw hata.get();
    }

    private void dosyaIndir(String ozet, String[] yer, AtomicLong inen, long toplam, Izle izle) throws IOException {
        File hedef = blob(ozet), gecici = new File(hedef.getPath() + ".tmp");
        hedef.getParentFile().mkdirs();
        IOException hata = null;
        boolean yogun = false;
        for (int tur = 0; tur < (yogun ? 6 : 3); tur++) {              // GitHub çok istekte 429 verir: tek dosya yüzünden bütün indirme düşmesin, daha uzun beklenir
            for (String adres : dosyaAdresleri) {
                if (izle.iptalMi()) throw new Iptal();
                long bu = 0;
                try {
                    HttpURLConnection c = ac(String.format(adres, yer[0], yer[1], kodla(yer[2])));
                    int kod = c.getResponseCode();
                    if (kod == 429 || kod == 403 || kod >= 500) yogun = true;
                    if (kod != 200) { bosalt(c); throw new IOException("İndirilemedi (" + kod + "): " + yer[2]); }
                    long boyut = c.getContentLengthLong();
                    MessageDigest h = sha1();
                    /* Git özeti boyutla başlar; sunucu boyutu söylemezse dosya indikten sonra hesaplanır */
                    boolean anlik = boyut >= 0 && c.getContentEncoding() == null;
                    if (anlik) h.update(("blob " + boyut + "\0").getBytes(StandardCharsets.UTF_8));
                    try (InputStream g = c.getInputStream(); FileOutputStream f = new FileOutputStream(gecici)) {
                        byte[] t = new byte[65536];
                        for (int n; (n = g.read(t)) > 0; ) {
                            if (izle.iptalMi()) throw new Iptal();
                            f.write(t, 0, n); if (anlik) h.update(t, 0, n);
                            bu += n; izle.ilerledi(inen.addAndGet(n), toplam);
                        }
                    }
                    if (!(anlik ? onalti(h.digest()) : gitOzeti(gecici)).equals(ozet)) throw new IOException("Dosya bozuk indi: " + yer[2]);
                    if (!gecici.renameTo(hedef)) throw new IOException("Dosya yazılamadı: " + yer[2]);
                    return;
                } catch (IOException e) {
                    gecici.delete();
                    inen.addAndGet(-bu);
                    if (e instanceof Iptal) throw e;
                    hata = e;
                }
            }
            for (long son = System.nanoTime() + (long) bekle * (yogun ? 1 << tur : tur + 1) * 1_000_000; System.nanoTime() < son; ) {
                if (izle.iptalMi()) throw new Iptal();
                try { Thread.sleep(Math.min(200, bekle)); } catch (InterruptedException e) { throw new Iptal(); }
            }
        }
        throw hata;
    }

    /** Son sürümün kimliği; GitHub API'sinin saatlik sınırına takılmayan yoldan. */
    String sonSurum(String depo) throws IOException {
        String s = new String(getir(String.format(surumAdresi, depo)), StandardCharsets.UTF_8);
        Matcher m = Pattern.compile("([0-9a-f]{40}) refs/heads/main").matcher(s);
        if (!m.find()) throw new IOException("Sürüm bilgisi okunamadı: " + depo);
        Matcher l = Pattern.compile("([0-9a-f]{40}) refs/kidef/liste/" + m.group(1)).matcher(s);
        if (l.find()) hazirListe.put(m.group(1), l.group(1));
        return m.group(1);
    }
    /** Deponun iş akışının (.github/workflows/dosya-listesi.yml) koyduğu hazır listeler: main'in kimliği → listenin kimliği. */
    private final Map<String, String> hazirListe = new ConcurrentHashMap<>();
    /** Deponun dosya listesi. GitHub API'si saatte 60 istek verdiği için önce hazır listeye bakılır, inen liste saklanır: aynı sürümün bölümleri tek istekle iner. */
    private Map<String, Dosya> agac(String depo, String surum) throws IOException {
        File sakli = new File(kok, "agac/" + depo + ".json");
        try {
            Liste l = coz(new String(oku(sakli), StandardCharsets.UTF_8));
            if (surum.equals(l.surumler.get(depo))) return l.dosyalar;
        } catch (IOException | JSONException | RuntimeException e) { /* saklanmamış */ }
        Liste l = new Liste();
        l.surumler.put(depo, surum);
        l.dosyalar.putAll(agacIndir(depo, surum));
        yaz(sakli, sar(l).getBytes(StandardCharsets.UTF_8));
        return l.dosyalar;
    }
    private Map<String, Dosya> agacIndir(String depo, String surum) throws IOException {
        String hazir = hazirListe.get(surum);
        if (hazir != null) try {
            JSONObject o = new JSONObject(new String(getir(String.format(dosyaAdresleri[0], depo, hazir, "agac.json")), StandardCharsets.UTF_8));
            if (surum.equals(o.getString("commit"))) return agacCoz(depo, o);
        } catch (IOException | JSONException e) { /* liste az önce yenilenmiş olabilir: API'ye sorulur */ }
        try {
            return agacCoz(depo, new JSONObject(new String(getir(String.format(agacAdresi, depo, surum)), StandardCharsets.UTF_8)));
        } catch (JSONException e) { throw new IOException("Dosya listesi okunamadı: " + depo, e); }
    }
    private static Map<String, Dosya> agacCoz(String depo, JSONObject o) throws IOException, JSONException {
        if (o.optBoolean("truncated")) throw new IOException("Dosya listesi eksik geldi: " + depo);
        JSONArray L = o.getJSONArray("tree");
        Map<String, Dosya> m = new HashMap<>();
        for (int i = 0; i < L.length(); i++) {
            JSONObject d = L.getJSONObject(i);
            if ("blob".equals(d.getString("type"))) m.put(d.getString("path"), new Dosya(d.getString("sha"), d.getLong("size")));
        }
        return m;
    }

    /* ---------------- silme ---------------- */
    synchronized void sil(String id) { listeler.remove(id); listeDosyasi(id).delete(); }

    /** Hiçbir listede geçmeyen dosyaları siler. Yalnız açılışta, yarım indirme yokken çağrılır. */
    synchronized void temizle() {
        Set<String> gerek = new HashSet<>();
        for (Liste l : listeler.values()) for (Dosya d : l.dosyalar.values()) gerek.add(d.ozet);
        File[] K = new File(kok, "dosya").listFiles();
        if (K != null) for (File k : K) {
            File[] D = k.listFiles();
            if (D != null) for (File d : D) if (!gerek.contains(k.getName() + d.getName())) d.delete();
        }
    }

    /* ---------------- yardımcılar ---------------- */
    static String yolCoz(String yol) {
        try { return URLDecoder.decode(yol.replace("+", "%2B"), "UTF-8"); } catch (Exception e) { return yol; }
    }
    static String kodla(String yol) {
        StringBuilder s = new StringBuilder();
        try {
            for (String p : yol.split("/")) { if (s.length() > 0) s.append('/'); s.append(URLEncoder.encode(p, "UTF-8").replace("+", "%20")); }
        } catch (java.io.UnsupportedEncodingException e) { throw new IllegalStateException(e); }
        return s.toString();
    }
    static HttpURLConnection ac(String adres) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(adres).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(30000);
        c.setRequestProperty("User-Agent", "kidef-arapca-android");
        c.setRequestProperty("Accept-Encoding", "identity");
        return c;
    }
    static void bosalt(HttpURLConnection c) { try (InputStream e = c.getErrorStream()) { if (e != null) while (e.read(new byte[4096]) > 0) { } } catch (IOException x) { /* bağlantı kapandı */ } }
    static byte[] getir(String adres) throws IOException {
        HttpURLConnection c = ac(adres);
        c.setRequestProperty("Accept-Encoding", "gzip");                 // dosya listesi 2,5 MB yerine 0,6 MB iner
        int kod = c.getResponseCode();
        if (kod != 200) {
            bosalt(c);
            throw new IOException(kod == 403 || kod == 429 ? "Sunucu şu an çok yoğun. Biraz sonra yeniden dene." : "Sunucuya ulaşılamadı (" + kod + ").");
        }
        try (InputStream h = c.getInputStream(); InputStream g = "gzip".equalsIgnoreCase(c.getContentEncoding()) ? new GZIPInputStream(h) : h) { return hepsi(g); }
    }
    static byte[] hepsi(InputStream g) throws IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] t = new byte[65536];
        for (int n; (n = g.read(t)) > 0; ) b.write(t, 0, n);
        return b.toByteArray();
    }
    static byte[] oku(File f) throws IOException { try (InputStream g = new FileInputStream(f)) { return hepsi(g); } }
    static void yaz(File f, byte[] v) throws IOException {
        File g = new File(f.getPath() + ".tmp");
        f.getParentFile().mkdirs();
        try (FileOutputStream o = new FileOutputStream(g)) { o.write(v); o.getFD().sync(); }
        if (!g.renameTo(f)) throw new IOException("Yazılamadı: " + f.getName());
    }
    static MessageDigest sha1() { try { return MessageDigest.getInstance("SHA-1"); } catch (Exception e) { throw new IllegalStateException(e); } }
    static String onalti(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format("%02x", x)); return s.toString(); }
    static String gitOzeti(File f) throws IOException {
        MessageDigest h = sha1();
        h.update(("blob " + f.length() + "\0").getBytes(StandardCharsets.UTF_8));
        try (InputStream g = new FileInputStream(f)) { byte[] t = new byte[65536]; for (int n; (n = g.read(t)) > 0; ) h.update(t, 0, n); }
        return onalti(h.digest());
    }

    private static String sar(Liste l) throws IOException {
        try {
            JSONObject d = new JSONObject();
            for (Map.Entry<String, Dosya> e : l.dosyalar.entrySet()) d.put(e.getKey(), e.getValue().ozet + " " + e.getValue().boyut);
            return new JSONObject().put("surumler", new JSONObject(l.surumler)).put("zaman", l.zaman).put("bekleyen", l.bekleyen).put("dosyalar", d).toString();
        } catch (JSONException e) { throw new IOException(e); }
    }
    private static Liste coz(String s) throws JSONException {
        JSONObject o = new JSONObject(s), v = o.getJSONObject("surumler"), d = o.getJSONObject("dosyalar");
        Liste l = new Liste();
        l.zaman = o.getLong("zaman"); l.bekleyen = o.optLong("bekleyen");
        for (Iterator<String> i = v.keys(); i.hasNext(); ) { String k = i.next(); l.surumler.put(k, v.getString(k)); }
        for (Iterator<String> i = d.keys(); i.hasNext(); ) {
            String k = i.next(), x = d.getString(k); int b = x.indexOf(' ');
            Dosya y = new Dosya(x.substring(0, b), Long.parseLong(x.substring(b + 1)));
            l.dosyalar.put(k, y);
        }
        l.boyutla();
        return l;
    }
}
