# naramaps

Offline maps and travel guide app built with React Native (Expo) and MapLibre GL.

## Features

- **Offline Maps** — Download map tiles for any city or region and browse them without internet
- **GPS Location** — See your position on the map even when offline
- **Travel Guides** — Downloadable guides with top attractions, restaurants, transport tips, and local phrases
- **Saved Pins** — Bookmark custom locations (hotels, meeting spots, etc.) that persist offline
- **Trip Planner** — Add stops and visualize them on the map
- **Offline Indicator** — Clear visual cue when there's no connection

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React Native (Expo) |
| Maps | MapLibre GL via `@maplibre/maplibre-react-native` |
| Storage | `expo-sqlite` (pins, guide content, region metadata) |
| Network | `@react-native-community/netinfo` |
| State | Zustand |

## Getting Started

```bash
npm install
npx expo run:android   # or npx expo run:ios
```

> **Note:** This app uses native modules (MapLibre GL) so it requires a development build — it won't run in Expo Go.

## Project Structure

```
naramaps/
├── App.tsx                          # Main entry — map + library tabs
├── src/
│   ├── components/
│   │   ├── MapView.tsx              # MapLibre map with offline tile rendering
│   │   ├── OfflineBanner.tsx        # Offline mode indicator
│   │   └── DownloadCard.tsx         # Download progress + delete
│   ├── store/
│   │   ├── offlineStore.ts          # Online/offline state
│   │   └── downloadStore.ts         # Download queue state
│   ├── services/
│   │   ├── downloadManager.ts       # Size estimation, download, delete
│   │   └── netMonitor.ts            # Network status listener
│   ├── db/
│   │   ├── schema.ts                # SQLite schema
│   │   └── repository.ts            # Database CRUD
│   └── types/
│       └── index.ts                 # TypeScript interfaces
└── app.json
```

## Downloading an APK

Builds are available via EAS:

```bash
eas build --platform android --profile preview
```
