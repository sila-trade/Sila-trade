#!/bin/bash
# A restarted session picks up the night's audit: while docs/build/NIGHT-PLAN-2026-11-01.md is open (its stage 8 not
# done), say where the plan and the defects are. Always exits 0. Removed with the plan's pointer when the night is done.
PLAN="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/.." && pwd)}/docs/build/NIGHT-PLAN-2026-11-01.md"
[ -f "$PLAN" ] || exit 0
grep -q '^| 8 |.*| done |$' "$PLAN" && exit 0
echo "Night audit of 1-2 November in progress: read docs/build/NIGHT-PLAN-2026-11-01.md (decisions, stages, restart steps, journal) and docs/build/NIGHT-DEFECTS-2026-11-01.md before anything else. Current stage: $(grep -E '^\| [0-9] \|.*\| in progress \|$' "$PLAN" | head -1 | cut -c1-80)"
exit 0
