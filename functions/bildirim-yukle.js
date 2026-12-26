/* Yalnız bildirim işlevlerinin adlarını yazar: firebase deploy --only $(node functions/bildirim-yukle.js) */
const ad = require('fs').readFileSync(require('path').join(__dirname, 'bildirim.js'), 'utf8').match(/^exports\.(bildirim\w+)/gm);
console.log(ad.map((x) => 'functions:' + x.slice(8)).join(','));
