# NEXIS Android App

Capacitor Android application for the **NEXIS** social platform, pre-configured to connect to the live production backend at `https://nexis-social-platform.onrender.com`.

## Download & Install APK

- **Latest APK**: [`releases/nexis-v2.0.0.apk`](./releases/nexis-v2.0.0.apk)
- Download it on your Android phone and open the file to install.

## Prerequisites
- Node.js 20+
- Java 21 (`org.gradle.java.home` configured in `android/gradle.properties`)
- Android SDK (`platforms/android-36`, `build-tools/36.0.0`)

## Build & Run

```bash
npm install
npm run apk:debug
```

Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`

### Custom API Endpoint (Optional)
- By default, the Android app connects to `https://nexis-social-platform.onrender.com`.
- To target a different backend URL, set `VITE_API_BASE_URL=https://your-server.example.com` before running `npm run apk:debug`.
