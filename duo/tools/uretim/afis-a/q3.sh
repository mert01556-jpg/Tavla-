cd /tmp/duo-uretim/artA/src
until [ $(grep -c ALLDONE h2.log) -ge 2 ]; do sleep 3; done
rm -f ../out/detective_h.png; ./go.sh h detective; ../../venv/bin/python post3.py b tavla words penalty detective hockey pool okey pisti; echo ALLFIN
