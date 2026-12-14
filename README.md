# R2GO

A mobile app (Android and iOS) that tailors your resume to a job vacancy and exports an ATS-friendly PDF.

## What it does

1. **My Resume**: upload your latest resume (PDF). Claude reads it and R2GO saves the details on your phone.
2. **Tailor**: add the job vacancy as a camera photo, gallery image(s) or a PDF/image file. R2GO scans the requirements and ATS keywords.
3. **Create tailored resume**: Claude rewrites your resume for that job using only facts from your resume, shows matched and missing keywords, and exports an ATS-friendly PDF (single column, standard headings, real text, Arial).
4. **History**: download any earlier tailored resume again.
5. **Settings**: Claude API key, sign out, delete your data.

## Privacy and storage

- Login is email and password, local to the phone. Passwords are stored only as a salted, iterated SHA-256 hash in secure storage (iOS Keychain / Android Keystore via `expo-secure-store`).
- The Claude API key is kept in secure storage.
- Resume data and history are kept in app storage on the phone (`AsyncStorage`). Nothing is uploaded except the files you send to the Claude API for analysis.
- Uninstalling the app deletes all data. There is no account recovery, because there is no server.

## Requirements

- Node.js 20+ and npm
- A Claude API key from the Claude Console: https://platform.claude.com/settings/keys (the app uses model `claude-opus-5-5`)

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
