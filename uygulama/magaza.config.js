'use strict';
/* Microsoft Store paketi (MSIX/AppX): npx electron-builder --config magaza.config.js --win appx
   Kimlik, Partner Center'daki «Product identity» sayfasından alındı (Geylani, 27.12.2026); gizli değildir, değiştirilirse mağaza paketi kabul etmez.
   Paket imzasız çıkar, imzayı mağaza atar. Sürüm 1.0.<sıra>: mağaza ilk sayının 0 olmasını kabul etmez. */
const KIMLIK = { identityName: 'KidefArapa.KidefArapa', publisher: 'CN=BE4E1847-F72F-45A7-9EC5-82C0A606C996', publisherDisplayName: 'Kidef Arapça' };
const { nsis, linux, deb, publish, ...ortak } = require('./package.json').build;
module.exports = {
  ...ortak,
  publish: null,
  artifactName: 'kidef-arapca-magaza.${ext}',
  win: { ...ortak.win, target: 'appx' },
  appx: { ...KIMLIK, applicationId: 'KidefArapca', displayName: 'Kidef Arapça', backgroundColor: 'transparent', languages: ['tr-TR'] }
};
