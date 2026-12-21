#!/usr/bin/env bash
# One-time setup. Subsequent pushes to main deploy through GitHub Actions.
set -euo pipefail
cd "$(dirname "$0")"

repo=noa16-06/portfolio
site=https://noa16-06.github.io/portfolio/
login=$(gh api user --jq .login)
if [[ "$login" != noa16-06 ]]; then
  echo "Switch gh to the noa16-06 account before publishing." >&2
  exit 1
fi

if git rev-parse --verify HEAD >/dev/null 2>&1 || git remote get-url origin >/dev/null 2>&1; then
  echo "This first-publish script requires a project without Git history or an origin." >&2
  exit 1
fi

git init -b main
git add .gitignore AGENTS.md app public next.config.mjs package.json package-lock.json publish.sh
git commit -m "Add interactive Next.js portfolio and 3D gallery"
gh repo create "$repo" --public --source . --remote origin --push --homepage "$site"

# Enable Pages before the first push containing the deployment workflow.
gh api --method POST "repos/$repo/pages" -f build_type=workflow --silent
git add .github/workflows/pages.yml
git commit -m "Deploy the portfolio to GitHub Pages on pushes to main"
git push -u origin main
echo "Track deployment at https://github.com/$repo/actions"
echo "Site URL after deployment: $site"
