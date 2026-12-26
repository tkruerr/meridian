#!/bin/sh
# Mehrere Partien von growth2 nebeneinander, danach kurze Übersicht. Aufruf: tools/growthset.sh "DEU:7:0 TUR:8:1" [Jahre]
for x in $1; do T=${x%%:*}; r=${x#*:}; TAGS=$T SEED=${r%%:*} SKILL=${r#*:} MODES=${3:-krieg} YEARS=${2:-13} npx vitest run --mode balance tools/growth2.test.ts >/dev/null 2>&1 & done; wait
for f in play-growth2-*; do echo "## $f"; grep "finale\|coal" "$f"; tail -1 "$f" | cut -c1-1500; done
