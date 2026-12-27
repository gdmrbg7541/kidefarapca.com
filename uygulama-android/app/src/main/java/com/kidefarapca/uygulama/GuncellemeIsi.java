package com.kidefarapca.uygulama;

import android.app.job.JobParameters;
import android.app.job.JobService;

/** 1: uygulama kapalıyken günde birkaç kez, yalnız sınırsız ağda (kablosuz) indirilmişleri günceller. 2: inmiş yeni sürümü, uygulama ekranda değilken kurar. */
public class GuncellemeIsi extends JobService {
    @Override public boolean onStartJob(JobParameters p) {
        Kidef u = Kidef.al(this);
        if (p.getJobId() == 2) { u.ag.execute(() -> { Surum.sessizKur(u); jobFinished(p, false); }); return true; }
        u.ag.execute(() -> { u.saatIsle(); u.esitle(); Surum.denetle(u); jobFinished(p, false); });
        return true;
    }
    @Override public boolean onStopJob(JobParameters p) { if (p.getJobId() == 1) Kidef.al(this).iptal = true; return true; }
}
