'use strict';
/* Microsoft Store paketi (MSIX/AppX): npx electron-builder --config magaza.config.js --win appx
   Kimlik, Partner Center'daki «Product identity» sayfasından alınır ve aşağıya yazılır; gizli değildir. Boşken paket yalnız denenir, mağazaya yüklenmez.
   Paket imzasız çıkar, imzayı mağaza atar. Sürüm 1.0.<sıra>: mağaza ilk sayının 0 olmasını kabul etmez. */
const KIMLIK = { identityName: '', publisher: '', publisherDisplayName: '' };
const { nsis, linux, deb, publish, ...ortak } = require('./package.json').build;
const DENEME = { identityName: 'KidefArapca.Deneme', publisher: 'CN=KidefDeneme', publisherDisplayName: 'Kidef Arapça' };
module.exports = {
  ...ortak,
  publish: null,
  artifactName: 'kidef-arapca-magaza.${ext}',
  win: { ...ortak.win, target: 'appx' },
  appx: { ...(KIMLIK.identityName ? KIMLIK : DENEME), applicationId: 'KidefArapca', displayName: 'Kidef Arapça', backgroundColor: 'transparent', languages: ['tr-TR'] }
};
