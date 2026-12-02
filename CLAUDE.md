# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is the frontend for **Biblioteka Zosi** / "MamaLibrary" — a library/book-lending management app (books, categories, places/shelves, readers, borrowings, admin login). It's a Create React App (React 16 + react-router-dom v6 + Material-UI + react-bootstrap) and is normally checked out as a sibling of its backend counterpart, `MamaWebsiteAPI` (`koalabzium/MamaWebsiteAPI`, a separate git repo/remote) — the two are developed together but versioned independently.

## Development workflow

Keep it simple and use as few branches as possible:

- **One branch per working session** (per repo), even when the session covers several unrelated changes. Don't create a separate branch per feature or fix; keep adding commits to the session's branch.
- Branch from an up-to-date `master`. If the session already has a branch in that repo, use it rather than starting another.
- One PR per session branch into `master`. Merging to `master` auto-deploys to staging; production is a separate `master` → `production` PR.
- Delete the branch once it's merged.

## Commands

- `npm start` — dev server on http://localhost:3000
- `npm run build` — production build to `build/`
- `npm test` — CRA/Jest test runner (interactive watch mode); e.g. `npm test -- --testPathPattern=App` for a single file, or run non-interactively with `CI=true npm test`
- `npm run deploy` — builds and publishes `build/` to GitHub Pages (`gh-pages -d build`)
- `npm run format` — format everything with Prettier (config in `.prettierrc.json`); `npm run format:check` only checks. The `Check formatting` workflow runs the check on every PR, so run `npm run format` before committing.

CI deploys (GitHub Actions, `.github/workflows/`): every push to `master` (i.e. every merged PR) deploys to Firebase Hosting staging (https://mamusialibrary-staging.web.app, against the staging API). To preview a branch on staging before merging, run the workflow manually: `gh workflow run deploy-staging.yml --ref <branch>`. Pushing to `production` builds against the prod API and publishes to GitHub Pages after approval in the `production` GitHub Environment.

Env config: `.env.development` and `.env.production` set `REACT_APP_API_URL`, the base URL of the deployed backend (europe-west1 Cloud Function). CRA injects it at build time — after changing it you must restart `npm start` / rebuild.

## Architecture

CRA app using only function components and hooks, with the new JSX transform (no `import React` needed for JSX). Routing is `react-router-dom` v6 (`App.js`), with routes for `/books`, `/books/add`, `/books/:id/edit`, `/books/:id/borrow`, `/admin` (+ `/admin/borrowings`), and a catch-all `/not-found`.

- `src/services/*.js` — one file per backend resource (`bookService.js`, `borrowingService.js`, `categoryService.js`, `placeService.js`, `readerService.js`, `loginService.js`), each a thin `axios` wrapper around `${REACT_APP_API_URL}<resource>/...`, plus `authHeaders.js`, `sessionExpiry.js` and `passwordResetService.js`/`userService.js`. This is the only place API URLs/paths are constructed — components call these functions rather than using `axios` directly.
- **Auth and roles.** `hooks/useAuth.js` exposes `isLoggedIn`, `role` and `isAdmin`. `role` is decoded from the JWT payload and is only a UI hint as of the last login; the API enforces the real role from the database. Admin-only UI (book editing, borrowing, the admin tabs) checks `isAdmin`, not `isLoggedIn`. Stored tokens without `sub` (from before roles) are discarded. `adminPanel.jsx` is also the login page and fetches `/users/me`; readers only get the "Moje konto" (change password) section, admins also get "Użytkownicy" (`manageUsers.jsx`: create accounts, promote/demote). Password reset: `/forgot-password` and `/reset-password/:token` (the API's reset email links to the latter, so keep that route stable).
- **Auth token** is stored in `localStorage` under `token` (set by whatever calls `loginService.login`) and attached as `Authorization: Bearer <token>` by passing `headers: authHeaders()` (`services/authHeaders.js`) on every authenticated service call. There's no request interceptor, so new authenticated endpoints need to pass it too. The one axios interceptor (`services/sessionExpiry.js`, installed in `index.js`) only handles responses: a 401 on a request that carried a token clears it and makes every `useAuth()` show the login form. The API sends 401 for "not logged in" and 403 for "logged in but lacks the role" — only 401 logs out.
- `src/components/` holds screens and widgets flat (not nested by feature) plus two subfolders: `common/` for shared pieces (`input.jsx`, `pagination.jsx`, `bookCover.jsx`, `confirmAction.js`, `filterDropdown.jsx`, and `managedListCard.jsx`, the editable list behind the categories/places/readers admin tabs, driven by `hooks/useManagedList.js`) and `bookDetails/` for book-detail-specific pieces.
- `src/utils/` — small helpers: `dates.js`, `passwords.js`, `sort.js` (name comparators).
