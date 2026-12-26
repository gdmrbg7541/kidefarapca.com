package com.kidefarapca.uygulama;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

/** Sunucudan gelen ileti: ekran ve uygulama kapalıyken de Android bu servisi uyandırır. */
public class BildirimServisi extends FirebaseMessagingService {
    @Override public void onMessageReceived(RemoteMessage m) { Bildirim.goster(Kidef.al(this), m.getData()); }
    @Override public void onNewToken(String jeton) { Bildirim.jetonGeldi(Kidef.al(this), jeton); }
}
