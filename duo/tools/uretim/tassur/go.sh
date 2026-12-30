#!/bin/bash
S=/tmp/duo-uretim; cd $S/tassur; m=$1; shift
for n in "$@"; do nice -n 10 $S/venv/bin/python w_$n.py $m 2>&1 | grep -E "^RENDER|Error|error|line [0-9]" ; $S/venv/bin/python post4.py $m $n 2>&1 | tail -4; done; echo ALLDONE
