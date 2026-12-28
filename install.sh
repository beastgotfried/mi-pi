#!/usr/bin/env bash
set -Eeuo pipefail

REPO_URL="${MI_PI_REPO_URL:-https://github.com/beastgotfried/mi-pi.git}"
BRANCH="${MI_PI_BRANCH:-config/super-setup}"
PI_VERSION="${MI_PI_PI_VERSION:-1.10.0}"
TARGET="${MI_PI_DIR:-$HOME/.pi/mi-pi}"
ORIGINAL_MODELS=0
SKIP_PI_INSTALL=0
ROOT=""
TMP_DIR=""

log() {
  printf '==> %s\n' "$*"
}

fail() {
  printf 'error: %s\n' "$*" >&2
  exit 1
}

cleanup() {
  if [[ -n "$TMP_DIR" && -d "$TMP_DIR" ]]; then
    rm -rf -- "$TMP_DIR"
  fi
}
trap cleanup EXIT

usage() {
  cat <<'EOF'
Install Pi and the mi-pi profile in one command.

Usage:
  install.sh [--dir PATH] [--original-models] [--skip-pi-install]

Options:
  --dir PATH             Profile directory (default: ~/.pi/mi-pi)
  --original-models      Preserve the original provider and role model IDs
  --skip-pi-install      Do not install or check the Pi CLI
  -h, --help             Show this help

Environment:
  MI_PI_DIR              Same as --dir
  MI_PI_REPO_URL         Git repository URL (default: GitHub mi-pi)
  MI_PI_BRANCH           Git branch (default: config/super-setup)
  MI_PI_PI_VERSION       Pi version installed when pi is missing (default: 1.10.0)
EOF
}

while (($#)); do
  case "$1" in
    --dir)
      [[ $# -ge 2 ]] || fail "--dir needs a path"
      TARGET="$2"
      shift 2
      ;;
    --dir=*)
      TARGET="${1#--dir=}"
      shift
      ;;
    --original-models)
      ORIGINAL_MODELS=1
      shift
      ;;
    --skip-pi-install)
      SKIP_PI_INSTALL=1
      shift
      ;;
    --branch)
      [[ $# -ge 2 ]] || fail "--branch needs a name"
      BRANCH="$2"
      shift 2
      ;;
    --repo)
      [[ $# -ge 2 ]] || fail "--repo needs a URL"
      REPO_URL="$2"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      fail "unknown argument: $1 (use --help)"
      ;;
  esac
done

if ! command -v python3 >/dev/null 2>&1; then
  fail "python3 is required (Python 3.10 or newer)"
fi
python3 -c 'import sys; raise SystemExit(0 if sys.version_info >= (3, 10) else 1)' \
  || fail "Python 3.10 or newer is required"

if ! command -v npm >/dev/null 2>&1; then
  fail "npm is required (install Node.js 22.19.0 or newer and npm)"
fi

SCRIPT_DIR=""
if [[ -n "${BASH_SOURCE[0]:-}" && -f "${BASH_SOURCE[0]}" ]]; then
  SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
fi
if [[ -n "$SCRIPT_DIR" && -f "$SCRIPT_DIR/config/install.py" && -f "$SCRIPT_DIR/config/validate.py" ]]; then
  ROOT="$SCRIPT_DIR"
else
  command -v git >/dev/null 2>&1 || fail "git is required when install.sh is not run from a checkout"
  TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/mi-pi.XXXXXX")"
  log "Fetching mi-pi from $REPO_URL ($BRANCH)"
  git clone --quiet --depth 1 --branch "$BRANCH" "$REPO_URL" "$TMP_DIR/repo" \
    || fail "Could not clone $REPO_URL ($BRANCH)"
  ROOT="$TMP_DIR/repo"
fi

if [[ "$SKIP_PI_INSTALL" -eq 0 ]]; then
  if ! command -v node >/dev/null 2>&1; then
    fail "Node.js 22.19.0 or newer is required to install Pi"
  fi
  node -e 'const [a,b,p]=process.versions.node.split(".").map(Number); process.exit(a>22 || (a===22 && (b>19 || (b===19 && p>=0))) ? 0 : 1)' \
    || fail "Node.js 22.19.0 or newer is required (found $(node --version))"
  if ! command -v pi >/dev/null 2>&1; then
    log "Installing Pi $PI_VERSION"
    npm install --global --ignore-scripts --no-audit --no-fund "@earendil-works/pi-coding-agent@$PI_VERSION" \
      || fail "Pi installation failed; install it manually with: npm install -g --ignore-scripts @earendil-works/pi-coding-agent@$PI_VERSION"
  fi
  if ! command -v pi >/dev/null 2>&1; then
    NPM_PREFIX="$(npm prefix --global 2>/dev/null || true)"
    if [[ -n "$NPM_PREFIX" && -x "$NPM_PREFIX/bin/pi" ]]; then
      export PATH="$NPM_PREFIX/bin:$PATH"
    fi
  fi
  command -v pi >/dev/null 2>&1 || fail "Pi is installed but 'pi' is not on PATH; add $(npm prefix --global)/bin to PATH"
  log "Using Pi $(pi --version)"
fi

log "Validating the mi-pi profile"
python3 "$ROOT/config/validate.py"

INSTALL_ARGS=(--dir "$TARGET")
if [[ "$ORIGINAL_MODELS" -eq 1 ]]; then
  INSTALL_ARGS+=(--original-models)
fi
log "Installing the profile into $TARGET"
python3 "$ROOT/config/install.py" "${INSTALL_ARGS[@]}"

cat <<EOF

Installed Pi profile: $TARGET

Start Pi from your project directory:
  PI_CODING_AGENT_DIR="$TARGET" pi

Then connect your provider and verify the profile:
  /login
  /model
  /main-workflow status
  /goal status

The default install does not copy credentials, MCP connections, sessions, or trust decisions.
EOF
