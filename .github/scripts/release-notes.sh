#!/usr/bin/env bash
# Prints the release notes of a version, from CHANGELOG.md:
#   1. its own section ("## v0.1.42 - date"), if there is one;
#   2. else "## À venir", unless it is unchanged since the previous release;
#   3. else the commit titles since the previous release.
# Usage: release-notes.sh <tag> [previous tag]
set -euo pipefail

tag=$1
previous=${2:-}

# Body of the "## <name>" section read on stdin, without the blank lines around it
section() {
    awk -v name="$1" '
        /^## / { inside = ($0 == "## " name || index($0, "## " name " ") == 1); next }
        inside && (NF || started) { started = 1; if (NF) { printf "%s%s\n", blank, $0; blank = "" } else blank = blank "\n" }
    '
}

notes=""
if [ -f CHANGELOG.md ]; then
    notes=$(section "$tag" < CHANGELOG.md)
    if [ -z "$notes" ]; then
        notes=$(section "À venir" < CHANGELOG.md)
        if [ -n "$previous" ]; then
            released=$( (git show "$previous:CHANGELOG.md" 2>/dev/null || true) | section "À venir")
            if [ "$notes" = "$released" ]; then notes=""; fi
        fi
    fi
fi

if [ -n "$notes" ]; then
    printf '%s\n' "$notes"
else
    printf 'Modifications%s :\n\n' "${previous:+ depuis $previous}"
    git log --format='- %s' "${previous:+$previous..}HEAD"
fi
