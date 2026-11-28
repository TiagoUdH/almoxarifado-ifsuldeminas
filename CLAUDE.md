# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Almoxarifado (warehouse/inventory) mobile app for IF Sul de Minas, built with Expo SDK 57 / React Native 0.86 / React 19 in plain JavaScript (no TypeScript). UI text is in Brazilian Portuguese.

`AGENTS.md` requires reading the versioned Expo docs (https://docs.expo.dev/versions/v57.0.0/) before writing code, since SDK 57 APIs differ from older versions.

## Commands

- `npm start` — start the Expo dev server
- `npm run android` / `npm run ios` / `npm run web` — start targeting a platform

There is no test runner, linter, or build script configured.

## Architecture

- `index.js` registers `App.js`, which defines all navigation (React Navigation 7): a root Stack (`Main` + `ItemDetalhe`) where `Main` is a bottom-tab navigator with Dashboard, Itens, Entrada, Saida, Historico, Perfil. Tab icons are emoji `Text`, not an icon library. Header/tint color `#1E90FF` is set in `App.js`.
- `src/screens/` — one file per screen. Navigation uses route names (`navigation.navigate('Entrada')`); `ItemDetalhe` receives `{ item }` as a route param from `ItensScreen`.
- `src/components/` — reusable presentational components, re-exported from `src/components/index.js`.
- `src/utils/estoque.js` — `getStatusEstoque(quantidade, minimo, short?)` is the shared stock-level logic (low / attention / normal, with colors and labels); used by status badges and cards.
- Data is currently mocked inline in the screens (e.g. `itensMock` in `ItensScreen.js`); there is no backend, global state, or persistence yet. Entrada/Saída forms only show an `Alert` and reset local state.
- Styling is per-file `StyleSheet.create`; colors are hardcoded hex values (no theme module).
