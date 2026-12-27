package com.kidefarapca.uygulama;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Sayfaların istediği dosyayı bu cihazdaki kopyadan verir; kopya yoksa null döner ve istek internete gider. */
final class Sunucu {
    static final String IC = "/__uygulama/";
    private static final Map<String, String> TUR = new HashMap<>();
    static {
        String[] t = { "html", "text/html", "htm", "text/html", "js", "text/javascript", "mjs", "text/javascript", "css", "text/css", "json", "application/json", "svg", "image/svg+xml",
            "png", "image/png", "jpg", "image/jpeg", "jpeg", "image/jpeg", "webp", "image/webp", "gif", "image/gif", "ico", "image/x-icon", "mp3", "audio/mpeg", "m4a", "audio/mp4",
            "aac", "audio/aac", "ogg", "audio/ogg", "wav", "audio/wav", "mp4", "video/mp4", "webm", "video/webm", "pdf", "application/pdf", "woff", "font/woff", "woff2", "font/woff2",
            "ttf", "font/ttf", "otf", "font/otf", "xml", "application/xml", "txt", "text/plain", "wasm", "application/wasm", "vtt", "text/vtt" };
        for (int i = 0; i < t.length; i += 2) TUR.put(t[i], t[i + 1]);
    }
    private final Kidef u;
    private final AssetManager varliklar;
    private final String tarayici;
    Sunucu(Kidef u, String tarayici) { this.u = u; varliklar = u.getAssets(); this.tarayici = tarayici; }

    static String tur(String yol) {
        String t = TUR.get(yol.substring(yol.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT));
        return t == null ? "application/octet-stream" : t;
    }
    static boolean yaziMi(String tur) { return tur.startsWith("text/") || tur.equals("application/json") || tur.equals("image/svg+xml") || tur.equals("application/xml"); }

    WebResourceResponse ver(WebResourceRequest i) {
        Uri a = i.getUrl();
        String alan = a.getHost(), yol = a.getPath();
        /* Deneme derlemesi (GitHub'ın Amerika'daki sanal cihazları) Google Analytics'te ziyaretçi sayılmasın; yayındaki uygulamada bu satır çalışmaz. */
        if (BuildConfig.DEBUG && "www.googletagmanager.com".equals(alan)) return yanit("text/javascript", 200, "OK", basliklar(), new ByteArrayInputStream(new byte[0]));
        if (!"GET".equals(i.getMethod()) || alan == null || yol == null || !"https".equals(a.getScheme())) return null;
        if (Onbellek.uygun(alan)) {
            Onbellek.Kopya k = u.onbellek.oku(a.toString());
            if (k == null) { u.ag.execute(() -> u.onbellek.sakla(a.toString(), tarayici)); return null; }
            String[] p = k.tur.split(";");
            return yanit(p[0].trim(), 200, "OK", basliklar(), k.govde);
        }
        if (alan.equals("gdmrbg7541.github.io") ? !yol.startsWith("/kidefarapca-materyal-") : !alan.equals("kidefarapca.com")) return null;
        try {
            if (yol.startsWith(IC)) return yanit(tur(yol), 200, "OK", basliklar(), varliklar.open(yol.substring(IC.length())));
        } catch (IOException e) { return yanit("text/plain", 404, "Not Found", basliklar(), new ByteArrayInputStream(new byte[0])); }
        File f = dosya(yol);
        if (f == null) return null;
        try { return dosyaYaniti(f, yol.endsWith("/") ? "text/html" : tur(yol), aralik(i.getRequestHeaders())); } catch (IOException e) { return null; }
    }
    File dosya(String yol) { return u.depo.bul(yol, u.kitapAcik() || u.kitabim.acikMi()); }

    private static String aralik(Map<String, String> b) {
        for (Map.Entry<String, String> e : b.entrySet()) if (e.getKey().equalsIgnoreCase("range")) return e.getValue();
        return null;
    }
    /** Ses ve videoda ileri sarma: tarayıcı akışın başını istenen yere kadar kendi atlar; sonu burada kesilir. */
    private static WebResourceResponse dosyaYaniti(File f, String tur, String aralik) throws IOException {
        Map<String, String> b = basliklar();
        b.put("Accept-Ranges", "bytes");
        long[] r = Aralik.coz(aralik, f.length());
        InputStream g = new FileInputStream(f);
        if (r == null) return yanit(tur, 200, "OK", b, g);
        g = new Kirpik(g, r[1] + 1);
        b.put("Content-Range", "bytes " + r[0] + "-" + r[1] + "/" + f.length());
        return yanit(tur, 206, "Partial Content", b, g);
    }
    private static Map<String, String> basliklar() {
        Map<String, String> b = new HashMap<>();
        b.put("Access-Control-Allow-Origin", "*");
        b.put("Cache-Control", "no-cache");
        return b;
    }
    private static WebResourceResponse yanit(String tur, int kod, String ad, Map<String, String> b, InputStream g) {
        return new WebResourceResponse(tur, yaziMi(tur) ? "utf-8" : null, kod, ad, b, g);
    }

    /** Akışın ilk «son» baytı. */
    private static final class Kirpik extends java.io.FilterInputStream {
        private long kalan;
        Kirpik(InputStream g, long son) { super(g); kalan = son; }
        @Override public int read() throws IOException { if (kalan <= 0) return -1; int b = super.read(); if (b >= 0) kalan--; return b; }
        @Override public int read(byte[] t, int yer, int uzun) throws IOException {
            if (kalan <= 0) return -1;
            int n = super.read(t, yer, (int) Math.min(uzun, kalan)); if (n > 0) kalan -= n; return n;
        }
        @Override public long skip(long n) throws IOException { long a = super.skip(Math.min(n, kalan)); kalan -= a; return a; }
        @Override public int available() { return (int) Math.min(Integer.MAX_VALUE, kalan); }
        @Override public boolean markSupported() { return false; }
    }
}
