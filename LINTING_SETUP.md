# Frontend-Next Linting & Formatting Setup

## ✅ What's Installed

### Packages
- **Prettier** (^3.8.1) — Code formatting
- **ESLint** (^9) — Code linting  
- **eslint-config-prettier** (^10.1.8) — Disables ESLint rules that conflict with Prettier
- **Husky** (^9.1.7) — Git hooks
- **lint-staged** (^16.4.0) — Run checks only on staged files
- **TypeScript** (5.9.3) — Type checking

### Configuration Files
- `.prettierrc` — Prettier configuration (100 char line length, single quotes, etc.)
- `.prettierignore` — Files to exclude from formatting
- `eslint.config.mjs` — ESLint flat config with TypeScript support
- `.husky/` — Git hooks directory
  - `pre-commit` — Runs lint-staged on staged files
  - `pre-push` — Runs TypeScript type checking

---

## 🎯 Available Commands

### Linting
```bash
npm run lint           # Check for linting errors
npm run lint:fix      # Auto-fix fixable linting errors
```

### Formatting
```bash
npm run format        # Format all files with Prettier
npm run format:check  # Check if files need formatting (doesn't modify)
```

### Type Checking
```bash
npm run type-check    # Run TypeScript type checking (no build)
```

---

## 🔄 How Git Hooks Work

### On Every Commit (`pre-commit`)
```bash
npx lint-staged
```
Runs:
- **ESLint auto-fix** on staged `.ts`, `.tsx`, `.js`, `.jsx` files
- **Prettier format** on staged `.ts`, `.tsx`, `.js`, `.jsx` files
- **Prettier format** on staged `.json`, `.css`, `.md`, `.mjs` files

If checks fail, commit is blocked. Fix errors and try again.

### On Every Push (`pre-push`)
```bash
npm run type-check
```
- Runs full TypeScript type checking
- Blocks push if type errors exist

---

## 📊 Current Status

### Linting Results
- **50 ESLint errors found** (mostly unused variables and `any` types)
- These should be fixed manually for production quality
- Common issues:
  - Unused imports and variables
  - `any` types (should use specific types instead)
  - Undefined variables (missing imports)

### Formatting Results  
- **70+ files formatted** by Prettier
- All files now follow consistent formatting rules

### Type Checking
- ✅ TypeScript compiles successfully (no errors)

---

## 🚀 Next Steps

1. **Fix ESLint errors** (50 issues to resolve):
   - Remove unused imports/variables
   - Replace `any` types with proper types
   - Fix typos in variable names

2. **Example fixes:**
   ```jsx
   // ❌ Bad
   const [data, setData] = useState();  // unused
   const { error } = fetchData();       // unused variable
   const result: any = someFunc();      // no type
   
   // ✅ Good
   const [data, setData] = useState(null);
   const { error } = fetchData(); // Remove if not needed
   const result: ApiResponse = someFunc();
   ```

3. **Run before committing:**
   ```bash
   npm run lint:fix    # Auto-fix what can be fixed
   npm run format      # Format code
   npm run type-check  # Verify types
   ```

---

## 📝 Configuration Details

### ESLint Rules
- Extends TypeScript recommended rules
- Disables `react/react-in-jsx-scope` (Next.js doesn't need it)
- Browser and Node.js globals configured (console, window, process, etc.)

### Prettier Rules
- Semi-colons: `true`
- Single quotes: `true`
- Print width: 100 characters
- Trailing comma: `es5`
- Tab width: 2 spaces

### Ignored Paths
- `.next/` — Next.js build output
- `node_modules/`
- `build/`, `out/`, `public/`
- `.husky/` — Git hooks directory
- `*.lock` — Dependency lock files

---

## ⚠️ Notes

### Deprecation Warnings
Some warnings appear during `npm install` (glob, inflight, whatwg-encoding). These are from transitive dependencies and don't affect functionality. They can be ignored — the packages are still secure.

### Windows Git Hooks
Husky scripts use Unix shell syntax. They work on Windows with Git Bash, WSL, or Windows native bash.

### Lint-Staged Performance
Lint-staged only checks staged files, making pre-commit checks fast (not 806 packages every time).

---

## 🔍 Troubleshooting

### "pre-commit hook failed"
- Fix linting errors with `npm run lint:fix`
- Format with `npm run format`
- Stage fixed files and try committing again

### "pre-push blocked"
- Run `npm run type-check` to see errors
- Fix TypeScript issues in your code
- Push again

### Bypass hooks (not recommended)
```bash
git commit --no-verify    # Skip pre-commit
git push --no-verify      # Skip pre-push
```

---

**Last Updated:** April 8, 2026
**Setup Status:** ✅ Complete
