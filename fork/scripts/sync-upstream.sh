#!/usr/bin/env bash
# Merge the latest bluesky-social/social-app main into the fork branch, then
# run the checks that cover the fork's changes.
#
#   fork/scripts/sync-upstream.sh            merge upstream/main
#   fork/scripts/sync-upstream.sh --build    ...and rebuild the APK afterwards
#
# Merging (not rebasing) keeps the fork's history stable for anyone who
# already pulled it. On a conflict the script stops; fix, `git commit`, rerun.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

UPSTREAM_URL="https://github.com/bluesky-social/social-app.git"
if ! git remote get-url upstream >/dev/null 2>&1; then
  git remote add upstream "$UPSTREAM_URL"
fi

if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
  echo "Working tree has uncommitted changes; commit or stash first." >&2
  exit 1
fi

git fetch upstream main
BEFORE="$(git rev-parse HEAD)"
if ! git merge --no-edit upstream/main; then
  echo
  echo "Merge conflict. Files touched by the fork that may need attention:"
  git diff --name-only --diff-filter=U
  echo
  echo "Fork hooks are marked with '// fork' comments; see fork/FORK_CHANGES.md."
  exit 1
fi

if [[ "$BEFORE" == "$(git rev-parse HEAD)" ]]; then
  echo "Already up to date with upstream."
fi

pnpm install --frozen-lockfile
pnpm intl:compile
npx tsc --project ./tsconfig.check.web.json
npx tsc --project ./tsconfig.check.android.json
NODE_ENV=test npx jest --forceExit src/fork src/state/queries src/lib/api/feed src/lib/routes
node --test fork/firefox-extension/test/*.test.mjs

if [[ "${1:-}" == "--build" ]]; then
  "$ROOT/fork/scripts/build-apk.sh"
fi
echo "Sync done. Push with: git push origin HEAD"
