#!/usr/bin/env bash
# Disable every upstream GitHub Actions workflow in YOUR copy of the repo, so
# Bluesky's deploy/release/nightly jobs never run (they would fail without
# Bluesky's secrets anyway). Only workflows named fork-*.yml stay enabled.
# Re-run after a sync if upstream added new workflows. Needs `gh auth login`.
set -euo pipefail
gh workflow list --all --json path,state --jq '.[] | "\(.path) \(.state)"' |
  while read -r path state; do
    name="$(basename "$path")"
    if [[ "$name" == fork-* ]]; then
      [[ "$state" == active ]] || gh workflow enable "$name"
      echo "keep    $name"
    elif [[ "$state" == active ]]; then
      gh workflow disable "$name"
      echo "disable $name"
    fi
  done
