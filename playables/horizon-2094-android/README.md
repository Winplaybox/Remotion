# HORIZON 2094 — Android Edition (Capacitor + Google Play Games Services v2)

Isolated Android native shell targeting **Android 16 (API 36)** and **Google Play Games Services v2** (`com.google.android.gms:play-services-games-v2:20.1.2`), strictly separated from the YouTube Playables bundle (`playables/tokyo-express-94/`).

## Build & Sync Steps

1. Build the shared web bundle:
   ```powershell
   cd ../tokyo-express-94
   npm run build
   ```
2. Sync into the Android Capacitor shell:
   ```powershell
   cd ../horizon-2094-android
   npm install
   npm run cap:sync
   ```
3. Set your numeric Google Play Console Games App ID in `android/app/src/main/res/values/strings.xml` (`play_games_app_id`) and leaderboard ID in `src/androidPlatformAdapter.ts`.
4. Open in Android Studio or build release AAB:
   ```powershell
   cd android
   ./gradlew bundleRelease
   ```
