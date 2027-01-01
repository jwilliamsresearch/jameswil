#!/bin/bash
# Rebuild public/shared and copy it to the projects that are served from their own repositories.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/build-shared.py
rsync -a --delete public/shared/ ../GEON/docs/shared/
