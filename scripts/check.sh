#!/usr/bin/env bash
# The gate: every check of the site in one command. Prints each step's exit code and exits non-zero if any failed.
#
#   ULTRON_PLAYWRIGHT=<path to playwright> scripts/check.sh [--skip-npm-ci]
#
# --skip-npm-ci  reuse node_modules instead of a clean install
# The parts and the two smoke steps need Playwright and Chrome; without them the gate fails, it does not skip. PERCEPTRON_CHROME (a Chrome
# to run) and PORT (for the site under test) are read by them; the default is this machine's Chrome and a free port.
set -uo pipefail

skip_ci=0
for a in "$@"; do
	case "$a" in
	--skip-npm-ci) skip_ci=1 ;;
	-h | --help)
		sed -n '2,8p' "$0"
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

# The commit, and whether the files are the commit's: a green gate says nothing about a commit with other files.
tree() {
	local sha changes
	if sha=$(git rev-parse --short=12 HEAD 2>/dev/null) && changes=$(git status --porcelain 2>/dev/null); then
		echo "$sha${changes:+ + uncommitted changes}"
	else
		echo "unknown commit"
	fi
}

# From nothing, so that a failed build leaves no old site for the smoke test to pass on.
build() { rm -rf dist && npm run --silent build; }

# The same build in a folder with only what the Dockerfile copies must give the same site, byte for byte. If not, the
# build reads a file that `docker compose up --build` would not have. Needs no Docker.
docker_context() {
	local box rc
	box=$(mktemp -d) && box=$(cd "$box" && pwd -P) || return 1
	node scripts/docker-context.mjs "$box" &&
		mkdir "$box/node_modules" && ln -s "$PWD"/node_modules/* "$PWD/node_modules/.bin" "$box/node_modules/" &&
		(cd "$box" && npm run --silent build -- --logLevel warn) &&
		diff -rq "$box/dist" dist
	rc=$?
	rm -rf "$box"
	((rc == 0)) || echo "docker-context: the build needs a file that the Dockerfile does not copy or .dockerignore keeps out" >&2
	return $rc
}

checked=$(tree)
if ((skip_ci)); then
	checked+=", npm-ci skipped"
	echo "== npm-ci skipped"
else
	step npm-ci npm ci --no-audit --no-fund --loglevel=error
fi
step typecheck npm run --silent typecheck
step lint npm run --silent lint
step test npm run --silent test
step build build
step docker-context docker_context
step parts npm run --silent parts
# This site, not one that a SMOKE_URL left in the environment points at.
step smoke env -u SMOKE_URL -u SMOKE_WALK npm run --silent smoke
# The walk the public address gets, here against the same build, with its requests counted.
step smoke-light npm run --silent smoke-light

if ((${#failed[@]})); then
	echo "check: FAILED ${failed[*]} ($checked)"
	exit 1
fi
echo "check: ok ($checked)"
