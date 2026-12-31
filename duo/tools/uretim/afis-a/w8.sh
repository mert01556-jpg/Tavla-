#!/bin/bash
# wait until file $1 newer than marker or timeout
f=/tmp/duo-uretim/artA/out/$1; for i in $(seq 48); do [ -f $f ] && echo ready $1 && exit; sleep 2; done; echo waiting; uptime
