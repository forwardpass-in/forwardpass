#!/usr/bin/env bash
set -euo pipefail

MSG="latest changes"
DO_FORMAT=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    -m)
      if [[ $# -lt 2 || -z "${2:-}" ]]; then
        echo "Error: -m requires a commit message." >&2
        exit 1
      fi
      MSG="$2"
      shift 2
      ;;
    --format)
      DO_FORMAT=true
      shift
      ;;
    -h|--help)
      echo "Usage: ./push_git.sh [-m \"commit message\"] [--format]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      echo "Usage: ./push_git.sh [-m \"commit message\"] [--format]" >&2
      exit 1
      ;;
  esac
done

# 1. djlint (HTML formatter & linter)
if ! command -v djlint >/dev/null 2>&1; then
  echo "Error: djlint is not installed. Run: pip install djlint" >&2
  exit 1
fi

if [[ "$DO_FORMAT" == "true" ]]; then
  echo "==> Formatting HTML with djlint (pyproject.toml)..."
  djlint . --configuration pyproject.toml --reformat --quiet || true
fi

echo "==> Checking HTML with djlint (pyproject.toml)..."
djlint . --configuration pyproject.toml --lint --check

# 1b. Optional Python checks (if any tracked .py files exist outside data/)
py_files=$(find . -maxdepth 3 -name "*.py" -not -path "./data/*" -not -path "./.git/*" -not -path "./_site/*" || true)
if [[ -n "$py_files" ]] && command -v ruff >/dev/null 2>&1; then
  echo "==> Checking Python files with ruff (pyproject.toml)..."
  ruff check --config pyproject.toml $py_files
fi

# 2. JS syntax check (node --check)
if command -v node >/dev/null 2>&1; then
  echo "==> Checking JavaScript syntax..."
  for js_file in js/*.js; do
    node --check "$js_file"
  done
else
  echo "Warning: node not found; skipping JS syntax check." >&2
fi

# 3. CSS & local HTML asset check
echo "==> Checking CSS & local asset links..."
python3 - <<'PY'
import pathlib, re, sys

errors = []

for css_path in sorted(pathlib.Path("css").glob("*.css")):
    text = css_path.read_text(encoding="utf-8")
    # Strip block comments before counting braces
    stripped = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    if text.count("/*") != text.count("*/"):
        errors.append(f"{css_path}: unclosed CSS comment")
    depth = 0
    for ch in stripped:
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth < 0:
                errors.append(f"{css_path}: unmatched closing '}}'")
                break
    if depth > 0:
        errors.append(f"{css_path}: {depth} unclosed '{{' brace(s)")

for html_path in sorted(pathlib.Path(".").glob("*.html")):
    text = html_path.read_text(encoding="utf-8")
    for ref in re.findall(r'(?:src|href)="(?!https?://|mailto:|javascript:|#)([^"]+)"', text):
        p = ref.split("?")[0]
        if p and not pathlib.Path(p).exists():
            errors.append(f"{html_path}: missing local asset '{p}'")

if errors:
    print("Frontend checks failed:", file=sys.stderr)
    for err in errors:
        print(f"  - {err}", file=sys.stderr)
    sys.exit(1)

print("CSS & asset checks passed.")
PY

echo "==> All checks passed!"

# 4. Commit and push
git add -A

if git diff --cached --quiet; then
  echo "==> Nothing new to commit."
  exit 0
fi

git commit -m "$MSG"
echo "==> Pushing to remote..."
git push
echo "==> Done!"
