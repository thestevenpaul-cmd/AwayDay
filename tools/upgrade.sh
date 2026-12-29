#!/usr/bin/env bash
# Run in Git Bash, from the root of the existing clean AwayDay clone.
# Stages this release. Does not commit, push or alter repository settings.
set -euo pipefail
fail(){ echo "$1" >&2; exit 1; }
src=$(cd "$(dirname "$0")/.." && pwd -P)
git rev-parse --is-inside-work-tree >/dev/null || fail 'Open the cloned repository in VS Code first.'
[[ -z "$(git rev-parse --show-prefix)" ]] || fail 'Run from the repository root.'
[[ "$(pwd -P)" != "$src" ]] || fail 'Extract the update outside your clone.'
git remote get-url origin | grep -Eiq '[:/]thestevenpaul-cmd/AwayDay(\.git)?/?$' || fail 'Expected the thestevenpaul-cmd/AwayDay repository.'
[[ -z "$(git status --porcelain)" ]] || fail 'Start with a clean clone. Save other edits first.'
[[ -f index.html ]] || fail 'No index.html at this level. Check the branch.'
(cd "$src" && sha256sum -c SHA256SUMS)
old=AwayDay-2.0
if [[ -d "$old" ]]; then
  while IFS= read -r -d '' name; do
    rel=${name#*/}
    [[ -f "$src/$rel" ]] || fail "Additional tracked file found: $name. Review manually."
  done < <(git ls-files -z -- "$old")
fi
while IFS= read -r rel; do
  [[ -f "$src/$rel" && ! -L "$src/$rel" ]] || fail "Missing release file $rel"
  if [[ -e "$rel" ]] && ! git ls-files --error-unmatch -- "$rel" >/dev/null 2>&1; then fail "Untracked file: $rel"; fi
done < "$src/tools/files.txt"
while IFS= read -r rel; do
  mkdir -p "$(dirname "$rel")"
  cp "$src/$rel" "$rel"
  git add -- "$rel"
done < "$src/tools/files.txt"
if [[ -d "$old" ]]; then git rm -qr --ignore-unmatch -- "$old"; fi
git diff --cached --stat
echo 'Review staged files in VS Code, then commit and push. Nothing has been published yet.'
