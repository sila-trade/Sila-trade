#!/bin/bash
# Before CI's release run is started, on this machine (free), the parts of it that failed release runs most often:
#   scripts/preflight.sh            check.sh --db (types, lint, the core and database tests), then the first share of
#                                   every kind of walk with each party's screens checked at every step, what each party
#                                   is told (the text audit's gate) and every problem the walks found
#   scripts/preflight.sh --no-db    the same without the database tests (no server code or database changed)
# About 30 minutes, Postgres and Keycloak running for the database tests. Why: of the 10,164 job-minutes of the first 40
# release runs, 4,937 were runs that failed; every walks failure among them failed in a first share, where the checks
# that the walks meet every pair, turn, deal and requirement run (test/journeys.test.ts, SHARE === 1). The live suites
# stay in CI (docs/build/RELEASES.md, "Before the release run").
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

echo "══ 2 of 2: the first share of every kind of walk, every step's screens checked"
s=$SECONDS
(cd server && SILA_WALKS=full TEXT_OUT="$out/text" PROBLEMS_OUT="$out/problems.txt" npx vitest run --fileParallelism \
  test/journeys.test.ts test/journeys-paths.test.ts test/journeys-turns-1.test.ts test/journeys-pairs-1.test.ts \
  test/journeys-regulated-1.test.ts test/journeys-deals-1.test.ts test/journeys-outsiders-1.test.ts > "$out/walks.log" 2>&1)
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
