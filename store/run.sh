#!/bin/bash
# 1798524659
node store/info.mjs 2>&1 | grep -v "Deprecation\|trace-dep"
for n in 5 6 7 10; do echo "== picture $n"; N=$n node store/one.mjs 2>&1 | grep -v "Deprecation\|trace-dep"; done
