#!/bin/bash
# 1798513189
node store/info.mjs 2>&1 | grep -v "Deprecation\|trace-dep"
node store/shots.mjs 2>&1 | grep -v "Deprecation\|trace-dep"
