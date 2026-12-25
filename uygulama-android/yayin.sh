#!/bin/sh
# İmzalı APK'yı derler ve sitenin indirme yerine (indir/android) koyar. Önce app/build.gradle'daki versionCode ile versionName artırılır, notlar.txt yenilenir:
# telefonlardaki uygulama yalnız kendininkinden büyük «kod» görünce güncellenir. İmza hep aynı anahtarla atılır.
# Kullanım: KIDEF_IMZA=/…/imza.properties sh yayin.sh [gradle'a ek seçenekler]
set -e
cd "$(dirname "$0")"
gradle --console=plain "$@" testDebugUnitTest assembleRelease
yer=../indir/android; mkdir -p "$yer"
cp app/build/outputs/apk/release/app-release.apk "$yer/kidef-arapca.apk"
kod=$(sed -n 's/.*versionCode[ =]*\([0-9]*\).*/\1/p' app/build.gradle)
ad=$(sed -n "s/.*versionName[ =]*['\"]\([^'\"]*\).*/\1/p" app/build.gradle)
# yeni sürüm penceresinde görünen maddeler: notlar.txt, her satır bir madde
notlar=$(sed '/^$/d; s/\\/\\\\/g; s/"/\\"/g; s/.*/"&"/' notlar.txt | paste -sd, -)
printf '{"kod":%s,"ad":"%s","sha256":"%s","boyut":%s,"notlar":[%s]}\n' "$kod" "$ad" "$(sha256sum "$yer/kidef-arapca.apk" | cut -d' ' -f1)" "$(wc -c < "$yer/kidef-arapca.apk" | tr -d ' ')" "$notlar" > "$yer/surum.json"
cat "$yer/surum.json"
