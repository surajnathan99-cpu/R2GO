# R2GO

A mobile app (Android and iOS) that tailors your resume to a job vacancy and exports an ATS-friendly PDF.

## What it does

1. **My Resume**: upload your latest resume (PDF). R2GO reads it and saves the details on your phone.
2. **Tailor**: add the job vacancy as a camera photo, gallery image(s) or a PDF/image file. R2GO scans the requirements and ATS keywords.
3. **Create tailored resume**: R2GO tailors your resume for that job using only facts from your resume, shows matched and missing keywords, and exports an ATS-friendly PDF (single column, standard headings, real text, Arial).
4. **History**: download any earlier tailored resume again.
5. **Settings**: optional Claude API key (Smart mode), sign out, delete your data.

## Two modes

- **Basic mode (free, no API key, works offline).** Everything runs on the phone. Text PDFs are read with `expo-pdf-text-extract` (scanned PDFs have no text and are not supported). Job ad photos are read with on-device OCR via `expo-text-extractor` (Google ML Kit on Android, Apple Vision on iOS). Sections and ATS keywords are found with rules and a built-in skill list (`src/lib/basic/skills.ts`); you can type extra keywords. The resume is reordered (matching skills, bullets and projects first, matched keywords listed in Skills with the ad's spelling) but **not reworded**.
- **Smart mode (your own Claude API key).** Claude reads the resume and job ad and rewrites the resume. Saving a key in Settings switches to Smart mode; clearing it goes back to Basic.

Basic mode uses native modules, so it works in the installed app (APK / development build), not in Expo Go.

## Privacy and storage

- Login is email and password, local to the phone. Passwords are stored only as a salted, iterated SHA-256 hash in secure storage (iOS Keychain / Android Keystore via `expo-secure-store`).
- The Claude API key is kept in secure storage.
- Resume data and history are kept in app storage on the phone (`AsyncStorage`). In Basic mode nothing leaves the phone. In Smart mode only the files you send to the Claude API for analysis are uploaded.
- Uninstalling the app deletes all data. There is no account recovery, because there is no server.

## Requirements

- Node.js 20+ and npm
- Optional, for Smart mode: a Claude API key from the Claude Console: https://platform.claude.com/settings/keys (the app uses model `claude-opus-5-5`)

## Run it on your phone (quickest: Expo Go)

```bash
npm install
npx expo start
```

Install **Expo Go** from the Play Store / App Store and scan the QR code. All modules used are included in Expo Go.

## Make an installable test build (EAS)

Needs a free Expo account (https://expo.dev/signup).

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure        # first time only
npx eas-cli@latest build -p android --profile preview   # gives an .apk link to install
npx eas-cli@latest build -p ios --profile preview       # needs an Apple Developer account and registered device
```

`preview-simulator` builds an iOS Simulator app without an Apple account.

## Project layout

- `App.tsx`: sign-in gate and tab navigation
- `src/lib/auth.ts`: local accounts
- `src/lib/claude.ts`: resume analysis, job scan, tailoring (Claude API, structured outputs)
- `src/lib/pdf.ts`: ATS resume HTML template and PDF export
- `src/lib/files.ts`: PDF, gallery and camera pickers
- `src/lib/storage.ts`: on-phone storage
- `src/screens/`: UI

## Limits

- Images sent to Claude must be JPG, PNG, GIF or WEBP, at most 5 MB each; PDFs up to 32 MB / 100 pages per request.
- Scanned (image-only) resume PDFs work because Claude reads PDF pages visually, but text quality depends on scan quality.
