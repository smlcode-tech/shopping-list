# Listem — Shopping List Application

**Software Project README (IEEE-style)**

Version 1.0

---

## 1. Introduction

### 1.1 Purpose

This document describes the Listem shopping list application. It gives the project overview, functions, architecture, data model, installation steps, and constraints. It follows the section structure of IEEE Std 830 (Recommended Practice for Software Requirements Specifications) as a guide for a project README.

### 1.2 Scope

Listem is a multi-user shopping list application for the web and for iOS. A user signs in with a Google account. The user organizes shopping data in three levels:

1. Shopping session (a dated shopping trip).
2. Named list (a group of items inside a session).
3. Item (a product with a name, price, quantity, and unit).

The web version is a single static page on Cloudflare Workers. The mobile version is an Expo/React Native app for iOS. Both clients use the same Supabase project, so the same data is visible on all devices.

This project does **not** include: a server-side application, payment handling, multi-user sharing of one list, or an Android-specific build.

### 1.3 Definitions and Abbreviations

| Term | Meaning |
|---|---|
| Session | A shopping trip with a date. Stored in table `shopping_sessions`. |
| List | A named group of items inside a session. Stored in table `lists`. |
| Item | A product in a list. Stored in table `items`. |
| Unit | The measurement type of an item: `adet` (piece) or `kilo` (kilogram). |
| RLS | Row Level Security. A PostgreSQL rule set that limits each user to their own rows. |
| OAuth | The protocol used for "Sign in with Google". |
| PKCE | Proof Key for Code Exchange. A secure OAuth flow for mobile apps. |
| Publishable key | A public Supabase client key. It is safe to expose. RLS protects the data. |
| Supabase | A hosted PostgreSQL database with authentication and an API. |
| Cloudflare Workers | A hosting service that serves static files. |
| Expo | A tool set that builds React Native apps. |

### 1.4 References

- IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*.
- Project change log: [docs/IMPLEMENTATION_DOCUMENTATION.md](docs/IMPLEMENTATION_DOCUMENTATION.md) (Turkish).
- Database schema: [supabase/schema.sql](supabase/schema.sql).
- Database update script: [supabase/migrations/20261224_add_purchased_to_items.sql](supabase/migrations/20261224_add_purchased_to_items.sql).
- Mobile development rules: [mobile/AGENTS.md](mobile/AGENTS.md).

### 1.5 Document Overview

Section 2 gives the overall description of the product. Section 3 lists the functions. Section 4 describes the architecture and data model. Section 5 gives the external interfaces. Section 6 gives installation steps. Section 7 lists constraints and quality attributes. Section 8 gives hosting and operational notes.

---

## 2. Overall Description

### 2.1 Product Perspective

Listem has three parts:

- **Web client** — one static file, `index.html`, with no build step. Cloudflare Workers serves it as static assets.
- **Mobile client** — an iOS app in `mobile/`, built with Expo and React Native. It connects to the same Supabase project as the web client.
- **Backend** — Supabase provides the PostgreSQL database, Google authentication, and the data API.

The mobile app shows the same hierarchy as the web app: Sessions > Lists > Items. The web app uses pages of items. The mobile app shows items in one scrollable list.

### 2.2 Product Functions

- Google sign-in for each user.
- Create, read, update, and delete shopping sessions.
- Create, rename, and delete lists inside a session.
- Create, update, and delete items inside a list.
- Add a quantity and a unit (`adet`/`kilo`) to each item.
- Mark an item as bought or not bought. The state is saved on the server.
- Show the total price of each item group, list, and session.
- Share a list as text by the share menu or the clipboard. The web version can send it to the Notes app.
- Follow the light or dark theme of the device.

### 2.3 User Characteristics

The user needs a Google account. No technical knowledge is required. The interface text is in Turkish.

### 2.4 Constraints

- The web client must work without a build step.
- The web client uses only the public (publishable) Supabase key.
- Every data row is protected by RLS.
- The mobile build target is iOS. An Android build is not configured.
- The mobile client uses React Navigation (not Expo Router).

### 2.5 Assumptions and Dependencies

- A Supabase project exists and has the schema applied.
- A Google Cloud OAuth client exists and is linked to Supabase.
- Cloudflare Workers serves the repository root. `.assetsignore` excludes files that must not be published.

