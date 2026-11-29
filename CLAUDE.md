# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Almoxarifado (warehouse/inventory) mobile app for IF Sul de Minas, built with Expo SDK 57 / React Native 0.86 / React 19 in plain JavaScript (no TypeScript). UI text is in Brazilian Portuguese. The backend is Firebase (Auth + Firestore, Spark plan, no Cloud Functions), accessed directly from the app with the Firebase JS SDK (works in Expo Go).

`AGENTS.md` requires reading the versioned Expo docs (https://docs.expo.dev/versions/v57.0.0/) before writing code, since SDK 57 APIs differ from older versions. The package manager is pnpm.

## Commands

- `pnpm start` — start the Expo dev server (use `pnpm start -c` after editing `.env.local`; `EXPO_PUBLIC_*` vars are inlined at bundle time)
- `pnpm android` / `pnpm ios` / `pnpm web` — start targeting a platform
- `pnpm deploy:firestore` — publish `firestore.rules` and `firestore.indexes.json` (needs `firebase-tools` login; runs via `pnpm dlx`)
- `pnpm emulators` — Firebase Auth/Firestore emulators (needs Java); set `EXPO_PUBLIC_USE_EMULATOR=true` (and `EXPO_PUBLIC_EMULATOR_HOST` for Android emulator/physical device) to point the app at them
- `pnpm seed --yes` — import sample categories/items/movements and ensure the admin user (see `scripts/seed.js` header for the required `GOOGLE_APPLICATION_CREDENTIALS`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`)

There is no test runner, linter, or build script configured; automated tests were intentionally skipped. A quick compile check is `./node_modules/.bin/expo export --platform android --output-dir <tmp>`.

### Firebase setup (new environment)

1. Create a Firebase project, register a **Web** app, copy `.env.example` to `.env.local` and fill the `EXPO_PUBLIC_FIREBASE_*` values (never commit `.env.local` or service-account keys).
2. Enable Authentication → Email/Password; create Firestore (production mode).
3. Set the project id in `.firebaserc`, then `pnpm deploy:firestore`. The composite indexes in `firestore.indexes.json` are required by the History/Item queries.
4. Create the first admin: either `pnpm seed --yes`, or manually (Auth user + Firestore doc `users/{uid}` with `papel: "admin"`, `ativo: true` as boolean). The Rules deny everyone without an active `users/{uid}` doc, so this step is mandatory.

## Architecture

- `index.js` registers `App.js`, which wraps everything in `AuthProvider` and picks the root Stack screens from auth state: `Login` (signed out) → `SemAcesso` (signed in but no/inactive `users/{uid}` profile) → `Main` tabs + detail/admin screens. `Main` is a bottom-tab navigator (Dashboard, Itens, Entrada, Saida, Historico, Perfil; React Navigation 7). Tab icons are emoji `Text`, not an icon library. Header/tint color `#1E90FF` is set in `App.js`. `App.js` also starts `escutarNovosAlertas` once the user has access.
- `src/context/AuthContext.js` — `useAuth()` exposes `usuario` (Firebase user), `perfil` (`users/{uid}` doc), `papel`, `isAdmin`, `temAcesso`, `carregando`, `sair`. Roles are `admin` and `almoxarife`; admin-only UI (new/edit item, user management) is gated by `isAdmin` but the real enforcement is in the Rules.
- `src/services/` — the only layer that talks to Firebase (`firebase.js` initializes app/auth/db and optionally connects emulators; `auth`, `itens`, `movimentacoes`, `dashboard`, `notificacoes`; `doc.js` has snapshot→object helpers and `ErroNegocio`/`mensagemErro`). Screens never import `firebase/*` directly. List/detail data uses `onSnapshot` via `observar*` functions consumed with the `useObservado(assinar, deps)` hook (`src/hooks`).
- **Stock integrity model** (spans `firestore.rules`, `movimentacoes.js`, `itens.js`): item balance only changes through `registrarMovimentacao`, a Firestore transaction that updates the item, creates the immutable `movimentacoes` doc and, when the item just crossed its minimum, an `alertas` doc. The Rules enforce this: a non-admin item update must change only `quantidade/estoqueBaixo/atualizadoEm/ultimaMovimentacaoId`, and `getAfter()` must find a movement created in the same transaction (`criadoEm == request.time`) whose delta matches. So the item's `ultimaMovimentacaoId` must equal the new movement's id, and timestamps must be `serverTimestamp()`. Admin edits to an item can never change `quantidade`. Items are never deleted (`ativo: false`); movements are never edited or deleted. If you add a field to `movimentacoes`/`itens`, update the `hasOnly` lists in `firestore.rules` too.
- `estoqueBaixo` is a denormalized boolean on items (Firestore cannot compare two fields in a query); `src/utils/estoque.js` (`estoqueBaixo`, `getStatusEstoque`) is the shared logic and the Rules mirror `quantidade <= minimo`.
- Entrada can create the item on the fly (admin only, via `registrarEntradaNovoItem`): one batch creates the item with the entry's balance (`ultimaMovimentacaoId` = the new movement), the movement and, if already at/below the minimum, the alert. Non-admins can only pick existing items in `ItemCombobox`.
- Navigating from a root Stack screen (e.g. `ItemDetalhe`) to a tab needs the nested form: `navigate('Main', { screen: 'Entrada', params: { itemId } })`; a plain `navigate('Entrada')` is not handled. `Alert.alert` is a no-op on web, so screens use `alerta()` from `src/utils/dialogo.js` (rendered by `DialogoHost` on web). `App.js` has a `linking` config (web only) mapping URLs like `/itens`, `/item/:itemId`, `/movimentacao/:movimentacaoId`.
- Dashboard counters use `getCountFromServer` (not realtime; reloaded on tab focus) and count by registration time (`criadoEm`), not the user-entered `dataMovimento`.
- Low-stock notifications are local only (`expo-notifications`): devices listening to `alertas` notify for alerts created elsewhere. There is no remote push (no Cloud Functions).
- `src/screens/` — one file per screen; `ItemDetalhe` receives `{ itemId }` and subscribes to the item; `Entrada`/`Saida` accept an optional `{ itemId }` param to preselect the item.
- `src/components/` — reusable presentational components, re-exported from `src/components/index.js`.
- `src/utils/data.js` — pt-BR date parse/format helpers (`DD/MM/AAAA`), `parseNumero` accepts comma decimals.
- Styling is per-file `StyleSheet.create`; colors are hardcoded hex values (no theme module).
