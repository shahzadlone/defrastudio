#!/usr/bin/env bash

set -euo pipefail

defra_gui_script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
defra_gui_repo_root="$(cd -- "$defra_gui_script_dir/.." && pwd)"
defra_gui_port="${DEFRA_GUI_PORT:-4173}"

cd "$defra_gui_repo_root"

echo "Defra Studio visual brief: http://127.0.0.1:${defra_gui_port}/defra_gui_visual/"
exec python3 -m http.server "$defra_gui_port" --bind 127.0.0.1
