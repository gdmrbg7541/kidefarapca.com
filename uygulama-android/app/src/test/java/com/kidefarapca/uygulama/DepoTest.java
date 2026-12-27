package com.kidefarapca.uygulama;

import static org.junit.Assert.*;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

import java.io.File;
import java.io.IOException;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.atomic.AtomicInteger;

/** İndirme deposu, GitHub'ı taklit eden yerel bir sunucuyla. */
public class DepoTest {
    @Rule public TemporaryFolder klasor = new TemporaryFolder();
    private ServerSocket s;
    private final Map<String, Map<String, String>> depolar = new HashMap<>();     // depo → yol → içerik
    private final Map<String, Integer> surum = new HashMap<>();
    private final AtomicInteger inenDosya = new AtomicInteger(), inenAgac = new AtomicInteger();
    private volatile String bozuk = "";
    private volatile boolean liste, listeEski;
    private final AtomicInteger yogun = new AtomicInteger();                     // sunucu bu kadar isteğe 429 verir
    private static final String LISTE = "abcdef0123456789abcdef0123456789abcdef01";
    private Depo d;

    private static final Depo.Izle SESSIZ = new Depo.Izle() {
        @Override public void ilerledi(long i, long t) { }
        @Override public boolean iptalMi() { return false; }
    };
    private static String ozet(String v) {
        return Depo.onalti(Depo.sha1().digest(("blob " + v.getBytes(StandardCharsets.UTF_8).length + "\0" + v).getBytes(StandardCharsets.UTF_8)));
    }
    private String commit(String depo) { return String.format("%040x", surum.get(depo) + depo.hashCode() * 1000L & 0xffffffffffL); }
    private void koy(String depo, String yol, String v) { depolar.computeIfAbsent(depo, k -> new TreeMap<>()).put(yol, v); surum.merge(depo, 1, Integer::sum); }

