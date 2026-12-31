#!/bin/bash
# m.sh name [l c] -> x.png
cd /tmp/duo-uretim/artA/out; convert $1_${2:-l}.png -resize 900x900 \( $1_${3:-c}.png -resize 900x300 \) -append ../x_$1.png
