This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Weekly Task workflow (team rules)

This repo is a course project. Each week's slides are in `Weekly Task/week<N>.pdf` (image-only PDFs: read them page by page), and each finished week is written up in `Weekly Task/Weekly Task.md`. The team's rules, also in `README.md` → "Aturan kerja tim":

- **One week at a time.** Work only on the week the user names. Do not start week N+1 while week N is not committed yet: check `git status` / `git log`, and if week N's changes are still uncommitted, tell the user to commit and push them first. Never mix two weeks in one change.
- **Commits are manual — never commit for the user.** Do not run `git commit`, `git push`, `git tag`, `gh pr create`, or anything else that creates commits or pushes, even when asked. When a week is done, say it is ready to commit and suggest the commands (`git add -A`, `git commit -m "week <N>: <summary>"`, `git push`) for the user to run themselves.
- **Updating `Weekly Task/Weekly Task.md` is mandatory for every finished week.** A week is not done, and not ready to commit, until it is updated. In Indonesian, add a `## Week <N> — <title>` section before "Ringkasan" with: how the process works, Task 1, Task 2, Task 3 (what was done, with `file:line` references), "Cara mendemokan" (which parts of the app to show, in order) and answers to the slide's demo questions. Also add the week's row to the "Ringkasan: modul → fitur Creativo" table, and update the test count under "Cara menjalankan" when tests were added. Re-check every `file:line` reference against the final code.
- **Before saying a week is done:** run `npx tsc --noEmit`, `npx expo lint` and `npm test`, and confirm `Weekly Task.md` was updated as above.
- **Folder path:** `jest-expo` and the ESLint TypeScript resolver break when the project path contains parentheses (e.g. `CREATIVO (Pem. Mobile)`): test suites fail to start and every `@/` import is reported unresolved. If you see that, run the checks from a copy or clone at a plain path instead of changing code.
