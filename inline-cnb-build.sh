#!/usr/bin/env bash
set -euo pipefail

echo "---> Workspace directory filter (CNB style)"

# remove all the files in the working directory that are not required for the build
find . -mindepth 1 -maxdepth 1 ! -name "Procfile" ! -name "project.toml" ! -name "src" ! -name "package.json" ! -name "yarn.lock" ! -name "tsconfig.json" ! -name "puppeteer.config.cjs" -print0 | xargs -0 rm -rf

# if the PROCFILE_CONTENT environment variable is set, write it to the Procfile
if [[ -n "${PROCFILE_CONTENT:-}" ]]; then
  echo "---> Writing Procfile content using PROCFILE_CONTENT=${PROCFILE_CONTENT}"
  echo -e "${PROCFILE_CONTENT}" > Procfile
  echo "---> Procfile content:"
  cat Procfile
fi