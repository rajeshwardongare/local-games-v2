#!/usr/bin/env bash
# ship-batch.sh — one-command batch ship flow for the UI improvement campaign.
#
# Runs the six steps that are identical every batch:
#   1. git fetch origin
#   2. git checkout -b <branch> origin/main        (uncommitted changes carry over)
#   3. node tools/audit.js                         (gates: non-zero exit = broken links = stop)
#   4. git add -A && git commit                    (with the Co-Authored-By trailer)
#   5. git push -u origin <branch>
#   6. gh pr create --draft                        (title = commit message, body from file)
#
# Usage:
#   bash tools/ship-batch.sh <branch> "<commit message>" <pr-body-file>
#
# Example:
#   bash tools/ship-batch.sh ui/hybrid-m9 "ui: hybrid-audit batch M9 — games 29, 30, 35, 38" "C:/Users/Rajeshwar/.claude/jobs/b9df6537/tmp/m9-pr-body.md"
#
# Run it from anywhere — it cds to the repo root (the parent of tools/) itself.
set -euo pipefail

BRANCH="${1:?usage: ship-batch.sh <branch> \"<commit message>\" <pr-body-file>}"
COMMIT_MSG="${2:?missing commit message}"
PR_BODY="${3:?missing PR body file}"
TRAILER="Co-Authored-By: Claude Code <noreply@anthropic.com>"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

[ -f "$PR_BODY" ] || { echo "PR body file not found: $PR_BODY" >&2; exit 1; }

if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
  echo "Branch '$BRANCH' already exists. Delete it (git branch -D $BRANCH) or pick a new name." >&2
  exit 1
fi

echo "== 1/6 fetch origin"
git fetch origin

echo "== 2/6 checkout -b $BRANCH off origin/main (uncommitted changes carry over)"
git checkout -b "$BRANCH" origin/main

echo "== 3/6 static audit (stops on broken links)"
if ! node tools/audit.js; then
  echo ""
  echo "AUDIT FAILED — stopping before commit. Fix the issues, then re-run this script." >&2
  exit 1
fi

echo "== 4/6 commit"
git add -A
if git diff --cached --quiet; then
  echo "Nothing staged — no changes to commit on this branch." >&2
  exit 1
fi
git diff --cached --stat
git commit -m "$COMMIT_MSG" -m "$TRAILER"

echo "== 5/6 push"
git push -u origin "$BRANCH"

echo "== 6/6 draft PR"
gh pr create --draft --title "$COMMIT_MSG" --body-file "$PR_BODY"

echo ""
echo "Done — review the PR on GitHub, merge it, then clean up the branch/worktree."