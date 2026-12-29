#!/bin/bash
# r.sh test.js b0 b1 … : testi çalıştır, kareleri yan yana diz
f=$1; shift; for n in "$@"; do rm -f shot/$n.png; done
(echo "{"; cat $f; echo; echo "}") | timeout 112 curl -s --noproxy '*' -m 108 --data-binary @- http://127.0.0.1:18993/; echo
[ -n "$1" ] && ./mz.sh "$@"
