#!/bin/bash
# 1798514407
BUILD=321 node store/iapshot.mjs 2>&1 | grep -v "Deprecation\|trace-dep"
