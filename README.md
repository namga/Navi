# YUMY Navigation 1.4.6 — Android SDK workflow and version synchronization

React + TypeScript + Vite + Capacitor navigation starter with Leaflet/OpenStreetMap, OSRM-compatible routing, foreground GPS, Vietnamese voice guidance, favorites/history, and notification mirroring for Xiaomi Mi Band / Smart Band families.

## Mi Band compatibility approach

YUMY uses standard phone notifications. The companion app paired with the band (Zepp Life or Mi Fitness, depending on model) forwards YUMY's navigation alerts to the band when app-notification mirroring is enabled. YUMY does not pair to the band over BLE, does not claim a public Xiaomi navigation API, and does not install a standalone app or live map on the band.

The settings include device-family selection for:
- Mi Smart Band 4, 5, 6, 7 and 8
- Xiaomi Smart Band 9 and 10
- Mi Smart Band 7 Pro, Xiaomi Smart Band 8 Pro and 9 Pro
- Other / unknown models

This is a notification-compatibility target, not a guarantee that every model/phone/region/firmware combination exposes identical notification behavior. Actual support depends on the band firmware, Mi Fitness version, phone OS and notification permissions. Older bands may show shorter text or fewer notification details.

## Band-focused improvements in 1.3.0

- Generalized settings and wording from Band 8 to multiple Mi Band generations.
- Select the band model so the active setup is clear.
- Choose advance warning distance: 250 m, 400 m or 600 m.
- Optional compact notification text for small displays.
- Shortened notification title/body and reused a single notification slot to avoid stacking stale turn prompts.
- Preserved the previous v1.2.0 Band 8 enable preference during upgrade.
- Test notification uses the selected band label.

## Setup

1. Pair the band in its supported companion app. Xiaomi documents Zepp Life for Mi Smart Band 1–6; Mi Band 7 supports both Mi Fitness and Zepp Life. Newer models generally use Mi Fitness; follow the exact model/region instructions.
2. In that companion app, open Device → App notifications / Message notification and enable YUMY Navigation if it is listed.
3. Allow notifications for YUMY Navigation in Android/iOS system settings.
4. Keep Bluetooth enabled and allow the companion app to run in the background.
5. In YUMY Navigation → Settings, enable Mi Band notifications, select the model, choose the advance distance and send a test notification.

Official Xiaomi support references:
- Zepp Life supports Mi Smart Band 1–6: https://www.mi.com/my/support/article/KA-07537/
- Mi Band 7 supports Mi Fitness and Zepp Life; Mi Band 1–4 cannot bind to Mi Fitness: https://www.mi.com/vn/support/faq/details/KA-24172/
- Smart Band 8 pairing: https://www.mi.com/global/support/article/KA-42605/
- App notification setup: https://www.mi.com/global/support/faq/details/KA-42518/
- Background operation: https://www.mi.com/global/support/faq/details/KA-231343/

## Run and build

```bash
npm install
npm run dev
npm run build
```

Android:

```bash
npx cap add android
npx cap sync android
npx cap open android
```

Build the APK in Android Studio. On Android 13+, grant notification permission.

GitHub Actions: push this project to the `main` branch, or open **Actions → Build YUMY Navigation Android → Run workflow**. After a successful run, download `YUMY-Navigation-v1.4.6-debug-apk` from the workflow artifacts. The workflow installs the Android Capacitor platform, builds the web assets, compiles the debug APK, verifies the APK file, and uploads it. The first run may take several minutes while Gradle downloads Android build dependencies. iOS builds require macOS and Xcode:

```bash
npx cap add ios
npx cap sync ios
npx cap open ios
```

The web/PWA can show browser notifications where supported, but dependable Mi Band notification mirroring requires the native app and Mi Fitness.

## Known limitations

- Notifications are mirrored by Mi Fitness; no direct BLE pairing, band-side map, standalone watch app, or guaranteed vibration pattern control.
- Background GPS / Android foreground-service lifecycle is not yet implemented.
- Offline maps, live traffic and production map matching are not implemented.
- Public OSM tiles, Nominatim and OSRM demo endpoints are starter services; production use requires compliant providers and correct routing profiles for Vietnam. Cycling profile is not necessarily equivalent to Vietnamese motorcycle routing.
- Build verification must be performed with installed dependencies and the target Android/iOS toolchain.


## Garmin vívosmart 5 (Android / Xiaomi)

YUMY Navigation can send turn guidance as Android local notifications. When Garmin Connect is configured to forward phone/app notifications, vívosmart 5 may display those notifications. This is notification mirroring, not a native Garmin Connect IQ app: there is no map view, route computation, or guaranteed turn-by-turn navigation UI on the band. Availability and presentation depend on Garmin Connect, Android notification permissions, firmware, and phone settings.

Setup:
1. Pair vívosmart 5 in Garmin Connect and keep Bluetooth enabled.
2. In Garmin Connect device settings, enable Smart Notifications / app notifications for YUMY Navigation (menu names vary by app version).
3. In Android Settings, allow YUMY Navigation notifications and allow Garmin Connect to access/forward phone notifications.
4. On Xiaomi/HyperOS, set Garmin Connect battery use to Unrestricted or No restrictions where available, and permit background/autostart operation if offered.
5. In YUMY Settings, enable Garmin vívosmart 5 and tap **Gửi thông báo thử Garmin**.

The same concise maneuver notification is used for supported wearable notification mirroring. It includes the maneuver and distance when available. Garmin vívosmart 5 support is not a direct BLE integration and has not been validated against every Xiaomi/HyperOS and Garmin Connect version.


## GPS permission and troubleshooting (v1.4.2)

On Android, YUMY requests location permission at runtime before reading the device location. Allow **Location while using the app** and enable **Precise location** where available. Turn on the phone's Location/GPS service. If a high-accuracy fix times out, the app retries once with a balanced location request. The app reports permission, unavailable-location, and timeout errors separately. On Xiaomi/HyperOS, also check Settings → Apps → YUMY Navigation → App permissions → Location.


## v1.4.3 – App icon
- Added YUMY Navigation launcher icon source at `assets/icon-only.png`.
- Added PWA icon at `public/icon-512.png` and updated web manifest.
- GitHub Actions generates Android adaptive and legacy launcher icon resources from `assets/icon-only.png` with `@capacitor/assets` before syncing/building Android.


## Android v1.4.4: GPS permissions and launcher icon

The Android workflow runs `scripts/prepare-android.mjs` after `npx cap add android`. This installs explicit coarse/fine location permissions and the bundled launcher icon resources (legacy density icons plus Android adaptive icon). The app requests runtime location permission before reading the device location. Background location is intentionally not requested; foreground navigation is the supported permission scope.


## v1.4.6 — Android SDK workflow and version synchronization
- Removed `android-actions/setup-android@v3`, which failed in the supplied run while invoking `sdkmanager` (exit code 1).
- Uses the Android SDK preinstalled on GitHub-hosted Ubuntu runners first; skips `sdkmanager` entirely when Android 35, build-tools 35.0.0 and platform-tools are present.
- If a required package is missing, installs only the missing SDK packages and reports a clear error if installation fails.
- Uses `package.json` as the single app-version source; Vite injects the same version into the app UI, while the PWA manifest is checked against it. Android `versionName`, `versionCode` and the APK artifact name are synchronized from that source.
- Workflow verifies location permissions, launcher icon resources, app version and the APK output before upload.
