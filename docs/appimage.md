# Linux AppImage

Build from the project folder:

```bash
npm test
npm run dist
```

The GamesAme external drive must be mounted at `/run/media/ame/GamesAme`.
Electron and electron-builder are pinned and installed under its
`apps/job-tracker` folder, along with download caches and temporary files.
The builder's output, including `linux-unpacked`, is in `apps`.

Launch the finished app:

```bash
/run/media/ame/GamesAme/apps/Jobtrack-1.0.0-x86_64.AppImage
```

If FUSE is unavailable, add `--appimage-extract-and-run`.
Do not use `--no-sandbox`.

Records stay in Electron's per-user application data in your home folder.
They do not travel with the AppImage. To migrate browser records, export
CSV from the browser and import it into the desktop app. Import replaces
the desktop app's records after confirmation.

Google Fonts still needs internet; system fallback fonts work offline.
The original browser version remains usable without npm or Electron.