---

## 3. Functions and Requirements

### 3.1 Web Client Functions (`index.html`)

| Function | Description |
|---|---|
| `msg(t)` | Show or clear the error message in the header. |
| `updateUI()` | Show the app when a session exists. Otherwise show the Google sign-in screen. |
| `setTotal(amount)` | Update the total badge text and play the change animation. |
| `switchView()` | Show exactly one active view: sessions, lists, or items. |
| `fmt(n)`, `fmtInput(n)`, `fmtDate(d)` | Format money, edit-field, and date values. |
| `parsePrice(s)`, `parseQuantity(s)` | Convert price and positive quantity text to numbers. |
| `fmtQuantity(n)`, `fmtUnit(unit)` | Convert quantity and unit to readable text. |
| `iconBtn(...)` | Create the edit, delete, save, or cancel icon button for a row. |
| `emptyRow(text)` | Show the empty state with an image. |
| `loadSessions()`, `renderSessions()`, `sessionRow(s)` | Fetch and draw shopping sessions. |
| `addSession()`, `saveSessionEdit(...)`, `removeSession(...)` | Add a session, change its date, or delete it with all child rows. |
| `openSession(id)` | Select a session and open the list view. |
| `loadLists(...)`, `renderLists()`, `listRow(l)` | Fetch and draw the lists of the selected session. |
| `addList()`, `saveListEdit(...)`, `removeList(...)` | Add, rename, or delete a list. |
| `openList(id,name)` | Select a list and open the item view. |
| `loadItems(...)`, `renderItems()` | Fetch and draw items with bought state, quantity, and unit. |
| `add()`, `saveEdit(...)`, `remove(...)` | Add, update, or delete an item. |
| `togglePurchased(...)` | Reverse the bought state of an item in Supabase. |
| `shareList()` | Send the list to the native share menu, or copy it to the clipboard. |
| `goBack()` | Move one level up: Items > Lists > Sessions. |

Web-specific rules:

- The item list shows 5, 10, 20, or 50 items per page. The browser remembers the selection.
- In edit mode, the share button is disabled.

### 3.2 Mobile Client Modules

#### 3.2.1 Root and Authentication

| File | Description |
|---|---|
| `mobile/App.tsx` | Load the fonts and the splash screen. Show the sign-in screen or the navigation tree, based on the session state. |
| `mobile/index.ts` | Register the Expo root component. |
| `mobile/src/auth/AuthProvider.tsx` | Share the Supabase session state through `AuthContext`. |
| `mobile/src/auth/googleSignIn.ts` | Start Google OAuth with the system browser and PKCE. Convert the return code to a session. |
| `mobile/src/lib/supabase.ts` | Set up AsyncStorage persistence, token refresh, and React Native `AppState` handling. |

#### 3.2.2 Data Layer (`mobile/src/lib/api.ts`)

| Function | Description |
|---|---|
| `fetchSessions()` | Get sessions and their total prices. |
| `createSession(date)` | Add a session with a date. |
| `updateSessionDate(id, date)` | Change the date of a session. |
| `deleteSession(id)` | Delete a session and all child rows. |
| `fetchLists(sessionId)` | Get the lists of a session and their total prices. |
| `createList(sessionId, name)` | Add a list. |
| `renameList(id, name)` | Change the name of a list. |
| `deleteList(id)` | Delete a list and its items. |
| `fetchItems(listId)` | Get items with name, price, bought state, quantity, and unit. |
| `createItem(...)` | Add an item and return the new row. |
| `updateItem(...)` | Update the name, price, quantity, and unit of an item. |
| `deleteItem(id)` | Delete an item. |
| `sumPrices(rows)` | Convert numeric price values from the API to numbers and add them. |
| `toItem(row)` | Convert a Supabase row to the mobile `Item` type. |

#### 3.2.3 Screens

| File | Description |
|---|---|
| `mobile/src/screens/SessionsScreen.tsx` | Add a date, list sessions, edit, delete, and refresh. |
| `mobile/src/screens/ListsScreen.tsx` | Add, rename, and delete lists. Open the items of a list. |
| `mobile/src/screens/ItemsScreen.tsx` | Add and edit items with price, quantity, and unit. Toggle bought state. |
| `mobile/src/screens/LoginScreen.tsx` | Google sign-in card, error state, and sign-in button. |

