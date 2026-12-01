#!/usr/bin/env bash
set -euo pipefail

SKIP_DRIFT=false
for arg in "$@"; do
  case "$arg" in
    --skip-drift)
      SKIP_DRIFT=true
      ;;
  esac
done

echo "🔍 [1/7] Checking tokens & protected brand guardrails..."
pnpm tokens:check

echo "🧱 [2/7] Building token artifacts..."
pnpm tokens:build

if [ "$SKIP_DRIFT" = false ]; then
  echo "🛡️  [3/7] Checking generated token artifacts for drift..."
  git diff --exit-code -- \
    tokens/tokens.json \
    src/styles/generated-tokens.css \
    src/styles/tailwind-theme.css \
    src/lib/generated-token-data.ts
else
  echo "⏭️  [3/7] Skipping drift check (--skip-drift)"
fi

echo "🎨 [4/7] Syncing brand assets..."
pnpm brand:sync

echo "🧹 [5/7] Running ESLint..."
pnpm lint

echo "🧪 [6/8] Running Vitest unit tests..."
pnpm test

echo "📦 [7/8] Building standalone library (dist/)..."
pnpm build:lib

echo "🏗️  [8/8] Running Next.js production build..."
pnpm build

echo "✅ All HAWK Design System validation gates passed!"
