#!/usr/bin/env bash
# Shows the pipeline's progress at the top of the pull request that was merged
# into qa (or the branch named) as the given commit. It rewrites one status
# line in the description rather than commenting, because every comment sends
# an email and an edit sends none. Does nothing for a commit pushed without a
# pull request.
#   pr-note.sh <commit sha> <text> [base branch, default qa]
set -euo pipefail
sha=$1
export NOTE=$2
base=${3:-qa}
pr=$(gh api "repos/$GITHUB_REPOSITORY/commits/$sha/pulls" \
       --jq "[.[] | select(.merged_at != null and .base.ref == \"$base\")][0].number // empty")
if [ -z "$pr" ]; then
  echo "no merged pull request for $sha; nothing to note"
  exit 0
fi
tmp=$(mktemp)
gh api "repos/$GITHUB_REPOSITORY/pulls/$pr" --jq '.body // ""' > "$tmp"
python3 - "$tmp" <<'PY'
import os, re, sys
path = sys.argv[1]
body = open(path, encoding='utf-8').read()
block = '<!-- qa-status -->\n> **Pipeline:** ' + os.environ['NOTE'] + '\n<!-- /qa-status -->'
pattern = re.compile(r'<!-- qa-status -->.*?<!-- /qa-status -->', re.S)
if pattern.search(body):
    body = pattern.sub(lambda m: block, body, count=1)
else:
    body = block + '\n\n' + body
open(path, 'w', encoding='utf-8').write(body)
PY
gh api -X PATCH "repos/$GITHUB_REPOSITORY/pulls/$pr" -F body=@"$tmp" > /dev/null
rm -f "$tmp"
echo "noted on #$pr"
