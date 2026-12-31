#!/bin/bash
# Üretim klasörlerini betiklerin beklediği çalışma düzenine açar. Kullanım: tools/uretim/kur.sh [hedef=/tmp/duo-uretim]
# Betiklerdeki göreli "web/…" yolları depo içindeki duo/web'i gösterir; bu yüzden çalışma klasörlerine web bağı da konur.
set -e; U="$(cd "$(dirname "$0")" && pwd)"; W="$(cd "$U/../../web" && pwd)"; H="${1:-/tmp/duo-uretim}"
koy() { mkdir -p "$H/$2"; cp -r "$U/$1/." "$H/$2/"; ln -sfn "$W" "$H/$2/web"; }
koy art art/src; koy afis-a artA/src; koy afis-b artB/src; koy dedektif dedektif/src; koy four four/src; koy quiz quiz/src; koy wheel wheel/src
koy hockey hockey/bl; koy penalty penalty/bl; koy ada ada3; koy names names; koy pisti pisti/art; koy words words/art; koy tavla tavla/nn; koy tassur tassur; koy xox xox
for k in acilis audio birds battle draw kit3d life okey pool race secrets sozluk telepathy worlds; do koy $k $k; done
ln -sfn "$W" "$H/web"; echo "hazır: $H  (python3 -m venv $H/venv && $H/venv/bin/pip install bpy numpy opencv-python-headless pillow soundfile scipy numba shapely fonttools brotli)"
