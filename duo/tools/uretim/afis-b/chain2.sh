cd /tmp/duo-uretim/artB/src
while pgrep -f "chain.sh" >/dev/null; do sleep 2; done
./go.sh h four birds > h3.log 2>&1
