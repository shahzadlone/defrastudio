#!/usr/bin/env sh
set -eu

script_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
preview_port=${1:-4173}

exec python3 -m http.server "$preview_port" --directory "$script_dir"
