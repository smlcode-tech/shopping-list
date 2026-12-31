# Listem — Shopping List Application

**Software Project README (IEEE Std 1063 layout)**

Version 1.0

---

## 1. Introduction

### 1.1 Purpose

This document describes the Listem shopping list application. It gives the project overview, installation steps, usage instructions, file layout, verification steps, and constraints on the user interface text. The sections follow the layout of IEEE Std 1063 (Software User Documentation).

### 1.2 Scope

Listem is a multi-user shopping list application for the web and for iOS. A user signs in with a Google account. The user organizes shopping data in three levels:

1. Shopping session: a dated shopping trip.
2. Named list: a group of items inside a session.
3. Item: a product with a name, price, quantity, and unit.

The web version is a static single-page application served by Cloudflare Workers. The mobile version is an Expo/React Native application for iOS. Both clients use the same Supabase project, so the same data is visible on all devices.

This project does **not** include: a server-side application, payment handling, multi-user sharing of one list, or an Android-specific build.

### 1.3 Intended Audience

This document is for users, maintainers, and deployers of Listem. The application interface is in Turkish. The source code comments are in Turkish. Code identifiers are in English.

### 1.4 Definitions and Abbreviations

| Term | Meaning |
|---|---|
| Session | A shopping trip with a date. |
| List | A named group of items inside a session. |
| Item | A product in a list. |
| Unit | The measurement type of an item: Adet (piece) or Kilo (kilogram). |
| RLS | Row Level Security. A PostgreSQL rule set that limits each user to their own rows. |
| OAuth | The protocol used for "Sign in with Google". |
| PKCE | Proof Key for Code Exchange. A secure OAuth flow for mobile apps. |
| Publishable key | A public Supabase client key. It is safe to expose. RLS protects the data. |
| Supabase | A hosted PostgreSQL database with authentication and an API. |
| Cloudflare Workers | A hosting service that serves static files. |
| Expo | A framework for React Native applications. |

## 2. Overall Description

### 2.1 Product Perspective

Listem has two clients that share one data store:

- The web client is one static file (`index.html`) with inline HTML, CSS, and JavaScript. It uses the Supabase JavaScript client from a CDN. Cloudflare Workers serves the file and the image assets. There is no build step.
- The mobile client is an Expo/React Native iOS application in `mobile/`. It uses React Navigation with a native stack. It talks to the same Supabase project as the web client.

Supabase provides Google authentication, the PostgreSQL database, and RLS policies. Each user can read and write only their own data.

### 2.2 Product Functions

Both clients provide these functions:

- Sign in with a Google account and sign out.
- View shopping sessions in reverse date order.
- Add, edit, and delete a shopping session. A session has one date.
- View the lists of a session in creation order.
- Add, rename, and delete a named list inside a session.
- View the items of a list in creation order.
- Add, edit, and delete an item with a name, price, positive quantity, and unit (Adet or Kilo).
- View the total price of the current level in the header. The total is the sum of all items below that level.
- Follow the operating system light or dark theme.
- See empty-state messages and error messages in Turkish.
- Ask for confirmation before deleting a session or a list. Deleting a session also deletes its lists and items. Deleting a list also deletes its items. Item deletion does not ask for confirmation.

The web client also provides:

- Mark an item as purchased or not purchased by clicking the item row. The row shows a strike-through and lower opacity when the item is purchased. The state is saved in Supabase and is visible on other devices.
- Change the page size to 5, 10, 20, or 50 items. The browser remembers the selection.
- Move between pages of items.
- Share the current list. On supported browsers, the page opens the system share menu. On other browsers, the page copies the list text to the clipboard. The shared text contains the list name, one line per item with quantity, unit, and price, and the total.

The mobile client has these differences:

- It shows all items of a list in one scrollable list. It has no pagination controls.
- It does not show or change the purchased state of an item.
- It has no share action.
- It supports pull-to-refresh on the sessions, lists, and items screens.
- It edits a list name and an item inline. The item editor can switch the unit between Adet and Kilo.
- It starts a new session with today's date. The web client starts with an empty date field.

### 2.3 User Characteristics

Users need a Google account. Users need a modern web browser with JavaScript enabled for the web client, or an iPhone for the mobile client. The interface text is in Turkish.

