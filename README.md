# NEXIS Android App

Capacitor Android application for the **NEXIS** social platform.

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

### Connecting to Backend Server
- **Android Emulator**: connects to `http://10.0.2.2:3001` automatically.
- **Physical Phone**: set `VITE_API_BASE_URL=http://YOUR_SERVER_IP_OR_DOMAIN:3001` before running `npm run apk:debug`.
