#!/bin/bash
# Keeps the render farm running: if there is unfinished work and no supervisor, it starts one, detached.
# Instant, idempotent and always exits 0, so it is safe to call any time, as often as you like.
# Claude Code hooks (.claude/settings.json) call it on session start, on every prompt and at the end of
# every turn, and an hourly heartbeat wakes the session, so a recycled machine picks the work back up by itself.
# Usage: ensure.sh [--quiet]   (prints one line only when it had to restart the farm)
FARM="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$FARM/env.sh"
[ -f "$QUEUE" ] || exit 0                                # nothing queued on this machine
command -v "$BLENDER" >/dev/null 2>&1 || exit 0
[ -n "$(next_job)" ] || exit 0                           # everything done
mkdir -p "$LOGS"
if ! flock -n "$LOCK" true 2>/dev/null; then exit 0; fi  # a supervisor (or its Blender) is alive
setsid nohup bash "$FARM/supervisor.sh" < /dev/null >> "$LOGS/farm.out" 2>&1 &
status "ensure: farm was down, started a supervisor"
[ "${1:-}" = "--quiet" ] || echo "Render farm was down, so ensure.sh restarted it. $(bash "$FARM/status.sh")"
exit 0