### 2.4 Operating Environment

- Web client: a modern desktop or mobile browser. The page loads the Supabase client and fonts from external hosts, so it needs an internet connection.
- Web hosting: Cloudflare Workers static assets.
- Mobile client: iOS. The project uses Expo SDK 58, React Native, and React Navigation. The app needs an internet connection.
- Data and authentication: Supabase.

### 2.5 Constraints

- All user-facing text is Turkish. See Section 7.
- All data access goes through Supabase with the publishable key. RLS policies restrict each signed-in user to their own sessions, lists, and items.
- Anonymous access has no rights on application data.
- A list name must be 1 to 100 characters.
- An item name must be 1 to 200 characters.
- A price must be zero or greater and have at most two decimal places.
- A quantity must be greater than zero and have at most three decimal places.
- A unit is either Adet or Kilo.
- The web client stores the page-size choice in browser local storage. The mobile client stores the Supabase session in AsyncStorage.
- The mobile client does not have an Android build or a tablet layout.

### 2.6 Assumptions and Dependencies

- The Supabase project has the Google provider enabled and the application URLs in its redirect allow list.
- The web client and the mobile client are configured with the same Supabase project URL and publishable key.
- The web client is served over HTTPS for Google sign-in and clipboard share fallback.

## 3. Installation

### 3.1 Prerequisites

- A Supabase project.
- A Google Cloud project with an OAuth 2.0 Web application client.
- A Cloudflare account for web deployment.
- Node.js and npm for the mobile client.
- For iOS testing: Expo Go on an iPhone, or a Mac with Xcode, or an Apple Developer account for EAS builds.

### 3.2 Database Setup

For a new Supabase project, run `supabase/schema.sql` once in the Supabase SQL Editor. The file creates the data structures, indexes, RLS policies, and role permissions.

For an existing database, run only the migration file `supabase/migrations/20261224_add_purchased_to_items.sql` once, before deploying the new code. The migration adds the purchased, quantity, and unit fields with defaults. Existing items get `purchased=false`, `quantity=1`, and `unit='adet'`.

Do not run `supabase/schema.sql` again on an existing database. It drops and recreates application data.

### 3.3 Google Sign-In Setup

1. In Google Cloud, create an OAuth 2.0 client of type **Web application**.
2. Add this authorized redirect URI:
   `https://<project-ref>.supabase.co/auth/v1/callback`
3. In Supabase, open **Authentication → Providers → Google**. Enter the Client ID and Client Secret, then enable the provider.
4. In Supabase, open **Authentication → URL Configuration**. Add the web application address and the mobile redirect URLs to the allowed redirect list.

### 3.4 Web Client Setup

1. Open `index.html` and find the `supabase.createClient(...)` call. Replace the project URL and publishable key with your own project values. The publishable key is public by design. Never put a secret service key in this file.
2. Create a Cloudflare Worker from the repository. Set the Worker name to `shopping-list`, which matches `wrangler.jsonc`. Leave the build command empty and use `npx wrangler deploy` as the deploy command.
3. Add the resulting `https://shopping-list.<account>.workers.dev` address to the Supabase redirect URLs.
4. For local development, run:

```bash
npx wrangler dev
```

The web client runs at `http://localhost:8787`.

### 3.5 Mobile Client Setup

1. Open `mobile/src/lib/config.ts` and set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to your project values.
2. In Supabase **Authentication → URL Configuration → Redirect URLs**, add:
   - `alisveris://auth-callback` for a custom build made with EAS or Xcode.
   - `exp://**` for testing with Expo Go. Expo Go adds the computer's local address to the return URL.
3. Install dependencies and start the development server:

```bash
cd mobile
npm install
npx expo start
```

4. To test with Expo Go, install Expo Go from the App Store, keep the phone and computer on the same Wi-Fi network, and scan the QR code from the terminal. Expo Go runs only while the development server is open.
5. To build a permanent app:
   - With an Apple Developer account: `npx eas-cli@latest build --platform ios`. Register the device first with `npx eas-cli@latest device:create` and use internal distribution.
   - With a Mac and a free Apple ID: `cd mobile && npx expo run:ios --device`. The app must be reinstalled every 7 days.
