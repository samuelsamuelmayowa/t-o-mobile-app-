# T.O Analytics Mobile

Native Expo / React Native student app for Android and iOS, in a standalone third folder. Built with TypeScript, React Navigation, and Expo SecureStore. The backend now includes a verified mobile Google sign-in endpoint.

## Run

```powershell
cd C:\ClientApps\JOINAPPTO\t-o-mobile
npm install
npm start
```

Open the QR code in an Expo Go version compatible with SDK 57. Keep the phone and computer on the same network. Android emulator: `npm run android`. Browser preview: `npm run web`. iOS simulator requires macOS; an iPhone can use Expo Go from Windows.

The app defaults to `https://to-backendapi-v1-kctb.onrender.com`. To override it, copy `.env.example` to `.env.local`, change `EXPO_PUBLIC_API_URL`, then restart Expo. This is a public URL, never put backend secrets in an `EXPO_PUBLIC_` variable. A phone cannot reach a development backend through `localhost`; use the computer's LAN address.

## Implemented

- Native bottom tabs and stack screens, Android back navigation, safe areas, and keyboard-aware authentication.
- Course catalog, local images, category filtering, search, curriculum details. Catalog copied from the web app; it is not a live backend catalog.
- Email sign-in, registration, password reset request, native secure session persistence, sign-out, and HTTP 401 session handling. Password reset links finish on the existing website.
- Live announcements, materials with pull-to-refresh, and enrollment-controlled classroom link requests.
- Loading, empty, timeout, and retry states. Browsing the bundled course catalog works offline.
- Explicit website links for enrollment, support, and the full student dashboard. Browser authentication is separate; no tokens are passed through URLs.

## Current scope and backend follow-up

This is the initial native student app, not full feature parity with the website. Native video playback, Splunk editors/labs, exams, stock/trading tools, payments, push notifications, admin screens, and account deletion are not implemented. Advanced features currently open the web dashboard. Store submission has not been performed.

## Google sign-in setup

Sign-in and registration include **Continue with Google**. Browser preview uses the website's public Firebase configuration for `to-backend-50da6`; native OAuth client IDs are not needed for the browser.

1. Deploy the backend changes for `POST /api/google/mobile`. This verifies the Firebase ID token and returns the normal app session. The production API cannot complete this flow until deployed. Never fall back to posting an unverified email to `/google`.
2. In Firebase Authentication, enable the Google provider and add your preview hostname (such as `localhost`) under Settings > Authorized domains. Open the preview using `http://localhost:8081` rather than a LAN IP.
3. Restart Expo with `npm run web`. Open Account > Sign in > Continue with Google. Test popup cancellation, successful sign-in, and sign-out with an authorized test account.

The backend's Firebase Admin credentials must use the same project. No service account credentials or client secrets belong in the mobile app. The older web `/google` endpoint still trusts client-supplied identities and needs a coordinated web/backend security fix.

For native builds, register `com.toanalytics.mobile` in that Firebase/Google project. Add the Android signing SHA-1/SHA-256 fingerprints. Set `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` to the Web OAuth client ID; for iOS, also set `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`. Configure these in your EAS build environment too. `app.config.js` derives the iOS URL scheme. Rebuild after configuration changes. Native Google sign-in needs an installed build and does not run in Expo Go; email sign-in remains available there.

Run `node --test tests/googleMobile.test.js` in `to-backendapi-v1` for token-verification tests. Real Google sign-in remains dependent on Firebase setup and deployment.

Google implementation validation: TypeScript, seven mobile API/popup tests, four backend token-verification tests, and Android/iOS/web bundle exports passed. The new Google modules pass lint. Full-project lint reports existing errors in `StudentScreens.tsx` (unescaped apostrophe) and `useRemote.ts` (state updates in an effect), plus warnings. No browser was connected for visual checks; real Google account sign-in has not been verified.

The backend review found these integration limitations:

1. `middleware/is-auth.js` verifies JWTs with a hard-coded value, while login signs with `process.env.JWT_SECRET`. Classroom requests can fail if these differ. Use one server-side verifier and return 401 for invalid/expired tokens.
2. Classroom handlers use a supplied email for eligibility and then return the latest global link. Before production, derive identity from the verified token and return only that student's authorized session.
3. `/paidcourses/:email` only returns Linux purchases. It cannot power a complete My Courses list. The native app does not invent enrollments or progress.
4. Web course/exam access partly relies on client-side email allowlists. Move authorization into the backend before porting gated content; the app does not copy these lists.
5. `/files` is public on the existing backend. The app shows it after sign-in, but server-side resource authorization is still required for private materials.

No backend changes have been deployed. End-to-end account and classroom testing needs an authorized test account. No production account was created during development.

## Validate

```powershell
npm run typecheck
node --test tests/api.test.cjs
npm run doctor
npx expo export --platform all
```

Device smoke checklist: sign in with an existing account; close and reopen to check session restore; view materials; open an eligible classroom; sign out and confirm protected screens close; disconnect the network and retry announcements; search/filter courses; use Android back; test keyboard and large text on a small phone.

Development validation: TypeScript passed, four API tests passed, Android/iOS/web bundle export passed, and the Render health endpoint responded successfully. Browser automation was unavailable in this environment; visual and real-device checks and authenticated end-to-end tests remain outstanding. Dependency installation reported 10 moderate advisories; review them before release rather than applying breaking automatic upgrades.

## Build for a phone

`eas.json` includes an internal Android APK profile. Sign in to your Expo account, link an EAS project, confirm the app identifiers in `app.json`, and run:

```powershell
npx eas-cli build:configure
npx eas-cli build --platform android --profile preview
```

For store builds, use the production profile and your Apple/Google developer accounts. Replace the scaffold launcher icons before release, complete the native feature work and backend authorization review, and validate on real devices. Development-client builds additionally need `npx expo install expo-dev-client`.

References: [Expo setup](https://docs.expo.dev/get-started/create-a-project/), [React Navigation](https://reactnavigation.org/docs/getting-started/), [SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/).
