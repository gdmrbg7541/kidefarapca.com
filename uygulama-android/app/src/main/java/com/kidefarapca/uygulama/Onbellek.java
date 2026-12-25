package com.kidefarapca.uygulama;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Sitenin dışarıdan aldığı yazı tipi ve kitaplıklar: ilk kullanımda bir kopyası saklanır, sonra hep buradan verilir. */
final class Onbellek {
    private static final Set<String> ALANLAR = new HashSet<>(Arrays.asList("www.gstatic.com", "fonts.googleapis.com", "fonts.gstatic.com",
        "cdn.jsdelivr.net", "cdnjs.cloudflare.com", "cdn.tailwindcss.com"));
    static final class Kopya {
        final String tur; final InputStream govde;
        Kopya(String tur, InputStream govde) { this.tur = tur; this.govde = govde; }
    }
    private final File kok;
    private final Set<String> suren = new HashSet<>();
    Onbellek(File kok) { this.kok = kok; kok.mkdirs(); }

    static boolean uygun(String alan) { return ALANLAR.contains(alan); }
    private File yer(String adres) { return new File(kok, Depo.onalti(Depo.sha1().digest(adres.getBytes(StandardCharsets.UTF_8)))); }

    /** İlk satır tür, gerisi içerik. */
    Kopya oku(String adres) {
        try {
            byte[] v = Depo.oku(yer(adres));
            int i = 0; while (v[i] != '\n') i++;
            return new Kopya(new String(v, 0, i, StandardCharsets.UTF_8), new ByteArrayInputStream(v, i + 1, v.length - i - 1));
        } catch (IOException | IndexOutOfBoundsException e) { return null; }
    }
    /** Kopyasını indirir (sayfa kendi isteğini beklemeden sürdürür). */
    void sakla(String adres, String tarayici) {
        synchronized (suren) { if (!suren.add(adres)) return; }
        try {
            HttpURLConnection c = Depo.ac(adres);
            c.setRequestProperty("User-Agent", tarayici);            // yazı tipi biçimi tarayıcıya göre gelir
            if (c.getResponseCode() != 200) { Depo.bosalt(c); return; }
            byte[] g; try (InputStream i = c.getInputStream()) { g = Depo.hepsi(i); }
            String tur = c.getContentType() == null ? "application/octet-stream" : c.getContentType().replace("\n", "");
            byte[] b = (tur + "\n").getBytes(StandardCharsets.UTF_8), v = Arrays.copyOf(b, b.length + g.length);
            System.arraycopy(g, 0, v, b.length, g.length);
            Depo.yaz(yer(adres), v);
        } catch (IOException e) { /* internet yok: sonraki açılışta yeniden denenir */ }
        finally { synchronized (suren) { suren.remove(adres); } }
    }

    private static final Pattern ADRES = Pattern.compile("https://(?:www\\.gstatic\\.com|fonts\\.googleapis\\.com|fonts\\.gstatic\\.com|cdn\\.jsdelivr\\.net|cdnjs\\.cloudflare\\.com|cdn\\.tailwindcss\\.com)/[^\"'`)\\s<>\\\\${}]+(?=[\"'`)\\s])");
    private static final Pattern GORELI = Pattern.compile("url\\([\"']?((?!data:|https?:)[^\"')]+)");

    /** Paketteki sayfaların dış kaynaklarını önceden saklar: kitap hiç açılmadan internet kesilse de yazı tipleri yerinde olur. */
    void onHazirla(Depo depo, Depo.Liste l, String tarayici) {
        Set<String> sira = new HashSet<>(), bakilan = new HashSet<>();
        for (java.util.Map.Entry<String, Depo.Dosya> d : l.dosyalar.entrySet()) {
            if (d.getValue().boyut > 3_000_000 || !d.getKey().matches(".*\\.(html|css|js)")) continue;
            File f = depo.bul(d.getKey(), true);
            if (f != null) try { bul(ADRES, new String(Depo.oku(f), StandardCharsets.ISO_8859_1), null, sira); } catch (IOException e) { /* bu dosya atlanır */ }
        }
        for (int kat = 0; kat < 3 && !sira.isEmpty(); kat++) {               // yazı tipi listesi (css) → yazı tipi dosyaları
            Set<String> alt = new HashSet<>();
            for (String a : sira) {
                if (!bakilan.add(a)) continue;
                if (!yer(a).exists()) sakla(a, tarayici);
                Kopya k = oku(a);
                if (k == null || !k.tur.contains("css")) continue;
                try {
                    String s = new String(Depo.hepsi(k.govde), StandardCharsets.UTF_8);
                    bul(ADRES, s, null, alt); bul(GORELI, s, a, alt);
                } catch (IOException e) { /* bellekten okunur */ }
            }
            sira = alt;
        }
    }
    private static void bul(Pattern p, String s, String taban, Set<String> L) {
        for (Matcher m = p.matcher(s); m.find(); ) {
            try {
                String a = taban == null ? m.group().replace("&amp;", "&") : new java.net.URL(new java.net.URL(taban), m.group(1)).toString();
                if (new java.net.URL(a).getPath().length() > 1) L.add(a);
            } catch (java.net.MalformedURLException e) { /* adres değil */ }
        }
    }
}
