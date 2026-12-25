package com.kidefarapca.uygulama;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** «Range: bytes=…» başlığı → { ilk, son }; başlık yoksa ya da geçersizse null (dosyanın tamamı verilir). */
final class Aralik {
    private static final Pattern P = Pattern.compile("^bytes=(\\d{0,18})-(\\d{0,18})$");
    static long[] coz(String s, long boyut) {
        Matcher m = s == null ? null : P.matcher(s.trim());
        if (m == null || !m.matches() || boyut == 0 || (m.group(1).isEmpty() && m.group(2).isEmpty())) return null;
        long ilk, son = boyut - 1;
        if (m.group(1).isEmpty()) ilk = Math.max(0, boyut - Long.parseLong(m.group(2)));
        else { ilk = Long.parseLong(m.group(1)); if (!m.group(2).isEmpty()) son = Math.min(son, Long.parseLong(m.group(2))); }
        return ilk > son ? null : new long[] { ilk, son };
    }
    private Aralik() { }
}
