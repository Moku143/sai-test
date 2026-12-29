#!/bin/bash
# 1798535571
node store/info.mjs 2>&1 | grep -v "Deprecation\|trace-dep" | tail -40