6. Run the TypeScript check:

```bash
cd mobile
npm run typecheck
```

## 4. Usage

### 4.1 Sign In

1. Open the web page or the mobile app.
2. Tap **Google ile devam et**.
3. Complete the Google sign-in flow. The web page returns to the site. The mobile app returns through the `alisveris://auth-callback` link or the Expo Go link.
4. After sign-in, the app shows the **Alışverişlerim** screen.

For the web client, use **Çıkış** in the top bar to sign out. For the mobile client, use **Çıkış** in the top left of the **Alışverişlerim** screen.

### 4.2 Manage Shopping Sessions (Web)

1. On **Alışverişlerim**, choose a date in the **Tarih** field and tap **Yeni Alışveriş**.
2. The new session appears in the list. Sessions are sorted from newest date to oldest date.
3. Tap a session row to open its lists.
4. Tap the pencil icon on a row to edit the date. Tap the check icon to save, or the X icon to cancel. The Enter key saves and the Escape key cancels.
5. Tap the trash icon to delete a session. Confirm the warning. This deletes the session, its lists, and its items.
6. The top-right badge shows the sum of all sessions in the current list.

### 4.3 Manage Named Lists (Web)

1. On **Listelerim**, enter a name in the **Liste adı** field and tap **Yeni Liste**.
2. Lists are sorted by creation time.
3. Tap a list row to open its items.
4. Use the pencil and trash icons to rename or delete a list. A delete asks for confirmation and also deletes the items in that list.
5. The **Toplam** badge shows the sum of all lists in the current session.
6. Use the back arrow in the top bar to return to **Alışverişlerim**.

### 4.4 Manage Items (Web)

1. On the items screen, enter **Ürün adı**, **Miktar**, **Tür** (Adet or Kilo), and **Fiyat (₺)**, then tap **Ekle**.
2. Price input accepts `12,50` and `12.50`. If the value contains a comma, dots are treated as thousands separators.
3. Quantity must be greater than zero. Price must be zero or greater.
4. Each item row shows the item name, quantity, unit, and price.
5. Click the item row to switch its purchased state. Purchased rows show a strike-through and lower opacity.
6. Use the pencil icon to edit the item inline. The editor shows fields for name, quantity, unit, and price. The Enter key saves and the Escape key cancels.
7. Use the trash icon to delete an item. There is no confirmation.
8. Use **Sayfa başına** to select 5, 10, 20, or 50 items. Use **Önceki** and **Sonraki** to change pages. The browser remembers the page size.
9. Use **Notlar'a aktar** to share the list. The browser opens the system share menu when available. Otherwise, it copies the list text to the clipboard. The text contains the list name, one line per item, and the total.
10. The **Toplam** badge shows the sum of all items in the current list, across all pages.
11. Use the back arrow to return to **Listelerim**.

### 4.5 Use the Mobile App

1. On **Alışverişlerim**, choose a date and tap **Yeni Alışveriş**. The date starts at today.
2. Tap a session to open **Listelerim**. The header shows the selected date. Tap a row to edit its date, or use the pencil and trash actions to rename or delete it. Pull down to refresh.
3. On **Listelerim**, enter **Liste adı** and tap **Yeni Liste**. Tap a list to open its items. Use the pencil and trash actions to rename or delete a list. Pull down to refresh.
4. On the items screen, enter **Ürün adı**, **Miktar**, toggle **Adet/Kilo**, and enter **Fiyat (₺)**, then tap **Ekle**. New items appear at the end of the list.
5. Each item row shows the item name, quantity, unit, and price. Use the pencil icon to edit the item inline: name, price, quantity, and unit. Use the trash icon to delete the item.
6. The header shows the current list name and the total of all items in the list.
7. Pull down on any list screen to reload data from Supabase.
8. Use the back arrow to return to the previous level. Use **Çıkış** on the first screen to sign out.

### 4.6 Theme and Visual Style

Both clients use a pixel-art style with the Nunito and Pixelify Sans fonts. The palette follows the operating system setting. The web client uses `prefers-color-scheme`. The mobile client uses the React Native color scheme. The web client disables animations when the system requests reduced motion.

## 5. Architecture and Files

### 5.1 Web Client

