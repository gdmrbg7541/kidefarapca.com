/* SUNUMLAR TELEFONDA (31.12.2026)
   Sunumların sahnesi 1280x720; telefonda yazılar ve tuşlar 10 piksele iniyordu.
   Bu dosya yalnız telefonda çalışır, sunumun kendi olcekle() işlevinden SONRA
   sahneyi yeniden kurar: dik ekranda slayt ortada, kumanda altta; yan ekranda
   kumanda sağ kenarda, slaydın dışında. Tahta, tablet ve bilgisayara dokunmaz.
   Sunuma eklemek: </body>'den önce bu .js, </head>'den önce sunumtelefon.css. */
(function(){
  var tuval = document.getElementById('tuval'); if(!tuval) return;
  var liste = document.getElementById('liste'), g = document.body, S = tuval.style;
  var kumanda = document.getElementById('kumanda'), ic = document.getElementById('icindekiler');
  var cikis = document.getElementById('dCikis');          /* yan ekranda kumandanın üstünde durur */
  var acikti = false;

  var oneri = document.createElement('div');
  oneri.id = 'stOneri';
  oneri.innerHTML = '<span>Telefonu yan çevirince slayt büyür</span>';
  var kilit = window.screen && screen.orientation && screen.orientation.lock, d = document.documentElement;
  if(kilit && d.requestFullscreen){
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Yan çevir';
    b.addEventListener('click', function(e){
      e.stopPropagation();
      Promise.resolve(document.fullscreenElement || d.requestFullscreen())
        .then(function(){ return screen.orientation.lock('landscape'); })
        .catch(function(){ b.style.display = 'none'; });   /* cihaz izin vermiyorsa yalnız yazı kalsın */
    });
    oneri.appendChild(b);
  }
  tuval.appendChild(oneri);

  function kur(){
    var gw = window.innerWidth, gh = window.innerHeight, dik = gh > gw;
    var tel = Math.min(gw, gh) <= 520 && Math.max(gw, gh) <= 1000;
    var listede = !!(liste && liste.classList.contains('acik'));
    g.classList.toggle('st-tel', tel);
    g.classList.toggle('st-dik', tel && dik);
    g.classList.toggle('st-yan', tel && !dik);
    g.classList.toggle('st-liste', tel && listede);
    g.classList.toggle('st-slayt', tel && !listede);
    if(!tel){
      if(acikti){ acikti = false; S.width = S.height = ''; window.dispatchEvent(new Event('resize')); }
      return;
    }
    acikti = true;
    var en, boy, k;
    if(listede){
      en = dik ? 560 : 1000; k = gw / en;
    }else{
      /* yan ekranda sağda kumandaya 56 piksel ayrılır */
      k = dik ? gw / 1280 : Math.min((gw - 56) / 1280, gh / 720);
      en = gw / k;
    }
    boy = gh / k;
    S.width = en + 'px'; S.height = boy + 'px';
    S.transform = 'scale(' + k + ')';
    if(listede) return;
    var alan = dik ? en : en - 56 / k;
    var x = (alan - 1280) / 2, y = dik ? Math.max(0, (boy - 720) / 2 - 40 / k) : (boy - 720) / 2;
    var kol = (dik ? Math.min(1.29, (gw - 20) / (kumanda ? kumanda.offsetWidth : 270)) :
      Math.min(1.24, (gh - (cikis ? 66 : 12)) / (kumanda ? kumanda.offsetHeight : 250))) / k;
    S.setProperty('--st-ters', 1 / k);
    S.setProperty('--st-x', x + 'px'); S.setProperty('--st-y', y + 'px');
    S.setProperty('--st-kol', kol);
    S.setProperty('--st-kx', (dik ? en / 2 : en - 28 / k) + 'px');
    S.setProperty('--st-ky', (dik ? boy - 46 / k : (boy + (cikis ? 54 / k : 0)) / 2) + 'px');
    var o = ic && ic.querySelector('.onizKutu');
    if(o && o.offsetWidth) S.setProperty('--st-oniz', o.offsetWidth / 1280);
  }
  window.addEventListener('resize', kur);
  if(window.MutationObserver){
    var mo = new MutationObserver(kur);
    if(liste) mo.observe(liste, {attributes:true, attributeFilter:['class']});
    if(ic) mo.observe(ic, {attributes:true, attributeFilter:['class']});
  }
  kur();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(kur);
})();