#### 3.2.4 Shared Components

| File | Description |
|---|---|
| `Card.tsx` | Border, shadow, and optional rainbow strip. |
| `DateField.tsx` | iOS native date picker bound to `YYYY-MM-DD`. |
| `DateField.web.tsx` | Browser date input for the web build. |
| `EmptyState.tsx` | Empty-list state with a pouch image and a text. |
| `IconButton.tsx` | Line icon button with accessibility label and disabled state. |
| `ListCard.tsx` | One card with a title, count badge, and scrollable body. |
| `PixelButton.tsx` | Pixel-style primary or normal button with pressed shadow. |
| `Row.tsx` | Row with color mark, main text, sub text, and right-side actions. |
| `RowActions.tsx` | Edit/delete and save/cancel action pairs. |
| `Screen.tsx` | Wrapper for keyboard, safe area, and error message. |
| `TextField.tsx` | Text box with optional label and focus reference. |
| `TotalBadge.tsx` | Fixed yellow total badge in the header. |

#### 3.2.5 Helpers and Configuration

| File | Description |
|---|---|
| `mobile/src/theme.ts` | Light and dark palettes, font names, mark colors, and `usePalette()`. |
| `mobile/src/lib/format.ts` | Money, date, price-input, and ISO date conversions. |
| `mobile/src/lib/confirm.ts` | Native iOS delete confirmation. |
| `mobile/src/lib/confirm.web.ts` | Browser delete confirmation. |
| `mobile/src/lib/config.ts` | Supabase URL and publishable key shared by the mobile and web clients. |
| `mobile/src/navigation/types.ts` | Screen names and route parameter types. |
| `mobile/package.json` | Expo packages, versions, and the `start`/`ios`/`web`/`typecheck` scripts. |
| `mobile/package-lock.json` | Locked dependency tree, made by npm. |
| `mobile/app.json` | Expo app name, slug, scheme, iOS bundle ID, and splash/plugin settings. |
| `mobile/tsconfig.json` | Expo TypeScript base config with strict checking. |
| `mobile/AGENTS.md` | Expo SDK versions, test commands, and mobile development rules. |
| `wrangler.jsonc` | Cloudflare Worker name, static assets root, and PR preview setting. |
| `.assetsignore` | Excludes `mobile/`, `supabase/`, README, and git files from Cloudflare. |
| `.gitignore`, `mobile/.gitignore` | Keep local and secret files out of git. |

---

## 4. Architecture and Data Model

### 4.1 Repository Structure

```text
index.html                 Single-page web app on Cloudflare
assets/                    Images used by the web and mobile apps
supabase/schema.sql        Tables, RLS policies, and grants for a new setup
supabase/migrations/       Safe schema updates for an existing database
docs/                      Implementation change log
mobile/App.tsx             Mobile root: fonts, theme, and navigation
mobile/src/auth/           Google OAuth, session provider, and deep-link sign-in
mobile/src/screens/        Sessions, Lists, and Items screens
mobile/src/components/     Reusable card, row, button, and form components
mobile/src/lib/            Supabase API, formatting, confirm, and config helpers
wrangler.jsonc             Cloudflare Workers static-assets config
```

### 4.2 Database Tables

The hierarchy is `shopping_sessions` > `lists` > `items`. A delete of a parent row deletes its child rows (`on delete cascade`).

**`shopping_sessions`**: `id`, `date`, `created_at`, `user_id` (default `auth.uid()`).

**`lists`**: `id`, `session_id`, `name` (1 to 100 characters), `created_at`.

**`items`**: `id`, `list_id`, `name` (1 to 200 characters), and these fields:

| Field | Type | Rule |
|---|---|---|
| `price` | `numeric(12,2)` | Must be 0 or more. |
| `quantity` | `numeric(12,3)` | Must be more than 0. Default `1`. |
| `unit` | `text` | `adet` or `kilo`. Default `adet`. |
| `purchased` | `boolean` | Default `false`. |

### 4.3 Security Model

