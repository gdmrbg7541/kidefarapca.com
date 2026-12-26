#!/bin/sh
# Bildirim işlevlerini sunucuya kurar (yalnız onları; giriş ve ders işlevlerine dokunmaz). Google Cloud Shell'de çalıştırılır:
#   curl -sL https://raw.githubusercontent.com/gdmrbg7541/kidefarapca.com/main/functions/bildirim-kur.sh | sh
# Başka bir dal için: … | sh -s <dal>
set -e
rm -rf "$HOME/kidef-kur"
git clone -q --depth 1 --filter=blob:none --sparse -b "${1:-main}" https://github.com/gdmrbg7541/kidefarapca.com "$HOME/kidef-kur"
cd "$HOME/kidef-kur"
git sparse-checkout set functions
git log -1 --format='sürüm: %h %s'
(cd functions && npm ci --silent --no-audit --no-fund)
kur() { firebase deploy --non-interactive --project kidefarapca-98f9c --only "$(node functions/bildirim-yukle.js)"; }
# İlk kurulumda Google'ın olay izni birkaç dakika gecikebilir; bir kez daha denenir.
kur </dev/null || { echo '90 saniye sonra yeniden denenecek'; sleep 90; kur </dev/null; }
echo KURULDU
