#!/bin/bash
# 1798526211
node store/notes.mjs 2>&1 | grep -v "Deprecation\|trace-dep"
