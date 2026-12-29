while [ ! -f q1.done ]; do sleep 2; done
nice -n 10 ../../venv/bin/python surpriz.py 40 160 > s.log 2>&1; echo ok > q2.done
