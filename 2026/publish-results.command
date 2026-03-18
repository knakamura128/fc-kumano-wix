#!/bin/zsh

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
python3 "$SCRIPT_DIR/scripts/publish_results.py"

echo
echo "Enterキーで終了します"
read
