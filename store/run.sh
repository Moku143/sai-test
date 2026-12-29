#!/bin/bash
# 1798519709
for i in $(seq 1 16); do
  O=$(BUILD=324 node store/iapshot.mjs 2>&1); echo "$O" | grep -v "Deprecation\|trace-dep"
  echo "$O" | grep -q "VALID" && break
  sleep 25
done
