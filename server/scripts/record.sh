#!/bin/bash
# record.sh <out.jsonl> [walk files...]: every walk, every step, all a party reads (NOTICES_OUT, journeys.test.ts): the
# notices and e-mails, the history lines, each party's lead in both languages and the step list; RECORD_PAGES=1 adds every
# window's words. Compare two with record-diff.mjs: what proves a consolidation phase changed nothing it didn't mean to
# (docs/build/CONSOLIDATION-ROADMAP.md). Run from server/.
out=$1; shift
files=${@:-deals-1 deals-2 turns-1 turns-2 turns-3 turns-4 paths pairs-1 pairs-2 pairs-3 pairs-4 outsiders-1 outsiders-2 outsiders-3 outsiders-4 regulated-1 regulated-2 regulated-3}
rm -f "$out"
for f in $files; do
  start=$(date +%s)
  SILA_WALKS=quick NOTICES_OUT="$out" timeout 2400 npx vitest run "test/journeys-$f.test.ts" > "$out.$f.log" 2>&1
  echo "$f exit $? $(( $(date +%s) - start ))s $(grep -E 'Tests ' "$out.$f.log" | tail -1)"
done
echo done
