'use strict';
/* Bağlantı kotalı mı (telefondan paylaşılan internet, Windows'ta «tarifeli bağlantı»)? Öyleyse ağır güncellemeler sorulmadan inmez.
   Bilinmiyorsa kotasız sayılır. → Promise<boolean> */
const { execFile } = require('child_process');
const PS = '[void][Windows.Networking.Connectivity.NetworkInformation,Windows.Networking.Connectivity,ContentType=WindowsRuntime];'
  + '$p=[Windows.Networking.Connectivity.NetworkInformation]::GetInternetConnectionProfile(); if($p){$p.GetConnectionCost().NetworkCostType.ToString()}';
const KOMUT = {
  win32: ['powershell', ['-NoProfile', '-NonInteractive', '-Command', PS], (c) => /^(Fixed|Variable)/m.test(c)],
  /* satırlar aygıt aygıttır; çıkış yolu olan ilk aygıt ağ yöneticisinin seçtiğidir */
  linux: ['nmcli', ['-t', '-f', 'GENERAL.STATE,GENERAL.METERED,IP4.GATEWAY', 'device', 'show'], (c) => {
    const b = c.split(/\n\s*\n/).find((x) => /GENERAL\.STATE:100/.test(x) && /IP4\.GATEWAY:\d/.test(x));
    return !!b && /GENERAL\.METERED:(yes|evet)/i.test(b);
  }]
};
function sayacli(platform = process.platform, calistir = execFile) {
  const k = KOMUT[platform];
  if (!k) return Promise.resolve(false);
  return new Promise((r) => calistir(k[0], k[1], { encoding: 'utf8', windowsHide: true, timeout: 15000, env: { ...process.env, LC_ALL: 'C' } }, (h, c) => r(!h && k[2](String(c)))));
}
module.exports = { sayacli };
