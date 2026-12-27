# Khazana

A mobile-first 3D treasure hunt on real streets. See `CLAUDE.md` for
architecture rules and current phase, and `khazana-game-rules.html` for the
original game-rules reference (not run, not edited).

## Develop

```
npm install
npm run dev
```

## Test

```
npm run typecheck
npm run lint
npm test          # unit tests (Vitest)
npm run test:e2e  # Playwright
npm run build
```

## Deploy

Deployment steps (GitHub + Vercel) will be written in Phase 6. Nothing is
deployed or pushed without being asked first.
