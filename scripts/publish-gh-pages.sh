#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REPO_NAME="${REPO_NAME:-portfolio-editor}"
VISIBILITY="${VISIBILITY:-public}"

echo "==> Checking GitHub auth"
if ! gh auth status -h github.com >/dev/null 2>&1; then
	echo "GitHub CLI is not authenticated. Starting login…"
	gh auth login -h github.com -p https -w
fi

OWNER="$(gh api user -q .login)"
echo "Logged in as: $OWNER"

if ! git remote get-url origin >/dev/null 2>&1; then
	echo "==> Creating github.com/$OWNER/$REPO_NAME ($VISIBILITY) and pushing main"
	gh repo create "$REPO_NAME" \
		"--${VISIBILITY}" \
		--source=. \
		--remote=origin \
		--push
else
	echo "==> Remote origin already set: $(git remote get-url origin)"
	git push -u origin HEAD:main
fi

echo "==> Enabling GitHub Pages (GitHub Actions source)"
if gh api "repos/$OWNER/$REPO_NAME/pages" >/dev/null 2>&1; then
	echo "Pages already configured."
else
	gh api "repos/$OWNER/$REPO_NAME/pages" \
		-X POST \
		-H "Accept: application/vnd.github+json" \
		-f build_type=workflow \
		|| echo "If this fails, open https://github.com/$OWNER/$REPO_NAME/settings/pages and set Source → GitHub Actions."
fi

echo "==> Waiting for deploy workflow"
gh run watch --repo "$OWNER/$REPO_NAME" --exit-status || true

PAGES_URL="$(gh api "repos/$OWNER/$REPO_NAME/pages" -q .html_url 2>/dev/null || true)"
if [[ -n "${PAGES_URL:-}" ]]; then
	echo "Live: $PAGES_URL"
else
	echo "Check Actions + Pages: https://github.com/$OWNER/$REPO_NAME/actions"
	echo "Expected site: https://$OWNER.github.io/$REPO_NAME/"
fi
