#!/bin/bash
# 1798520180
N=3 node store/one.mjs 2>&1 | grep -v "Deprecation\|trace-dep"
