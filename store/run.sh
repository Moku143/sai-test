#!/bin/bash
# 1798621548
node store/status.mjs 2>&1 | grep -v "Deprecation\|trace-dep"
