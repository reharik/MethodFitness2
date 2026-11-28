#!/usr/bin/env bash
# Leaves a comment on the pull request that was merged into qa as the given
# commit, so the pipeline's progress can be followed from the pull request.
# Does nothing for a commit pushed to qa without a pull request.
#   pr-note.sh <commit sha> <text>
set -euo pipefail
sha=$1
text=$2
pr=$(gh api "repos/$GITHUB_REPOSITORY/commits/$sha/pulls" \
       --jq '[.[] | select(.merged_at != null and .base.ref == "qa")][0].number // empty')
if [ -z "$pr" ]; then
  echo "no merged pull request for $sha; nothing to note"
  exit 0
fi
gh api "repos/$GITHUB_REPOSITORY/issues/$pr/comments" -f body="$text" > /dev/null
echo "noted on #$pr"
