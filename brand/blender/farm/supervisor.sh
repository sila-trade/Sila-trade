#!/bin/bash
# Render farm supervisor: works through the queue one job at a time until every job is done.
# Only one runs per machine: it holds $LOCK, and so does the Blender it starts, so a second copy exits at once.
# Blender saves every frame the moment it finishes and skips saved frames on start, so a crash, a kill or a
# machine restart costs at most the frame in progress. Started (and restarted) by ensure.sh; don't run it twice.
FARM="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$FARM/env.sh"
mkdir -p "$LOGS"
exec 9>>"$LOCK"
flock -n 9 || exit 0
status "supervisor started (pid $$)"
trap 'status "supervisor stopped (signal)"; exit 1' TERM INT HUP

attempt=0
while job=$(next_job) && [ -n "$job" ]; do
  read -r name args <<< "$job"
  [ "$name" = "${current:-}" ] || { current=$name; attempt=0; script_errors=0; status "$name: start"; }
  attempt=$((attempt + 1))
  free_gb=$(df -BG --output=avail "$STATE" | tail -1 | tr -dc 0-9)
  if [ "${free_gb:-0}" -lt "$MIN_FREE_GB" ]; then
    status "$name: low disk (${free_gb}G free), waiting"; sleep 300; continue
  fi
  LOG="$LOGS/$name.log"
  echo "=== ATTEMPT $attempt START $(date -u +%FT%TZ)" >> "$LOG"
  # $args is deliberately unquoted: it is the job's list of arguments.
  (cd "$BLENDER_DIR" && exec nice -n 10 "$BLENDER" -b --factory-startup -t "$THREADS" \
    --python-exit-code 3 --python sila_assets.py -- "$OUT" $args) < /dev/null >> "$LOG" 2>&1
  code=$?
  echo "=== ATTEMPT $attempt EXIT $code $(date -u +%FT%TZ)" >> "$LOG"
  if [ "$code" -eq 0 ]; then
    touch "$LOGS/$name.done"; status "$name: done"; continue
  fi
  # Blender exits 3 when the Python script raises: that repeats, so after a few in a row the job is set aside.
  # Anything else (killed, crashed) is retried for ever, backing off from 30 s up to 10 min.
  if [ "$code" -eq 3 ]; then script_errors=$((script_errors + 1)); else script_errors=0; fi
  if [ "$script_errors" -ge "$MAX_SCRIPT_ERRORS" ]; then
    touch "$LOGS/$name.failed"; status "$name: FAILED, $script_errors Python errors in a row; set aside"; continue
  fi
  wait_s=$(( RETRY_SLEEP * (attempt < 20 ? attempt : 20) ))
  status "$name: attempt $attempt exited $code, retrying in ${wait_s}s"
  sleep "$wait_s"
done
status "supervisor finished: queue done"
