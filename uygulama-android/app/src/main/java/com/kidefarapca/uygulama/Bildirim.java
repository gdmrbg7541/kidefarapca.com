package com.kidefarapca.uygulama;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import android.util.Log;

import com.google.firebase.messaging.FirebaseMessaging;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.Map;
import java.util.UUID;

/** Ekran kapalıyken de sesli gelen bildirimler (Geylani, 26.12.2026). Kime, ne zaman gideceğine sunucu karar verir (functions/bildirim.js);
    telefonun adresini kişinin kaydına site yazar (sistem/bildirim.js). Akıllı tahtaya hiç gelmez: öğretmenin iletisi sınıfta görünmesin. */
final class Bildirim {
    private static final String HABER = "haber", CANLI = "canli";
    static volatile String jeton = "", acilacak = "", acilacakEtiket = "";      // etiket «tür:kimlik»: site bildirimin kendi kaydını açar

    /** Adres Google Play Hizmetleri'nden istenir; bulunmayan cihazda bildirim olmaz, uygulama çalışmayı sürdürür. */
    static void hazirla(Kidef u) {
        if (!u.kisiselCihaz() || !jeton.isEmpty()) return;
        try {
            FirebaseMessaging.getInstance().getToken().addOnCompleteListener(is -> {
                if (is.isSuccessful() && is.getResult() != null) jetonGeldi(u, is.getResult());
                else Log.w(Kidef.TAG, "Bildirim adresi alınamadı", is.getException());
            });
        } catch (IllegalStateException e) { Log.w(Kidef.TAG, "Bildirim kurulu değil: " + e.getMessage()); }
    }
    static void jetonGeldi(Kidef u, String j) {
        jeton = j;
        u.ana.post(() -> { for (Kidef.Dinleyici d : u.dinleyiciler) d.bildirimDegisti(); });
    }
    static boolean izinVar(Context c) { return c.getSystemService(NotificationManager.class).areNotificationsEnabled(); }

    /** Sayfaya giden özet: adres, cihazın adı ve kalıcı numarası, izin, dokunulan bildirim. */
    static JSONObject durum(Kidef u) throws JSONException {
        String no = u.kayit.getString("cihazNo", "");
        if (no.isEmpty()) u.kayit.edit().putString("cihazNo", no = "a" + UUID.randomUUID().toString().replace("-", "").substring(0, 15)).apply();
        String marka = Build.MANUFACTURER, model = Build.MODEL;
        return new JSONObject().put("t", "bildirim").put("jeton", jeton).put("no", no).put("izin", izinVar(u)).put("ac", acilacak).put("etiket", acilacakEtiket)
            .put("ad", model.toLowerCase().startsWith(marka.toLowerCase()) ? model : marka + " " + model);
    }

    /** İleti yalnız gönderildiği kişi bu telefonda girişliyse gösterilir. */
    static void goster(Kidef u, Map<String, String> v) {
        String uid = v.get("uid"), tur = v.getOrDefault("tur", ""), baslik = v.get("baslik"), metin = v.getOrDefault("metin", ""), etiket = v.getOrDefault("etiket", tur);
        if (uid == null || baslik == null || !uid.equals(u.kayit.getString("uid", "")) || !u.kisiselCihaz()) return;
        NotificationManager y = u.getSystemService(NotificationManager.class);
        boolean canli = CANLI.equals(tur);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel k = new NotificationChannel(HABER, "Bildirimler", NotificationManager.IMPORTANCE_HIGH);
            k.enableVibration(true);
            y.createNotificationChannel(k);
            k = new NotificationChannel(CANLI, "Canlı ders çağrısı", NotificationManager.IMPORTANCE_HIGH);
            k.enableVibration(true);
            k.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            y.createNotificationChannel(k);
            b = new Notification.Builder(u, canli ? CANLI : HABER);
        } else b = eski(u);
        Intent i = new Intent(u, AnaEkran.class).putExtra("bildirim", tur).putExtra("etiket", etiket).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        y.notify(etiket, 2, b.setSmallIcon(R.drawable.bildirim).setColor(0xFF16707A).setContentTitle(baslik).setContentText(metin)
            .setStyle(new Notification.BigTextStyle().bigText(metin)).setAutoCancel(true).setShowWhen(true)
            .setOnlyAlertOnce("sonuc".equals(tur))                        // aynı ödevin sonuçları tek bildirimde birikir, her öğrencide ses çıkmaz
            .setCategory(canli ? Notification.CATEGORY_CALL : Notification.CATEGORY_MESSAGE)
            .setContentIntent(PendingIntent.getActivity(u, etiket.hashCode(), i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT))
            .build());
    }
    /** Android 7: kanal yok, ses ve öncelik bildirimin üstündedir. */
    @SuppressWarnings("deprecation")
    private static Notification.Builder eski(Context c) { return new Notification.Builder(c).setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL); }

    static void acildi() { acilacak = ""; acilacakEtiket = ""; }
    /** Çıkış yapılınca önceki kişinin bildirimleri ekranda kalmaz. */
    static void topla(Kidef u) { acildi(); u.getSystemService(NotificationManager.class).cancelAll(); }
    private Bildirim() { }
}