| File | Role |
|---|---|
| `index.html` | The complete web client: login screen, three-level navigation, data calls, styling, and share logic. |
| `assets/` | Pixel-art favicon and application icons: SVG, ICO, PNG, and Apple touch icon. |
| `wrangler.jsonc` | Cloudflare Workers configuration. The Worker serves static assets from the repository root. |
| `.assetsignore` | Files that Cloudflare must not publish: repository metadata, `README.md`, `supabase/`, `mobile/`, and build files. |
| `.gitignore` | Local Wrangler and `node_modules` files that Git must ignore. |
| `docs/` | Additional project documentation. |

The web client has one JavaScript state: the signed-in user, the session list, the current list of named lists, the current list of items, the current view, the page number, and the edit state. It loads data from Supabase when a view opens and after each write. Authentication changes reset the view to the first level.

### 5.2 Mobile Client

| File | Role |
|---|---|
| `mobile/App.tsx` | Loads fonts and splash screen, shows the login screen or the navigation stack, and applies the theme. |
| `mobile/index.ts` | Registers the Expo root component. |
| `mobile/app.json` | Expo application name, slug, iOS bundle identifier, URL scheme, icons, splash screen, and plugins. |
| `mobile/package.json` | Dependencies and scripts (`start`, `ios`, `web`, `typecheck`). |
| `mobile/tsconfig.json` | Strict TypeScript configuration for Expo. |
| `mobile/AGENTS.md` | Development notes for Expo commands and project conventions. |
| `mobile/src/auth/AuthProvider.tsx` | Keeps the Supabase session and shares it with the app. |
| `mobile/src/auth/googleSignIn.ts` | Starts Google OAuth in the system browser and completes the PKCE flow through a deep link. |
| `mobile/src/lib/supabase.ts` | Creates the Supabase client, persists the session in AsyncStorage, and refreshes tokens with the app state. |
| `mobile/src/lib/config.ts` | Supabase URL and publishable key shared with the web client. |
| `mobile/src/lib/api.ts` | All read and write calls to Supabase. |
| `mobile/src/lib/format.ts` | Money, date, ISO date, and price input helpers that match the web client. |
| `mobile/src/lib/confirm.ts` | Native iOS delete confirmation. |
| `mobile/src/lib/confirm.web.ts` | Browser confirmation for web preview builds. |
| `mobile/src/screens/LoginScreen.tsx` | Google sign-in screen and error message. |
| `mobile/src/screens/SessionsScreen.tsx` | Session list, add, edit, delete, and pull-to-refresh. |
| `mobile/src/screens/ListsScreen.tsx` | Named list screen for the selected session. |
| `mobile/src/screens/ItemsScreen.tsx` | Item list, add, edit, delete, and pull-to-refresh. |
| `mobile/src/components/` | Shared UI elements: cards, rows, action buttons, text fields, date fields, empty states, and the total badge. |
| `mobile/src/theme.ts` | Light and dark palettes, fonts, and marker colors. |
| `mobile/src/navigation/types.ts` | Route names and route parameters for the native stack. |
| `mobile/assets/` | App icon, splash image, hero image, and Google mark. |
| `mobile/.gitignore` | Expo, native build, dependency, and local environment files that Git must ignore. |

The mobile app uses a native stack with three routes: **Sessions**, **Lists**, and **Items**. It fetches data when a screen opens or gains focus, and after each write. It stores the login session in AsyncStorage. It does not keep a real-time subscription; the user can pull down to refresh.

### 5.3 Shared Data Access

Both clients call Supabase directly. They do not use a custom backend. The publishable key identifies the project and is included in the client code. RLS policies enforce ownership: a signed-in user can read and write only sessions that belong to them, lists under those sessions, and items under those lists. Anonymous users have no table access.

## 6. Verification

The repository has no automated test suite. Use the following checks after a change.

### 6.1 Web Check

1. Run `npx wrangler dev` and open `http://localhost:8787`.
2. Sign in with Google.
3. Create a session, open it, create a list, and open it.
4. Add an item with a price, quantity, and unit.
5. Edit the item, toggle its purchased state, and delete the item.
6. Change the page size and move between pages when there are enough items.
7. Use the share action. On localhost, the share menu may not be available; check the clipboard fallback.
8. Delete the list and the session and confirm the warnings.
9. Switch the operating system between light and dark mode and check the page colors.

