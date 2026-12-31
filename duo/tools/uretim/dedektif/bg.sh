#!/bin/bash
# bg.sh ad komut... : arka planda, nice ile, günlükle
n=$1; shift; cd /tmp/duo-uretim/dedektif/src; nohup nice -n 10 ../../venv/bin/python "$@" > ../log_$n.txt 2>&1 &
