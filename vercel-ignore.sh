
#!/bin/bash

# Skip deployment for documentation and license-only changes.

set -e

# The same commit again is a redeploy, for example after changing an environment variable.
if [ "${VERCEL_GIT_PREVIOUS_SHA:-}" = "$(git rev-parse HEAD)" ]; then
  echo "Redeploying the same commit. Proceeding with build."
  exit 1
fi

# Compare with the last deployment, not the last commit: one push can hold several commits.
# Build when there is no earlier deployment, or when it is missing from Vercel's shallow clone.
previous="${VERCEL_GIT_PREVIOUS_SHA:-}"
if [ -z "$previous" ] || ! git cat-file -e "$previous^{commit}" 2>/dev/null; then
  echo "No earlier deployment to compare with. Proceeding with build."
  exit 1
fi

if git diff --quiet "$previous" HEAD -- \
  . \
  ':(exclude)*.md' \
  ':(exclude)**/*.md' \
  ':(exclude)LICENSE' \
  ':(exclude)LICENSE-*' \
  ':(exclude)LICENSE.*' \
  ':(exclude)**/LICENSE' \
  ':(exclude)**/LICENSE-*' \
  ':(exclude)**/LICENSE.*' \
  ':(exclude).github/**' \
  ':(exclude)CONTRIBUTING*' \
  ':(exclude)CODE_OF_CONDUCT*' \
  ':(exclude)SECURITY*'; then

  echo "No application changes detected. Skipping build."
  exit 0
else
  echo "Application changes detected. Proceeding with build."
  exit 1
fi
