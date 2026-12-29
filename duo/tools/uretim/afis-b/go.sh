#!/bin/bash
# go.sh q name[:post=opts] ...   (own scenes sc_<name>.py here, otherwise the old scene through old.py)
S=/tmp/duo-uretim; cd $S/artB/src; q=$1; shift
for a in "$@"; do n=${a%%:*}; if [ -f sc_$n.py ]; then c="sc_$n.py $q"; else c="old.py $n $q"; fi
nice -n 10 $S/venv/bin/python $c 2>&1 | grep -vE "^PH|WARNING|^[0-9:. ]+ .*(blender|INFO)|^Fra|Saved" | tail -12; nice -n 10 $S/venv/bin/python postb.py $q $a; done; echo ALLDONE
