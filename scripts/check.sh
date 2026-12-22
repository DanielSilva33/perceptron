#!/usr/bin/env bash
# The gate: every check of the site in one command. Prints each step's exit code and exits non-zero if any failed.
#
#   ULTRON_PLAYWRIGHT=<path to playwright> scripts/check.sh [--skip-npm-ci]
#
# --skip-npm-ci  reuse node_modules instead of a clean install
# The smoke test needs Playwright and Chrome; without them the gate fails, it does not skip.
set -uo pipefail

skip_ci=0
for a in "$@"; do
	case "$a" in
	--skip-npm-ci) skip_ci=1 ;;
	-h | --help)
		sed -n '2,7p' "$0"
		exit 0
		;;
	*)
		echo "check: unknown flag $a" >&2
		exit 2
		;;
	esac
done

cd "$(dirname "$0")/.." || exit 2

failed=()
step() {
	local name=$1
	shift
	echo "== $name"
	"$@"
	local rc=$?
	echo "== $name exit=$rc"
	((rc == 0)) || failed+=("$name")
}

# From nothing, so that a failed build leaves no old site for the smoke test to pass on.
build() { rm -rf dist && npm run --silent build; }

if ((skip_ci)); then
	echo "== npm-ci skipped"
else
	step npm-ci npm ci --no-audit --no-fund --loglevel=error
fi
step typecheck npm run --silent typecheck
step lint npm run --silent lint
step test npm run --silent test
step build build
step smoke npm run --silent smoke

if ((${#failed[@]})); then
	echo "check: FAILED ${failed[*]}"
	exit 1
fi
echo "check: ok"
