# Finish Google sign-in on iPhone

## Current configuration

The supplied `GoogleService-Info.plist` is included in the app and matches project `to-backend-50da6` and bundle ID `com.toanalytics.mobile`. Both public iOS and Web OAuth client IDs are now saved in `src/googleConfig.json`, shared by native sign-in and the Expo config plugin. Environment variables can override either public ID when using another build configuration. You do not need to re-enter these saved IDs in EAS. Backend deployment and a newly installed iPhone build are still required before end-to-end Google sign-in can be verified.

For future configuration changes, the Web client ID is under Firebase Authentication > Sign-in method > Google > Web SDK configuration. Do not copy a client secret.

The message "Google sign-in is not configured for this phone build yet" means the installed app was built without the Google OAuth client IDs. The browser and native iPhone app use different Google configuration. One Continue with Google button supports both creating an account and signing into an existing account.

## 1. Register the iPhone app

Open https://console.firebase.google.com/project/to-backend-50da6/settings/general and add an iOS app with bundle ID **com.toanalytics.mobile**. In Authentication > Sign-in method, enable Google. Download the iOS `GoogleService-Info.plist` after enabling Google. Its `CLIENT_ID` is the iOS OAuth client ID. You may share that public configuration file to finish setup; do not share service-account keys or client secrets.

In the same Google Cloud project's APIs & Services > Credentials (or Google Auth Platform > Clients), locate the **Web application** OAuth client ID used by Firebase Google sign-in. Copy its client ID, not its secret. The Firebase web app's `appId` and API key are not OAuth client IDs.

## 2. Set the build variables

The checked-in public IDs already configure builds. Only if you need to override them, add these two variables with plain-text visibility to the environment used by your build:

```text
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=<Web application client ID ending in .apps.googleusercontent.com>
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=<iOS client ID ending in .apps.googleusercontent.com>
```

The development, preview, and production build profiles explicitly use their matching EAS environments. Local `.env.local` values alone do not configure a remote build. These IDs are public client identifiers. `app.config.js` derives the iOS callback URL scheme and blocks EAS iOS builds when either ID is missing.

## 3. Deploy the verified backend endpoint

Deploy the pending changes in `to-backendapi-v1` implementing `POST /api/google/mobile`. Firebase Admin must target `to-backend-50da6`. The endpoint verifies the Firebase ID token before finding or creating an account. Do not replace it with the older `/api/google` endpoint that trusts submitted email addresses.

## 4. Build and install again

After configuring the IDs, create a new iPhone build with the same distribution profile you used previously, for example:

```powershell
npx eas-cli@latest build --platform ios --profile preview
```

Install the new build. An app refresh or JavaScript update cannot add a missing native callback URL scheme. Google sign-in is not available in Expo Go. For TestFlight, use your production build and existing submission workflow.

Test Continue with Google with an authorized account, cancellation, sign-out, and reopening the app. The uploaded business logo appears on Home, Account, and the authentication screen. The original wide logo is preserved; launcher icon assets are separate.

References: https://react-native-google-signin.github.io/docs/setting-up/expo and https://docs.expo.dev/eas/environment-variables/.
