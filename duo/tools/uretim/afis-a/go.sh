#!/bin/bash
# go.sh modes name...
S=/tmp/duo-uretim; cd $S/artA/src; m=$1; shift
for n in "$@"; do nice -n 10 $S/venv/bin/python w_$n.py $m 2>&1 | grep -E "^RENDER|Error|error|line|^  |^PH" ; $S/venv/bin/python post3.py $m $n 2>&1 | tail -4; done; echo ALLDONE
