#!/bin/bash
# One line per queued job: done, or frames saved so far with Blender's estimate; then whether the farm is running.
FARM="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$FARM/env.sh"
[ -f "$QUEUE" ] || { echo "farm: no queue"; exit 0; }
while read -r name rest; do
  if [ -f "$LOGS/$name.done" ]; then echo "$name: done"; continue; fi
  if [ -f "$LOGS/$name.failed" ]; then echo "$name: FAILED (Python error, see logs/$name.log)"; continue; fi
  saved=$(find "$STATE/$name-work/raw" -maxdepth 1 -name '[0-9]*.png' ! -name '*.part.png' 2>/dev/null | wc -l)
  last=$(grep -ao 'FRAME [0-9]*/[0-9]*.*eta [0-9.]*h' "$LOGS/$name.log" 2>/dev/null | tail -1)
  total=$(sed -n 's#^FRAME [0-9]*/\([0-9]*\).*#\1#p' <<< "$last")
  eta=$(sed -n 's#.*eta \([0-9.]*h\)#\1#p' <<< "$last")
  echo "$name: $saved/${total:-?} frames${eta:+, about $eta left}"
done < <(queued_jobs)
if flock -n "$LOCK" true 2>/dev/null; then echo "farm: stopped"; else echo "farm: running"; fi
