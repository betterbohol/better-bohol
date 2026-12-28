
#!/bin/bash

# Skip deployment for documentation and license-only changes.

set -e

if git diff --quiet HEAD^ HEAD -- \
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
