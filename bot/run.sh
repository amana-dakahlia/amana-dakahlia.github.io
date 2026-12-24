# بيشتغل على GitHub: ينشر القواعد، ويحدّث الموقع، ويبعت الإشعارات
set -e
R="repos/$GITHUB_REPOSITORY"
rm -f ./*.zip cloud.js.js
touch .nojekyll
node bot/run.js rules || true
git add -A
if ! git diff --cached --quiet; then
  git config user.name amana
  git config user.email amana@users.noreply.github.com
  git commit -qm "تحديث البرنامج"
  git push -q
  gh api -X POST "$R/pages/builds" >/dev/null
  echo "::notice::الموقع بيتحدّث، وهيبقى جاهز في دقيقتين."
fi
if [ "$GITHUB_EVENT_NAME" = schedule ]; then
  gh api -X PUT "$R/actions/workflows/deploy.yml/enable" >/dev/null || true
  node bot/run.js notify || true
else
  node bot/run.js notify
fi
