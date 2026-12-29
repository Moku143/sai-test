#!/bin/bash
# 1798565638
for i in $(seq 1 24); do
  O=$(BUILD=346 node store/iapshot.mjs 2>&1); echo "$O" | grep -v "Deprecation\|trace-dep"
  echo "$O" | grep -q "VALID" && break
  sleep 25
done
