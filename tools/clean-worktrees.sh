#!/usr/bin/env bash
# clean-worktrees.sh — post-session cleanup of Claude Code worktrees.
#
# Codifies the manual git flow used after every polish-campaign batch. Why a
# script — the sequence is non-obvious and fails in predictable ways:
#   - a worktree folder cannot be deleted while a session's cwd is inside it
#     (Windows holds an OS lock: "Permission denied" even with force-remove);
#   - squash-merged branches are not ancestors of main, so `git branch -d`
#     refuses and `git worktree remove` warns about discarding commits —
#     `-D`/`--force` are required even though the content is already merged;
#   - stale registrations outlive their folders (`git worktree prune` fixes),
#     and tool-created `worktree-*` branches linger after the folder is gone.
#
# What --run does, in order:
#   1. git worktree prune -v    — drop registrations whose folder is gone
#   2. delete every .claude/worktrees/* folder — `git worktree remove --force
#      --force`, `rm -rf` fallback (registration already pruned), explicit
#      LOCKED notice for live-session cwd locks (re-run after the session ends)
#   3. git worktree prune -v    — again; rm -rf'd folders leave stale entries
#   4. git branch -D leftover worktree-* tool branches — scope is worktree-*
#      only; real feature branches are deleted by hand after merge review
#
# Usage:
#   bash tools/clean-worktrees.sh          # dry run — show plan, change nothing
#   bash tools/clean-worktrees.sh --run    # execute the cleanup
#
# Run the MAIN checkout's copy (C:/sandbox/games/tools/clean-worktrees.sh),
# after the session that used the worktree has ended — the script refuses to
# run from inside a worktree folder (its own cwd would hold the OS lock).
set -euo pipefail

RUN=0
case "${1:-}" in
  "")        ;;
  --run)     RUN=1 ;;
  -h|--help) awk 'NR==1{next} /^#/{sub(/^#[ ]?/,""); print; next} {exit}' "${BASH_SOURCE[0]}"; exit 0 ;;
  *)         echo "usage: clean-worktrees.sh [--run]" >&2; exit 1 ;;
esac

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

case "$ROOT" in
  */.claude/worktrees/*)
    echo "error: this copy lives inside a worktree ($ROOT)." >&2
    echo "       Run the main checkout's copy (C:/sandbox/games/tools/clean-worktrees.sh)" >&2
    echo "       after the session that used the worktree has ended." >&2
    exit 1 ;;
esac

echo "repo root: $ROOT"
echo
echo "== registered worktrees =="
git worktree list
echo
echo "== worktree folders =="
shopt -s nullglob
DIRS=(.claude/worktrees/*/)
shopt -u nullglob
if [ "${#DIRS[@]}" -eq 0 ]; then
  echo "  (none)"
else
  printf '  %s\n' "${DIRS[@]}"
fi
echo
echo "== worktree-* tool branches (-D candidates) =="
BRANCHES="$(git branch --list 'worktree-*' | sed 's/^[* ]*//' || true)"
if [ -n "$BRANCHES" ]; then
  printf '  %s\n' "$BRANCHES"
else
  echo "  (none)"
fi
echo

if [ "$RUN" -ne 1 ]; then
  echo "dry run — nothing changed. Re-run with --run to clean."
  exit 0
fi

echo "== 1/4 prune stale registrations =="
git worktree prune -v

echo "== 2/4 delete worktree folders =="
if [ "${#DIRS[@]}" -eq 0 ]; then
  echo "  (none)"
else
  for d in "${DIRS[@]}"; do
    echo "-- ${d%/}"
    git worktree remove --force --force "${d%/}" 2>/dev/null \
      || rm -rf "${d%/}" \
      || echo "   LOCKED — a live session's cwd is inside; delete after it ends, then re-run."
  done
fi

echo "== 3/4 prune again (rm -rf'd folders leave stale registrations) =="
git worktree prune -v

echo "== 4/4 delete worktree-* tool branches =="
if [ -n "$BRANCHES" ]; then
  for b in $BRANCHES; do
    git branch -D "$b" || echo "   (kept — still checked out in a live worktree?)"
  done
else
  echo "  (none)"
fi

echo
echo "== after =="
git worktree list
if git branch --list 'worktree-*' | grep -q .; then
  echo "WARNING: worktree-* branches remain (still checked out in a live worktree?)"
  git branch --list 'worktree-*'
else
  echo "no worktree-* branches remain"
fi
git status --short
echo "Done — worktree cleanup complete."