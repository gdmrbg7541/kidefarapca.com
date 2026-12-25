package com.kidefarapca.uygulama;

import android.content.Context;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import androidx.webkit.JavaScriptReplyProxy;

import org.json.JSONObject;

import java.util.Locale;

/** Uygulama içi tarayıcıda sesli okuma (speechSynthesis) yoktur; telefonun kendi okuma motoru kullanılır. */
final class Okuyucu {
    private final Context c;
    private TextToSpeech m;
    private Runnable bekleyen;
    private boolean hazir;
    private JavaScriptReplyProxy sayfa;
    Okuyucu(Context c) { this.c = c; }

    void oku(JSONObject o, JavaScriptReplyProxy sayfa) {
        this.sayfa = sayfa;
        Runnable is = () -> {
            m.setLanguage(Locale.forLanguageTag(o.optString("dil", "tr-TR")));
            m.setSpeechRate((float) o.optDouble("hiz", 1));
            m.setPitch((float) o.optDouble("ton", 1));
            if (m.speak(o.optString("metin"), TextToSpeech.QUEUE_ADD, new Bundle(), o.optString("no")) != TextToSpeech.SUCCESS) bildir("hata", o.optString("no"));
        };
        if (hazir) { is.run(); return; }
        bekleyen = is;
        if (m != null) return;
        m = new TextToSpeech(c, d -> {
            hazir = d == TextToSpeech.SUCCESS;
            if (!hazir) { bildir("hata", o.optString("no")); m = null; return; }
            m.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String n) { bildir("basladi", n); }
                @Override public void onDone(String n) { bildir("bitti", n); }
                @Override public void onError(String n) { bildir("hata", n); }
            });
            if (bekleyen != null) bekleyen.run();
            bekleyen = null;
        });
    }
    private void bildir(String ne, String no) {
        JavaScriptReplyProxy s = sayfa;
        if (s != null) Kidef.uyg.ana.post(() -> s.postMessage("{\"t\":\"okuma\",\"ne\":\"" + ne + "\",\"no\":" + JSONObject.quote(no) + "}"));
    }
    void sus() { bekleyen = null; if (m != null && hazir) m.stop(); }
    void kapat() { if (m != null) m.shutdown(); m = null; hazir = false; }
}
