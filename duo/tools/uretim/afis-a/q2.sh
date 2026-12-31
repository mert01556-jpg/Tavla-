cd /tmp/duo-uretim/artA/src
until grep -q ALLDONE h1.log; do sleep 3; done
rm -f ../out/{hockey,pool}_{h,b}.png ../out/{okey,pisti}_b.png
./go.sh h,b hockey pool; ./go.sh b okey pisti
