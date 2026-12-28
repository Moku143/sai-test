#!/bin/bash
# 1798487094
for i in $(seq 1 14); do
  O=$(BUILD=311 node store/iapshot.mjs 2>&1); echo "$O" | grep -v "Deprecation\|trace-dep"
  echo "$O" | grep -q "VALID" && break
  sleep 25
done
node store/look.mjs 2>&1 | head -30
