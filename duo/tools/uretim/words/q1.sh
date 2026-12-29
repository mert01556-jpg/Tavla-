P=../../venv/bin/python
while pgrep -f "tas.py 64 208" >/dev/null; do sleep 2; done
nice -n 10 $P bahce.py 300 16 out/bahce.png > b.log 2>&1
nice -n 10 $P tahta.py h 24 160 > h.log 2>&1
nice -n 10 $P tahta.py c 24 700 > c.log 2>&1
nice -n 10 $P tahta.py i 24 900 > i.log 2>&1
nice -n 10 $P surpriz.py 40 160 > s.log 2>&1
echo bitti > q1.done
