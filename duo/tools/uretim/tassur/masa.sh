S=/tmp/duo-uretim; cd $S/tassur; while pgrep -f "w_tassur.py h,b" >/dev/null; do sleep 2; done
for t in gunduz aksam; do nice -n 10 $S/venv/bin/python masa.py $t 1024 44 >/dev/null 2>&1; convert ../doku/masa-$t.png -quality 84 -define webp:method=6 web/assets/games/tassur/masa-$t.webp; done; echo BITTI
