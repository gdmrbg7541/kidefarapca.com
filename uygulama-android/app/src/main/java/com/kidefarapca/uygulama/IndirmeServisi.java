package com.kidefarapca.uygulama;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

/** Uygulama arka plana geçse de süren indirme; bildirimde yüzdesi görünür, oradan da durdurulur. */
public class IndirmeServisi extends Service implements Kidef.Dinleyici {
    private static final String KANAL = "indirme", IPTAL = "iptal";
    private Kidef u;
    private boolean basladi;

    @Override public void onCreate() {
        u = Kidef.al(this);
        if (Build.VERSION.SDK_INT >= 26) {
            getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(KANAL, "İndirme", NotificationManager.IMPORTANCE_LOW));
        }
        u.dinleyiciler.add(this);
    }
    @Override public int onStartCommand(Intent i, int bayrak, int no) {
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, bildirim(), ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC); else startForeground(1, bildirim());
        if (i != null && IPTAL.equals(i.getAction())) { u.iptalEt(); if (!basladi) stopSelf(); return START_NOT_STICKY; }
        if (basladi) return START_NOT_STICKY;
        basladi = true;
        u.ag.execute(() -> {
            /* açılıştaki güncelleme sürüyorsa bitmesini bekle, sonra istenenleri indir */
            while (u.calisiyorMu()) try { Thread.sleep(300); } catch (InterruptedException e) { break; }
            u.esitle();
            u.ana.post(() -> {
                basladi = false;
                if (!u.iptal && u.hata.isEmpty() && !u.istenen().isEmpty()) onStartCommand(null, 0, 0);       // sürerken yeni istek geldi
                else stopSelf();
            });
        });
        return START_NOT_STICKY;
    }
    /** Android 15 ve sonrası: sistem süreyi doldurursa durur, uygulama açılınca kaldığı yerden sürer. */
    @Override public void onTimeout(int no, int tur) { u.iptal = true; stopSelf(); }
    @Override public void onDestroy() { u.dinleyiciler.remove(this); }
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public void siteYenilendi() { }
    @Override public void durumDegisti() { if (basladi) getSystemService(NotificationManager.class).notify(1, bildirim()); }

    private Notification bildirim() {
        Paketler.Paket p = Paketler.HEPSI.get(u.suren);
        int yuzde = u.toplam > 0 ? (int) (100 * u.inen / u.toplam) : 0;
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, KANAL) : new Notification.Builder(this);
        if (p != null && !p.id.equals(Paketler.CEKIRDEK)) b.addAction(new Notification.Action.Builder(null, "Durdur", PendingIntent.getService(this, 1, new Intent(this, IndirmeServisi.class).setAction(IPTAL), PendingIntent.FLAG_IMMUTABLE)).build());
        return b.setSmallIcon(R.drawable.bildirim).setColor(0xFF16707A).setOngoing(true).setOnlyAlertOnce(true)
            .setContentTitle(p == null ? "Güncelleniyor" : p.tamAd() + " indiriliyor").setContentText(u.toplam > 0 ? "%" + yuzde : "Hazırlanıyor")
            .setProgress(100, yuzde, u.toplam == 0)
            .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, AnaEkran.class).putExtra("bildirim", "indirme"), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT))
            .build();
    }
}