    @Before public void kur() throws IOException {
        s = new ServerSocket(0, 50, InetAddress.getByName("127.0.0.1"));
        Thread t = new Thread(() -> {
            while (!s.isClosed()) try { Socket x = s.accept(); new Thread(() -> yanitla(x)).start(); } catch (IOException e) { return; }
        });
        t.setDaemon(true); t.start();
        koy("kidefarapca.com", "index.html", "ana");
        koy("kidefarapca.com", "sistem/bos.js", "");
        koy("kidefarapca.com", "hesap/ş arka.js", "ş");
        koy("kidefarapca.com", "firestore.rules", "gizli");
        koy("kidefarapca.com", "uygulama-android/x.html", "x");
        koy("kidefarapca.com", "kitap/kapaklar/5.webp", "kapak");
        koy("kidefarapca.com", "kitap/5-sinif-2026-2027/index.html", "kitap5");
        koy("kidefarapca.com", "kitapetkinlikleri/5/e1/index.html", "etkinlik5");
        koy("kidefarapca.com", "kitap/6-sinif-2026-2027/index.html", "kitap6");
        koy("kidefarapca-materyal-8", "5-sinif-2026-2027/s1.webp", "sayfa1");
        koy("kidefarapca-materyal-8", "8-sinif-2026-2027/s1.webp", "sekiz");
        koy("kidefarapca-materyal-7", "6-sinif-2026-2027/s1.webp", "altı");
        d = yeni();
    }
    /** İstek başına bir bağlantı. */
    private void yanitla(Socket x) {
        try (Socket k = x; BufferedReader g = new BufferedReader(new InputStreamReader(k.getInputStream(), StandardCharsets.UTF_8)); OutputStream c = k.getOutputStream()) {
            String[] p = Depo.yolCoz(g.readLine().split(" ")[1]).split("/", 5);       // /tür/depo/sürüm/yol
            for (String l; (l = g.readLine()) != null && !l.isEmpty(); ) { }
            String v = null;
            Map<String, String> D = depolar.get(p[2]);
            if (p[1].equals("surum")) v = "001e# service\n" + commit(p[2]) + " refs/heads/main\n" + (liste ? "0067" + LISTE + " refs/kidef/liste/" + commit(p[2]) + "\n" : "");
            else if (p[1].equals("agac") || p[1].equals("ham") && p[3].equals(LISTE)) {
                if (p[1].equals("agac")) inenAgac.incrementAndGet();
                JSONArray L = new JSONArray();
                for (Map.Entry<String, String> e : D.entrySet()) L.put(new JSONObject().put("type", "blob").put("path", e.getKey()).put("sha", ozet(e.getValue())).put("size", e.getValue().getBytes(StandardCharsets.UTF_8).length));
                v = new JSONObject().put("commit", listeEski ? "eski" : commit(p[2])).put("tree", L).toString();
            } else if (p[1].equals("ham")) { v = D.get(p[4]); inenDosya.incrementAndGet(); if (p[4].equals(bozuk)) v = "yarım"; if (p[4].endsWith("s1.webp") && yogun.getAndDecrement() > 0) { c.write("HTTP/1.1 429 Yogun\r\nContent-Length: 0\r\nConnection: close\r\n\r\n".getBytes(StandardCharsets.UTF_8)); return; } }
            byte[] b = v == null ? new byte[0] : v.getBytes(StandardCharsets.UTF_8);
            c.write(("HTTP/1.1 " + (v == null ? "404 Yok" : "200 OK") + "\r\nContent-Length: " + b.length + "\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            c.write(b);
        } catch (IOException | org.json.JSONException e) { throw new IllegalStateException(e); }
    }
    private Depo yeni() {
        Depo y = new Depo(new File(klasor.getRoot(), "depo"));
        String a = "http://127.0.0.1:" + s.getLocalPort();
        y.surumAdresi = a + "/surum/%s"; y.agacAdresi = a + "/agac/%s/%s"; y.dosyaAdresleri = new String[] { a + "/ham/%s/%s/%s" }; y.bekle = 1;
        return y;
    }
    @After public void kapat() throws IOException { s.close(); }
    private String oku(String yol) throws IOException { File f = d.bul(yol, true); return f == null ? null : new String(Depo.oku(f), StandardCharsets.UTF_8); }

    @Test public void siteVeKitapAyriIner() throws IOException {
        assertEquals(Collections.singletonList("site"), d.esitle(Collections.singleton("site"), SESSIZ));
        assertEquals("ana", oku("/"));
        assertEquals("", oku("/sistem/bos.js"));
        assertEquals("ş", oku("/hesap/ş arka.js"));
        assertEquals("kapak", oku("/kitap/kapaklar/5.webp"));
        assertNull(oku("/firestore.rules"));
        assertNull(oku("/uygulama-android/x.html"));
        assertNull(oku("/kitap/5-sinif-2026-2027/index.html"));
        d.esitle(Collections.singleton("k5"), SESSIZ);
        assertEquals("kitap5", oku("/kitap/5-sinif-2026-2027/"));
        assertEquals("etkinlik5", oku("/kitapetkinlikleri/5/e1/index.html"));
        assertEquals("sayfa1", oku("/kidefarapca-materyal-8/5-sinif-2026-2027/s1.webp"));
        assertNull(oku("/kidefarapca-materyal-8/8-sinif-2026-2027/s1.webp"));
        assertNull(oku("/kitap/6-sinif-2026-2027/index.html"));
    }
    @Test public void yalnizDegisenIner() throws IOException {
        d.esitle(Arrays.asList("site", "k5"), SESSIZ);
        inenDosya.set(0);
        assertTrue(d.esitle(Arrays.asList("site", "k5"), SESSIZ).isEmpty());
        assertEquals(0, inenDosya.get());
        koy("kidefarapca.com", "kitap/5-sinif-2026-2027/index.html", "kitap5 yeni");
        assertEquals(Collections.singletonList("k5"), d.esitle(Arrays.asList("site", "k5"), SESSIZ));
        assertEquals(1, inenDosya.get());
        assertEquals("kitap5 yeni", oku("/kitap/5-sinif-2026-2027/index.html"));
        d = yeni();                                                  // uygulama kapanıp açıldı
        d.temizle();
        assertEquals("kitap5 yeni", oku("/kitap/5-sinif-2026-2027/index.html"));
        assertTrue(d.esitle(Arrays.asList("site", "k5"), SESSIZ).isEmpty());
    }
    @Test public void hazirListeVarsaApiyeSorulmaz() throws IOException {
        liste = true;
        d.esitle(Arrays.asList("site", "k5"), SESSIZ);
        koy("kidefarapca.com", "index.html", "ana yeni");
        assertEquals(Collections.singletonList("site"), d.esitle(Arrays.asList("site", "k5"), SESSIZ));
        assertEquals("ana yeni", oku("/"));
        assertEquals(0, inenAgac.get());
        listeEski = true;                                            // başka sürümün listesi kullanılmaz, API'ye dönülür
        koy("kidefarapca.com", "index.html", "ana son");
        d.esitle(Collections.singleton("site"), SESSIZ);
        assertEquals("ana son", oku("/"));
        assertEquals(1, inenAgac.get());
    }
    @Test public void yarimInenAcikKitabiBozmaz() throws IOException {
        d.esitle(Collections.singleton("k5"), SESSIZ);
        koy("kidefarapca.com", "kitap/5-sinif-2026-2027/index.html", "kitap5 yeni");
        koy("kidefarapca.com", "kitapetkinlikleri/5/e1/index.html", "etkinlik5 yeni");
        bozuk = "kitapetkinlikleri/5/e1/index.html";
        try { d.esitle(Collections.singleton("k5"), SESSIZ); fail(); } catch (IOException e) { assertTrue(e.getMessage().contains("bozuk")); }
        assertEquals("kitap5", oku("/kitap/5-sinif-2026-2027/index.html"));
        assertEquals("etkinlik5", oku("/kitapetkinlikleri/5/e1/index.html"));
        bozuk = "";
        d.esitle(Collections.singleton("k5"), SESSIZ);
        assertEquals("etkinlik5 yeni", oku("/kitapetkinlikleri/5/e1/index.html"));
    }
    @Test public void iptalVeSilme() throws IOException {
        try { d.esitle(Collections.singleton("k5"), new Depo.Izle() { @Override public void ilerledi(long i, long t) { } @Override public boolean iptalMi() { return true; } }); fail(); } catch (Depo.Iptal e) { /* beklenen */ }
        assertNull(d.liste("k5"));
        d.esitle(Arrays.asList("site", "k5"), SESSIZ);
        d.sil("k5"); d.temizle();
        assertNull(oku("/kitap/5-sinif-2026-2027/index.html"));
        assertEquals("ana", oku("/index.html"));
        assertNull(yeni().liste("k5"));
    }
    @Test public void ilerlemeToplamaUlasir() throws IOException {
        long[] son = new long[2];
        d.esitle(Collections.singleton("k5"), new Depo.Izle() { @Override public synchronized void ilerledi(long i, long t) { son[0] = Math.max(son[0], i); son[1] = t; } @Override public boolean iptalMi() { return false; } });
        assertEquals(son[1], son[0]);
        assertEquals(d.liste("k5").boyut, son[1]);
        koy("kidefarapca-materyal-8", "5-sinif-2026-2027/s1 kopya.webp", "sayfa1");
        d.esitle(Collections.singleton("k5"), SESSIZ);
        assertEquals("aynı içerik bir kez sayılır", son[1], d.liste("k5").boyut);
    }
    @Test public void silinenBolumArkadakiGuncellemeyleGeriGelmez() throws IOException {
        d.esitle(Arrays.asList("site", "k5"), SESSIZ);
        koy("kidefarapca-materyal-8", "5-sinif-2026-2027/s1.webp", "sayfa1 yeni");
        d.esitle(d.hazirlar(), true, SESSIZ);
        assertEquals(Collections.singleton("k5"), d.bekleyenler());
        d.esitle(d.bekleyenler(), new Depo.Izle() { @Override public void ilerledi(long i, long t) { d.sil("k5"); } @Override public boolean iptalMi() { return false; } });
        assertNull(d.liste("k5"));
        assertNull(yeni().liste("k5"));
    }
    @Test public void yogunSunucudaBeklenirIndirmeDusmez() throws IOException {
        yogun.set(5);
        d.esitle(Collections.singleton("k5"), SESSIZ);
        assertEquals("sayfa1", oku("/kidefarapca-materyal-8/5-sinif-2026-2027/s1.webp"));
    }
    @Test public void araliklar() {
        assertArrayEquals(new long[] { 10, 99 }, Aralik.coz("bytes=10-", 100));
        assertArrayEquals(new long[] { 90, 99 }, Aralik.coz("bytes=-10", 100));
        assertArrayEquals(new long[] { 0, 99 }, Aralik.coz("bytes=0-500", 100));
        for (String x : new String[] { null, "", "bytes=-", "bytes=100-", "bytes=1-2,5-6" }) assertNull(x, Aralik.coz(x, 100));
    }
    @Test public void aylikGirisVeHak() {
        long g = 1_000_000_000_000L, gun = 864L * 100_000;
        assertFalse(Hak.sureDoldu(g, g + 29 * gun, 0));
        assertTrue(Hak.sureDoldu(g, g + 30 * gun, 0));
        assertTrue("saat geri alınsa da", Hak.sureDoldu(g, g, g + 30 * gun));
        assertFalse("giriş yok", Hak.sureDoldu(0, g, 0));
        assertEquals(1, Hak.kalanGun(g, g + 29 * gun, 0));
        assertTrue(Hak.indirebilir("admin", 0, g));
        assertTrue("destek veren", Hak.indirebilir("teacher", g + gun, g));
        assertFalse("destek yok", Hak.indirebilir("teacher", 0, g));
        assertFalse("destek bitti", Hak.indirebilir("teacher", g, g + gun));
        assertFalse(Hak.indirebilir("student", g + gun, g));
        assertFalse(Hak.indirebilir("", g + gun, g));
        assertEquals(1_800_000_000_000L, Hak.an("2027-01-15T08:00:00.250Z"));
        assertEquals(1_800_000_000_000L, Hak.an("2027-01-15T08:00:00Z"));
        assertEquals(0, Hak.an(""));
    }
    @Test public void hakYoksaYalnizSiteAcilir() throws IOException {
        d.esitle(Arrays.asList("site", "k5"), SESSIZ);
        assertNull(d.bul("/kitap/5-sinif-2026-2027/index.html", false));
        assertNotNull(d.bul("/index.html", false));
        assertNotNull(d.bul("/kitap/5-sinif-2026-2027/index.html", true));
    }
    @Test public void herDosyaTekBolumde() {
        String S = Paketler.SITE, M8 = "kidefarapca-materyal-8", K = "kidefarapca-materyal-kidef";
        String[][] L = {
            { S, "index.html", "site" }, { S, "kitap/izle.html", "site" }, { S, "kitap/kapaklar/5.webp", "site" }, { S, "uygulama/src/ana.js", null }, { S, "indir/android/x.apk", null }, { S, "README.md", null },
            { S, "kitap/8-sinif-2026-2027/veri.js", "k8" }, { S, "kitapetkinlikleri/8/karekod/a.mp4", "m8" }, { S, "kitapetkinlikleri/8/belgeler/a.pdf", "b8" }, { S, "kitapetkinlikleri/7/e1/a.html", "e7" },
            { S, "kitapetkinlikleri/5/karekod/a.html", "k5" }, { S, "kitapetkinlikleri/8/e1/a.html", "k8" }, { S, "alfabe/a.mp4", "site" }, { S, "sunum/a.pptx", "dosya" }, { S, "dosyalar/a.pdf", "dosya" }, { S, "kitap/metinlerle-arapca/index.html", "metin" },
            { M8, "5-sinif-2026-2027/s1.webp", "k5" }, { M8, "8-sinif-2026-2027/video/a.mp4", "m8" }, { M8, "README.md", null }, { K, "sunu/a.webp", "sunum" }, { K, "kidef-arapca-2-baski/a.webp", "kidef" } };
        for (String[] x : L) assertEquals(x[1], x[2], Paketler.paketi(x[0], x[1]));
        for (Paketler.Paket p : Paketler.HEPSI.values()) assertTrue(p.id, p.mb > 0);
    }
    @Test public void eskiSurumunKitabiBolunur() throws Exception {
        d.esitle(Arrays.asList("site", "k5"), SESSIZ);
        File L = new File(klasor.getRoot(), "depo/liste");
        assertTrue(new File(L, "k5.json").renameTo(new File(L, "5.json")));      // 0.1.0'ın tek paketi
        d = yeni(); d.temizle();
        assertFalse(new File(L, "5.json").exists());
        assertEquals("kitap5", oku("/kitap/5-sinif-2026-2027/index.html"));
        inenDosya.set(0);
        d.esitle(d.hazirlar(), SESSIZ);
        assertEquals("yalnız eksikler iner", 0, inenDosya.get());
        assertEquals("sayfa1", oku("/kidefarapca-materyal-8/5-sinif-2026-2027/s1.webp"));
    }
    @Test public void kendiligindenYalnizArayuzYenilenir() throws IOException {
        d.esitle(Arrays.asList("site", "k5"), SESSIZ);
        koy("kidefarapca.com", "index.html", "ana 2");
        koy("kidefarapca.com", "kitap/5-sinif-2026-2027/index.html", "kitap5 yeni");
        koy("kidefarapca-materyal-8", "5-sinif-2026-2027/s1.webp", "sayfa1 yeni");
        koy("kidefarapca-materyal-8", "5-sinif-2026-2027/s2.webp", "sayfa2");
        d.esitle(d.hazirlar(), true, SESSIZ);
        assertEquals("ana 2", oku("/index.html"));
        assertEquals("kitap5 yeni", oku("/kitap/5-sinif-2026-2027/index.html"));
        assertEquals("sayfa1", oku("/kidefarapca-materyal-8/5-sinif-2026-2027/s1.webp"));
        assertNull(oku("/kidefarapca-materyal-8/5-sinif-2026-2027/s2.webp"));
        assertEquals("sayfa1 yenisayfa2".length(), d.liste("k5").bekleyen);
        d = yeni();
        assertEquals("sayfa1 yenisayfa2".length(), d.liste("k5").bekleyen);
        assertTrue(d.esitle(d.hazirlar(), true, SESSIZ).isEmpty());
        d.esitle(Collections.singleton("k5"), SESSIZ);                 // düğmeye basıldı
        assertEquals("sayfa1 yeni", oku("/kidefarapca-materyal-8/5-sinif-2026-2027/s1.webp"));
        assertEquals("sayfa2", oku("/kidefarapca-materyal-8/5-sinif-2026-2027/s2.webp"));
        assertEquals(0, d.liste("k5").bekleyen);
    }
    @Test public void dosyaListesiBirKezIstenir() throws IOException {
        for (String id : new String[] { "site", "k5", "k6" }) d.esitle(Collections.singleton(id), SESSIZ);
        assertEquals("site, materyal-8, materyal-7", 3, inenAgac.get());
        koy("kidefarapca.com", "index.html", "ana 2");
        d.esitle(Collections.singleton("site"), SESSIZ);
        assertEquals(4, inenAgac.get());
        assertEquals("ana 2", oku("/index.html"));
    }
    @Test public void ogrencininKitabi() throws IOException {
        String A5 = "5-sinif-2026-2027", B5 = "5-sinif-2024-2025", C5 = "5-sinif-2025-2026";
        koy("kidefarapca.com", "kitap/" + B5 + "/index.html", "eski5");
        koy("kidefarapca-materyal-8", B5 + "/s1.webp", "eski sayfa");
        koy("kidefarapca.com", "kitap/" + C5 + "/index.html", "orta5");
        assertEquals(C5 + "," + B5, Paketler.haric(5, Collections.singletonList(A5)));
        assertEquals("bu baskı 2026-2027'nin seslerini kullanır", B5, Paketler.haric(5, Collections.singletonList(C5)));
        assertEquals("kardeşlerin kitapları birlikte", C5, Paketler.haric(5, Arrays.asList(A5, B5, "7-sinif-2026-2027")));
        assertEquals("", Paketler.haric(6, Collections.singletonList(A5)));
        assertTrue(Paketler.haric(7, Collections.singletonList("7-sinif-2026-2027")).contains("7-sinif-2027-2028"));
        for (String k : Paketler.KITAP.keySet()) { assertTrue(k, Paketler.KITAP_BOYUT.get(k) > 0); assertTrue(k, Paketler.sinifinki(Paketler.kitapNo(k)).size() > 1); }

        d.esitle(Collections.singleton("k5"), false, Paketler.haric(5, Collections.singletonList(A5)), SESSIZ);
        assertEquals("kitap5", oku("/kitap/" + A5 + "/")); assertEquals("etkinlik5", oku("/kitapetkinlikleri/5/e1/index.html"));
        assertNull(oku("/kitap/" + B5 + "/")); assertNull(oku("/kidefarapca-materyal-8/" + B5 + "/s1.webp"));
        d = yeni();
        koy("kidefarapca.com", "kitap/" + A5 + "/index.html", "kitap5 yeni");
        d.esitle(d.hazirlar(), true, SESSIZ);                          // kendiliğinden güncelleme seçimi bozmaz
        assertEquals("kitap5 yeni", oku("/kitap/" + A5 + "/")); assertNull(oku("/kitap/" + B5 + "/"));
        /* değiştirme: yenisi inene kadar eskisi durur */
        bozuk = "kitap/" + B5 + "/index.html";
        try { d.esitle(Collections.singleton("k5"), false, Paketler.haric(5, Collections.singletonList(B5)), SESSIZ); fail(); } catch (IOException e) { assertEquals("kitap5 yeni", oku("/kitap/" + A5 + "/")); }
        bozuk = "";
        d.esitle(Collections.singleton("k5"), false, Paketler.haric(5, Collections.singletonList(B5)), SESSIZ);
        assertEquals("eski5", oku("/kitap/" + B5 + "/")); assertNull(oku("/kitap/" + A5 + "/")); assertEquals("etkinlik5", oku("/kitapetkinlikleri/5/e1/index.html"));
        d.esitle(Collections.singleton("k5"), false, "", SESSIZ);      // öğretmen indirirse hepsi gelir
        assertEquals("kitap5 yeni", oku("/kitap/" + A5 + "/")); assertEquals("orta5", oku("/kitap/" + C5 + "/"));
    }
    @Test public void ogrencininHakki() throws Exception {
        String b = "{\"document\":{\"fields\":{\"durum\":{\"stringValue\":\"%s\"},\"seviyeAd\":{\"stringValue\":\"%s\"},\"sinifAd\":{\"stringValue\":\"%s\"}%s}}}";
        assertNull(Hak.siniflar(new JSONArray("[{\"readTime\":\"x\"}]")));
        assertNull("bekleyen istek", Hak.siniflar(new JSONArray("[" + String.format(b, "bekliyor", "7", "", "") + "]")));
        assertNull("kendi kendine onay", Hak.siniflar(new JSONArray("[" + String.format(b, "onayli", "7", "", ",\"ky\":{\"integerValue\":\"1\"}") + "]")));
        assertEquals("5,7", Hak.siniflar(new JSONArray("[" + String.format(b, "onayli", "7. Sınıflar", "7-A", "") + "," + String.format(b, "onayli", "Ortaokul", "5-B", ",\"ky\":{\"nullValue\":null}") + "]")));
        assertEquals("5–10 dışı", "", Hak.siniflar(new JSONArray("[" + String.format(b, "onayli", "12. Sınıf", "12-A", "") + "]")));
        Object[][] L = { { "5. Sınıflar", 5 }, { "5-A", 5 }, { "Yedinci sınıflar", 7 }, { "VII. Sınıf", 7 }, { "2026-2027 6. sınıf", 6 }, { "On birinci", 11 }, { "Hazırlık", 0 }, { "", 0 } };
        for (Object[] x : L) assertEquals(x[0].toString(), x[1], Hak.duzey((String) x[0]));
        assertTrue(Hak.ogrenciMi("student")); for (String x : new String[] { "", "admin", "teacher" }) assertFalse(x, Hak.ogrenciMi(x));
    }
    @Test public void adresKodlama() { assertEquals("a%20b/%C5%9F.js", Depo.kodla("a b/ş.js")); assertEquals("a+b ş", Depo.yolCoz("a+b%20%C5%9F")); }
}
