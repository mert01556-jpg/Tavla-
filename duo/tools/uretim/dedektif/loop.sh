#!/bin/bash
# sahne önizleme döngüsü
for i in $1; do nice -n 10 $PY run.py $i 3 ; done
