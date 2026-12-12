#!/bin/bash
# Before CI's release run is started, on this machine (free), the parts of it that failed release runs most often:
#   scripts/preflight.sh            check.sh --db (types, lint, the core and database tests), then every kind of walk,
#                                   each value of every choice at least once, with each party's screens checked at every step, what each party
#                                   is told (the text audit's gate) and every problem the walks found
#   scripts/preflight.sh --no-db    the same without the database tests (no server code or database changed)
# About 30 minutes, Postgres and Keycloak running for the database tests. Why: of the 10,164 job-minutes of the first 40
# release runs, 4,937 were runs that failed. The walks' failures fell in any share (runs 433 and 442: pairs 5, turns 2
# to 5 and 8), so every share runs, each with its part of the walks that reach every choice. The live suites stay in CI
# (docs/build/RELEASES.md, "Before the release run").
set -u
cd "$(dirname "$0")/.."
db="--db"
while [ $# -gt 0 ]; do case "$1" in
  --no-db) db="" ;; *) echo "unknown option $1"; exit 2 ;;
esac; shift; done
out=$(mktemp -d)
t=$SECONDS

echo "══ 1 of 2: scripts/check.sh $db"
scripts/check.sh $db || { echo "══ preflight FAILED at check.sh after $((SECONDS - t))s: fix it before the release run"; exit 1; }

echo "══ 2 of 2: every share of every kind of walk, each with the walks that bring a choice none before had, every step's screens checked"
s=$SECONDS
# (SILA_PREFLIGHT: test/journeys.test.ts `covering`, every value of every choice walked at least once, across every share;
# the first share alone missed what was dealt to the others: audit 4 PS-04)
(cd server && SILA_WALKS=full SILA_PREFLIGHT=1 TEXT_OUT="$out/text" PROBLEMS_OUT="$out/problems.txt" npx vitest run --fileParallelism \
  test/journeys.test.ts test/journeys-paths.test.ts test/journeys-turns-*.test.ts test/journeys-pairs-*.test.ts \
  test/journeys-regulated-*.test.ts test/journeys-deals-*.test.ts test/journeys-outsiders-*.test.ts > "$out/walks.log" 2>&1)
walks=$?
grep -E "Test Files|Tests  " "$out/walks.log"
echo "   $([ $walks -eq 0 ] && echo ok || echo FAILED) in $((SECONDS - s))s"
[ $walks -eq 0 ] || { grep -E "FAIL|AssertionError|expected" "$out/walks.log" | head -40; [ -s "$out/problems.txt" ] && node server/scripts/problems.mjs "$out/problems.txt"; }
# (after failed walks too, on the texts they wrote: CI does the same)
node server/scripts/text-audit.mjs "$out/text" --gate | tail -3; audit=${PIPESTATUS[0]}

if [ $walks -eq 0 ] && [ "$audit" -eq 0 ]; then
  echo "══ preflight passed in $((SECONDS - t))s: the release run can be started (on the owner's word)"
else
  echo "══ preflight FAILED after $((SECONDS - t))s (walks log: $out/walks.log): fix it before the release run"; exit 1
fi