### 6.2 Mobile Check

1. Run `cd mobile && npm run typecheck`. It must finish with no TypeScript errors.
2. Run `cd mobile && npx expo start` and open the app in Expo Go or on an iOS device or simulator.
3. Sign in with Google.
4. Create a session, open it, create a list, and open it.
5. Add an item, edit it, switch the unit between Adet and Kilo, and delete it.
6. Pull down on each screen to refresh.
7. Delete a list and a session and confirm the warnings.
8. Switch the device between light and dark mode and check the colors.
9. Sign out and sign in again. The session must persist until sign-out.

### 6.3 Documentation Change Check

A README-only change does not need a build or a test run. Check that the file renders and that commands, paths, and UI labels match the repository.

## 7. Constraints on UI Text

These rules apply to all visible text in the web and mobile clients.

1. **Language:** All user-facing text is Turkish. Keep the existing Turkish wording when you change a screen. Do not add English labels, messages, or placeholders. Product names such as Google and Notlar stay as they are.
2. **Money:** Show amounts in Turkish lira with the `₺` symbol and Turkish number format: comma for decimals and dot for thousands. Example: `1.234,50 ₺`.
3. **Dates:** Show dates in Turkish short format with `tr-TR`, for example `31 Ara 2026`. Do not shift a date by time zone.
4. **Units:** Use **Adet** for pieces and **Kilo** for kilograms in visible text. The unit options are `Adet` and `Kilo`. The stored values are lowercase and must not be shown directly.
5. **Price input:** Accept both `12,50` and `12.50`. If the input contains a comma, treat dots as thousands separators. Reject negative values and non-numeric values.
6. **Quantity input:** Accept values greater than zero with up to three decimal places. Reject zero and negative values.
7. **Name lengths:** Limit a list name to 100 characters and an item name to 200 characters. Reject empty names after trimming spaces.
8. **Buttons and actions:** Use the current labels: **Yeni Alışveriş**, **Yeni Liste**, **Ekle**, **Kaydet**, **Vazgeç**, **Sil**, **Çıkış**, **Geri**, **Önceki**, **Sonraki**, and **Notlar'a aktar**.
9. **Confirmation dialogs:** Delete confirmations for a session or a list must explain that child data is also deleted. Use **Vazgeç** and **Sil** as the buttons. Do not add a confirmation for item deletion.
10. **Empty states:** Keep the current Turkish empty-state messages for sessions, lists, and items.
11. **Errors:** Show short Turkish error messages near the top of the screen. Do not show raw database or network errors to the user. Examples: `Eklenemedi, tekrar dene.`, `Güncellenemedi, tekrar dene.`, `Silinemedi, tekrar dene.`
12. **Accessibility:** Every icon button needs a Turkish aria label or accessibility label. Example: `Düzenle: Market`, `Sil: Market`, `Önceki sayfa`, `Sonraki sayfa`. Mark purchased toggles with the Turkish purchased state.
13. **Google button:** Keep the Google sign-in button on a white background with the colored Google mark and the label **Google ile devam et**.
14. **Placeholders:** Use only the current examples: **Örn. Market**, **Örn. Süt 1 L**, and **0,00**.
15. **Case and punctuation:** Use Turkish characters and the existing sentence style. Do not use machine-translated text or mixed languages.

## 8. References

- IEEE Std 1063-2001, *IEEE Standard for Software User Documentation*.
- Supabase Documentation. https://supabase.com/docs
- Supabase Auth: Redirect URLs. https://supabase.com/docs/guides/auth/redirect-urls
- Expo Documentation. https://docs.expo.dev/
- React Native Documentation. https://reactnative.dev/docs/getting-started
- Cloudflare Workers Static Assets. https://developers.cloudflare.com/workers/static-assets/
- Google Identity: Using OAuth 2.0 for Web Server Applications. https://developers.google.com/identity/protocols/oauth2/web-server
- Project files: `index.html`, `supabase/schema.sql`, `supabase/migrations/20261224_add_purchased_to_items.sql`, `mobile/src/lib/api.ts`, `mobile/src/lib/config.ts`.
