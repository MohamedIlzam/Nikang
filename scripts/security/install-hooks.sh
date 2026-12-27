#!/usr/bin/env bash
set -euo pipefail

FORCE=0
SKIP_INSTALL=0
for arg in "$@"; do
  case "$arg" in
    --force) FORCE=1 ;;
    --skip-install) SKIP_INSTALL=1 ;;
    *) echo "Unknown argument: $arg" >&2; exit 2 ;;
  esac
done

REPO_ROOT="$(git rev-parse --show-toplevel)"
CURRENT_HOOKS_PATH="$(git config --get core.hooksPath || true)"

if [ -n "$CURRENT_HOOKS_PATH" ] && [ "$CURRENT_HOOKS_PATH" != ".githooks" ] && [ "$FORCE" -ne 1 ]; then
  echo "WARNING: core.hooksPath is already set to '$CURRENT_HOOKS_PATH'." >&2
  echo "Refusing to overwrite it automatically. Re-run with --force to switch to .githooks." >&2
  exit 1
fi

chmod +x "$REPO_ROOT/.githooks/pre-commit" "$REPO_ROOT/.githooks/pre-push"

if [ "$SKIP_INSTALL" -ne 1 ]; then
  echo "Ensuring pinned Gitleaks binary is installed..."
  node "$REPO_ROOT/scripts/security/run-gitleaks.mjs" --install
fi

git config --local core.hooksPath .githooks
echo "Configured git core.hooksPath=.githooks (local repo config)."
echo "Hooks active: .githooks/pre-commit, .githooks/pre-push"
