# Pre-Commit Hooks Configuration

## Overview

This project uses **Husky** to manage Git pre-commit and pre-push hooks, ensuring code quality before commits and preventing broken builds from being pushed.

## What Gets Checked

### 🔍 Pre-Commit Hook (Before `git commit`)

Runs automatically when you try to commit code:

1. **ESLint** — Fixes and validates JavaScript/TypeScript
2. **Prettier** — Auto-formats code
3. **Lint-Staged** — Only runs on staged files (efficient!)

**Command:** `npx lint-staged`

### 🚀 Pre-Push Hook (Before `git push`)

Runs automatically when you try to push to remote:

1. **Type Checking** — TypeScript type validation
2. **Build Verification** — Ensures the project builds successfully

**Commands:**
- `npm run type-check`
- `npm run build`

## Installation

Pre-commit hooks are already configured! Just make sure Husky is installed:

```bash
npm install
# Husky will initialize automatically via the "prepare" script
```

## Manual Hook Commands

You can run the checks manually anytime:

```bash
# Run pre-commit checks
npm run pre-commit
# or
npx lint-staged

# Run pre-push checks
npm run pre-push
# or
npm run type-check && npm run build

# Fix all linting issues
npm run lint:fix
npm run format

# Check without fixing
npm run lint
npm run format:check
npm run type-check
```

## Hooks Location

- **Pre-commit hook:** `.husky/pre-commit`
- **Pre-push hook:** `.husky/pre-push`

## Bypass Hooks (Use With Caution ⚠️)

If you absolutely need to bypass hooks (not recommended):

```bash
# Skip pre-commit hook
git commit --no-verify

# Skip pre-push hook
git push --no-verify
```

> **Note:** Bypassing hooks defeats their purpose. Only use in emergencies!

## Configuration Files

- **ESLint:** `eslint.config.mjs`
- **Prettier:** `.prettierrc`
- **Tailwind:** `tailwind.config.ts`
- **TypeScript:** `tsconfig.json`
- **Lint-Staged:** `package.json` (lint-staged section)

## Lint-Staged Configuration

Defined in `package.json`:

```json
"lint-staged": {
  "*.{ts,tsx,js,jsx}": [
    "eslint --fix",
    "prettier --write"
  ],
  "*.{json,css,md,mjs}": [
    "prettier --write"
  ]
}
```

## Troubleshooting

### Hook not running?
```bash
# Reinstall husky
npx husky install
```

### "Permission denied" on hooks?
```bash
# Make hooks executable
chmod +x .husky/pre-commit
chmod +x .husky/pre-push
```

### ESLint errors on commit?
```bash
# Fix automatically
npm run lint:fix

# Then stage and commit again
git add .
git commit -m "fix: resolve linting issues"
```

### Type errors on push?
```bash
# Check types
npm run type-check

# Fix errors in your code, then try push again
```

### Build fails on push?
```bash
# Test build locally
npm run build

# Fix errors, then try push again
```

## Current Hook Status

✅ **Enabled:**
- ESLint validation and auto-fix
- Prettier formatting
- TypeScript type checking
- Project build verification

## Next Steps

1. Make your code changes
2. Stage files: `git add .`
3. Commit: `git commit -m "..."`
   - Pre-commit hook runs automatically
4. Push: `git push`
   - Pre-push hook runs automatically

That's it! The hooks handle quality checks automatically. 🎉
