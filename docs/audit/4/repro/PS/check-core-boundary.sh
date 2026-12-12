#!/bin/bash
# Audit 4, PS (re-check CR11-014): server/scripts/check-core-boundary.mjs on a copy of the rules core (the worktree is not
# changed), one breach planted at a time in a rules file. Each must fail the check.
#   bash docs/audit/4/repro/PS/check-core-boundary.sh
set -u
src=/home/user/audit4; tmp=$(mktemp -d)
mkdir -p "$tmp/server/scripts" "$tmp/web/src/lib"
cp "$src/server/scripts/check-core-boundary.mjs" "$tmp/server/scripts/"
cp -r "$src/web/src/lib/sila" "$src/web/src/lib/ledger" "$tmp/web/src/lib/"
plant() { # what, file (relative to lib/sila), line
  cp "$src/web/src/lib/sila/$2" "$tmp/web/src/lib/sila/$2"
  printf '%s\n' "$3" >> "$tmp/web/src/lib/sila/$2"
  out=$(node "$tmp/server/scripts/check-core-boundary.mjs" 2>&1); code=$?
  echo "$( [ $code -eq 0 ] && echo "PASSES (not caught)" || echo "fails (caught)")  $1"
  cp "$src/web/src/lib/sila/$2" "$tmp/web/src/lib/sila/$2"
}
plant "control: import React from \"react\"" engine.ts 'import React from "react";'
plant "import React from 'react' (single quotes)" engine.ts "import React from 'react';"
plant "import { useStore } from './store' (single quotes, the shell's code)" engine.ts "import { useStore } from './store';"
plant "import './store' (a side-effect import of the shell)" engine.ts 'import "./store";'
plant "control: import { useStore } from \"./store\"" engine.ts 'import { useStore } from "./store";'
rm -rf "$tmp"
