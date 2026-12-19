set -eu
out=$(mktemp -d)
node_modules/.bin/tsc --target es2022 --module commonjs --outDir "$out" --skipLibCheck combat.ts save.ts input.ts
node save.test.cjs "$out"
if test -f combat.test.cjs; then node combat.test.cjs "$out"; fi
node input.test.cjs "$out"
