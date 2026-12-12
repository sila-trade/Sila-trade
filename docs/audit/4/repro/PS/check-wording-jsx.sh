#!/bin/bash
# Audit 4, PS: server/scripts/check-wording.mjs on a copy of the tree (the worktree is not changed), with one screen file
# planted at a time: words written as JSX text between tags, in English and in Arabic, and Arabic punctuation in a
# string. Each should fail the check ("a screen holds no words of its own"; "nor any Arabic of its own").
#   bash docs/audit/4/repro/PS/check-wording-jsx.sh
set -u
src=/home/user/audit4
tmp=$(mktemp -d)
mkdir -p "$tmp/server/scripts" "$tmp/docs/build" "$tmp/web/src"
cp "$src/server/scripts/check-wording.mjs" "$tmp/server/scripts/"
cp "$src"/docs/build/*.json "$tmp/docs/build/" 2>/dev/null
cp -r "$src/web/src/." "$tmp/web/src/"
plant() { # name, file content
  rm -f "$tmp/web/src/components/zz-planted.tsx"
  printf '%s\n' "$2" > "$tmp/web/src/components/zz-planted.tsx"
  out=$(cd "$tmp" && node server/scripts/check-wording.mjs 2>&1); code=$?
  echo "$( [ $code -eq 0 ] && echo "PASSES (not caught)" || echo "fails (caught)")  $1"
  [ $code -ne 0 ] && echo "$out" | grep zz-planted | head -2 | sed 's/^/      /'
}
plant "control: Arabic in a string literal" 'export const X = () => <p>{"تم الإرسال"}</p>;'
plant "Arabic words as JSX text" 'export const X = () => <p>تم الإرسال</p>;'
plant "English words as JSX text" 'export const X = () => <p>Your documents were sent to the broker.</p>;'
plant "the Arabic list separator alone in a string" 'export const X = (xs: string[]) => xs.join("؛ ");'
plant "the Arabic comma alone in a string" 'export const X = (xs: string[]) => xs.join("، ");'
rm -rf "$tmp"
