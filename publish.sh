#!/bin/bash
# Publishes the website to GitHub Pages.
# Run it with:  npm run deploy
# (optionally with a note about what changed:  npm run deploy -- "Added a new post")
set -e
cd "$(dirname "$0")"

MESSAGE="${1:-Update website}"
REMOTE="$(git remote get-url origin)"
NAME="$(git config user.name)"
EMAIL="$(git config user.email)"

echo "1/3  Building the site..."
rm -rf _site
npx eleventy --quiet
touch _site/.nojekyll   # tells GitHub to serve the files exactly as they are

echo "2/3  Saving your source files to GitHub (main branch)..."
git add -A
git commit -q -m "$MESSAGE" || echo "     (no changes to save)"
git push -q origin main

echo "3/3  Uploading the finished site (gh-pages branch)..."
cd _site
git init -q -b gh-pages
git add -A
git -c user.name="$NAME" -c user.email="$EMAIL" commit -q -m "$MESSAGE"
git push -q -f "$REMOTE" gh-pages
rm -rf .git

echo "Done! Your site will update in about a minute."
