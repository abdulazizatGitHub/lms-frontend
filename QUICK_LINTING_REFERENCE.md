# Quick Linting Reference

## TL;DR

```bash
# Check everything
npm run lint          # Find linting issues
npm run type-check    # Find TypeScript errors
npm run format:check  # Find formatting issues

# Auto-fix what you can
npm run lint:fix      # Auto-fix linting issues
npm run format        # Auto-format code

# Git workflow (automatic)
git add .             # Stage files
git commit -m "..."   # lint-staged runs automatically
git push              # type-check runs automatically
```

## What Breaks Commits?

**Pre-commit hook fails if:**
- ESLint errors exist in staged files (after auto-fix attempt)
- Prettier can't auto-format files

**How to fix:**
1. `npm run lint:fix`
2. `npm run format`
3. `git add .` (stage fixed files)
4. `git commit -m "..."`

## What Blocks Pushes?

**Pre-push hook fails if:**
- TypeScript type errors exist

**How to fix:**
1. `npm run type-check` (see which file has errors)
2. Fix the code
3. `git push`

## Common Issues & Fixes

| Error | Fix |
|-------|-----|
| "unused variable" | Delete it or add `// eslint-disable-line` above |
| "Unexpected any" | Replace `any` with real type: `string`, `number`, `User`, etc. |
| "is not defined" | Add missing import |
| "never used" | Remove unused import |
| Formatting issues | Run `npm run format` |

## Before Pushing

```bash
npm run lint:fix      # Fix lint issues
npm run format        # Format code  
npm run type-check    # Check types
git add .
git commit -m "message"
git push
```

That's it! The hooks handle the rest.
