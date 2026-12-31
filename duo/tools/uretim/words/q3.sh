P=../../venv/bin/python
nice -n 10 $P tahta.py h 32 160 > h.log 2>&1
while [ ! -f q2.done ]; do sleep 2; done
nice -n 10 $P bahce.py 540 24 out/bahce.png > b.log 2>&1; echo ok > q3.done
