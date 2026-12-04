# Job Tracker
<p align="center">
  <img src="https://img.shields.io/badge/HTML-markup-E34F26?logo=html5&logoColor=white">
  <img src="https://img.shields.io/badge/CSS-styling-1572B6?logo=css3&logoColor=white">
  <img src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black">
  <img src="https://img.shields.io/badge/Electron-desktop%20wrapper-47848F?logo=electron&logoColor=white">
  <img src="https://img.shields.io/badge/platform-Linux-FCC624?logo=linux&logoColor=black">
</p>

![imagalt](https://github.com/zelda19/job-tracker/blob/main/assets/jobtracker.png)

I built this as a local job application dashboard using plain HTML, CSS, and JavaScript, with an Electron wrapper so I can run it as a Linux desktop app. It tracks applications, lets me update their status, shows follow-ups that are due, and can import or export records as CSV.

## Browser preview

Just open `index.html` in a modern browser — no install or server needed. Save your changes and refresh to see them.

The interface shows application counts, a status board, some application insights, and a form for adding company, role, dates, and notes. Follow-up dates default to seven days after applying.

## Development and tests

Here's what each file is responsible for:

| File | Responsibility |
| --- | --- |
| `index.html` | Page structure and forms |
| `style.css` | Layout, colors, and responsive styling |
| `app.js` | App behavior, local storage, and CSV handling |
| `electron-main.cjs` | Desktop window and renderer isolation |
| `package.json` | Version, commands, and packaging config |
| `scripts/` | External-drive AppImage build script |
| `tests/` | Electron wrapper test |
| `docs/` | Follow-up rules, data schema, and packaging notes |

You'll need Node.js 22.12 or newer and npm for the desktop tooling. From the project folder, run:

```bash
npm test
```

This only checks the Electron window configuration and local page loading using a stub of Electron's native API — it doesn't test the full dashboard. I still manually check application actions, persistence, and CSV import/export myself.

## Build the Linux AppImage

Heads up: my current build script is specific to my own Linux setup. It needs Bash and my GamesAme external drive mounted at:

```text
/run/media/ame/GamesAme
```

From the project folder, run:

```bash
npm run dist
```

This installs pinned Electron and electron-builder versions under `apps/job-tracker` on that drive. I keep dependencies, download caches, and temporary build files there to save space on my internal disk. You'll need internet access to download dependencies and build tools if they're not already cached.

The Linux x86-64 AppImage and unpacked build land in the drive's `apps` folder. For version `1.0.0`, launch it with:

```bash
/run/media/ame/GamesAme/apps/Jobtrack-1.0.0-x86_64.AppImage
```

If FUSE isn't available, add `--appimage-extract-and-run`. Don't disable the sandbox. If you're on a different machine, you'll need to adjust the drive path in `scripts/build-appimage.sh` — Windows and macOS packaging isn't set up yet.

Once the build has installed Electron, I can preview the current source in a desktop window from the project folder with:

```bash
/run/media/ame/GamesAme/apps/job-tracker/node_modules/.bin/electron .
```

Close and reopen the window after editing — live reload isn't set up, so source changes won't show in an existing AppImage until I rebuild it. I bump `version` in `package.json` for a new release filename; rebuilding the same version can overwrite the existing build.

See [AppImage notes](docs/appimage.md) for more.

## Data, backups, and privacy

- Records are saved in `localStorage` — no backend or cloud sync.
- Browser and Electron records are kept separate. Desktop records live in my home-folder app data, not on the external drive or inside the AppImage.
- I export CSV regularly and before changing browser profiles or updating the app, since clearing site/app data can wipe saved records.
- To move records from browser to desktop, I export CSV in the browser and import it in Electron. Import replaces existing records after confirmation.
- Core functionality is local, but Google Fonts makes external network requests when available. System fallback fonts kick in offline.
