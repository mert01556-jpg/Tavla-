#!/bin/bash
cd /tmp/duo-uretim/four/src; q=$1; shift
for t in "$@"; do nice -n 10 ../../venv/bin/python sahne.py $t $q 2>&1 | grep -vE "^PH|WARNING|^[0-9:. ]+ .*(blender|INFO)|^Fra|Saved" | tail -12; done; echo ALLDONE