- RLS is enabled on all three tables.
- A user can read and write only the rows that belong to that user. Ownership is checked through the chain: item > list > session > user.
- The `anon` role has no access to any table.
- `authenticated` users cannot run `truncate`, `references`, or `trigger` on the tables.
- The Supabase publishable key is public. RLS protects the data.

---

## 5. External Interfaces

### 5.1 User Interfaces

- Web: one page with three views (Sessions, Lists, Items) and a header with the total badge.
- Mobile: a native stack with four screens (Login, Sessions, Lists, Items).
- Both clients use a pixel-art style with a light and a dark palette. They follow the system theme.

### 5.2 Software Interfaces

- **Supabase JS client** for data queries and authentication.
- **Google OAuth** through Supabase. The callback URL is `https://<project-ref>.supabase.co/auth/v1/callback`.
- **Web Share API** (`navigator.share`) for sharing. If it is not available, the app copies the text to the clipboard.
- **Expo modules**: `expo-web-browser`, `expo-linking`, `expo-font`, `expo-splash-screen`, `@react-native-async-storage/async-storage`, `@react-native-community/datetimepicker`.

---

## 6. Installation and Operation

### 6.1 Database Setup

1. Create a new project in Supabase.
2. For a new database, run `supabase/schema.sql` in the SQL Editor.
3. For an existing database, run only `supabase/migrations/20261224_add_purchased_to_items.sql` once, before you deploy the new code. Old items then get `purchased=false`, `quantity=1`, and `unit='adet'`.

**Warning:** `supabase/schema.sql` drops the `items` table first. Do not run it again on an existing database.

### 6.2 Google Sign-In Setup

1. In Google Cloud, create a Web application OAuth client. Use the Supabase callback URL as the redirect URI.
2. In Supabase: Authentication > Providers > Google. Enter the Client ID and the Client Secret, and enable the provider.
3. In Supabase: Authentication > URL Configuration. Add the site URL and the mobile deep-link return URLs:
   - `alisveris://auth-callback` — a custom iOS build.
   - `exp://**` — a test with Expo Go. The address contains the local IP of the computer, so the setting uses a wildcard.

### 6.3 Web Deployment

1. In Cloudflare Workers Builds, connect this repository. Set the Worker name to `shopping-list`. It must match `name` in `wrangler.jsonc`.
2. Leave the build command empty. Use `npx wrangler deploy` as the deploy command.
3. Add the resulting `https://shopping-list.<account>.workers.dev` address to the Supabase Redirect URLs. If you skip this step, Google sign-in returns the user to the Site URL.

### 6.4 Local Development

```bash
npx wrangler dev                                # web, http://localhost:8787
cd mobile && npm install && npx expo start      # mobile with Expo Go
cd mobile && npm run typecheck                  # mobile type check
```

### 6.5 Mobile Build

- **Apple Developer account:** `npx eas-cli@latest build --platform ios`. First register the device with `npx eas-cli@latest device:create`, and select "internal distribution". No Mac is needed.
- **With a Mac and a free Apple ID:** `cd mobile && npx expo run:ios --device`. The app must be reinstalled every 7 days.

---

## 7. Constraints and Quality Attributes

| Attribute | Requirement |
|---|---|
| Security | RLS limits every user to their own rows. No secret key is in the repository. |
| Maintainability | Web queries in `index.html` and mobile queries in `mobile/src/lib/api.ts` must match `supabase/schema.sql`. |
| Portability | All data and users are in Supabase. A hosting change does not touch the data. |
| Usability | The UI follows the system light/dark theme. Touch targets and rows have accessibility labels. |
| Reliability | A failed write shows an error message and restores the row state. Cancelling the share menu shows no error. |
| Localization | UI text is in Turkish. Identifiers are in English. |

---

## 8. Hosting and Operations

- The web site runs on Cloudflare Workers static assets. It was moved from Vercel.
- The mobile app is built with Expo/React Native.
- The database and authentication are in Supabase. A change of hosting provider does not delete data.
- If a deploy fails, check the Worker name, the Supabase Redirect URLs, and the applied migration.

---

## 9. Change History

See [docs/IMPLEMENTATION_DOCUMENTATION.md](docs/IMPLEMENTATION_DOCUMENTATION.md) for the line-by-line record of the last change: share feature, bought state, quantity, and unit.
