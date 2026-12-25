package com.kidefarapca.uygulama;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** Uygulama kapalıyken günde birkaç kez, yalnız sınırsız ağda (kablosuz) indirilmişleri günceller. */
public class GuncellemeIsi extends JobService {
    @Override public boolean onStartJob(JobParameters p) {
        Kidef u = Kidef.al(this);
        u.ag.execute(() -> { u.saatIsle(); u.esitle(); Surum.denetle(u); jobFinished(p, false); });
        return true;
    }
    @Override public boolean onStopJob(JobParameters p) { Kidef.al(this).iptal = true; return true; }
}
