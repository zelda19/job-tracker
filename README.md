# Job Tracker
![imagalt](https://github.com/zelda19/job-tracker/blob/main/assets/jobtracker.png)

A local job application dashboard built with plain HTML, CSS, and JavaScript,
with an Electron wrapper for Linux desktop use. Track applications, update
their status, see follow-ups due, and import or export records as CSV.

## Browser preview

Open `index.html` in a modern browser. No dependency installation or server
is required. Save your source changes and refresh the page to preview them.

The interface includes application counts, a status board, application
insights, and a form for adding company, role, dates, and notes. Follow-up
dates default to seven days after applying.

## Development and tests

Edit these files for UI and behavior changes:

| File | Responsibility |
| --- | --- |
| `index.html` | Page structure and forms |
| `style.css` | Layout, colors, and responsive styling |
| `app.js` | Application behavior, local storage, and CSV handling |
| `electron-main.cjs` | Desktop window and renderer isolation |
| `package.json` | Version, commands, and packaging configuration |
| `scripts/` | External-drive AppImage build script |
| `tests/` | Electron wrapper test |
| `docs/` | Follow-up rules, data schema, and packaging notes |

Use Node.js 22.12 or newer and npm for the desktop tooling. From the project
folder, run:

```bash
npm test
```

The test checks the Electron window configuration and local page loading
using a stub of Electron's native API. It does not test the full dashboard;
manually check application actions, persistence, and CSV import/export too.

## Build the Linux AppImage

The current build script is specific to the developer's Linux setup. It
requires Bash and the GamesAme external drive mounted at:

```text
/run/media/ame/GamesAme
```

From the project folder, run:

```bash
npm run dist
```

The script installs pinned Electron and electron-builder versions under
`apps/job-tracker` on that drive. Dependencies, download caches, and temporary
build files stay there to save internal disk space. Internet access is
required to download dependencies and build tools when not already cached.

The Linux x86-64 AppImage and unpacked build are generated in the drive's
`apps` folder. With version `1.0.0`, launch the AppImage with:

```bash
/run/media/ame/GamesAme/apps/Jobtrack-1.0.0-x86_64.AppImage
```

If FUSE is unavailable, append `--appimage-extract-and-run`. Do not disable
the sandbox. Other computers must adapt the drive path in
`scripts/build-appimage.sh`; Windows and macOS packaging is not configured.

After the build has installed Electron, preview the current source in a
desktop window from the project folder with:

```bash
/run/media/ame/GamesAme/apps/job-tracker/node_modules/.bin/electron .
```

Close and reopen the window after editing; live reload is not configured.
Source changes do not update an existing AppImage until you rebuild it.
Bump `version` in `package.json` for a new release filename; rebuilding the
same version can replace the existing build.

See [AppImage notes](docs/appimage.md) for more details.

## Data, backups, and privacy

- Records are saved in `localStorage`, with no backend or cloud sync.
- Browser and Electron records are separate. Desktop records live in the
  user's home-folder application data, not on the external drive or inside
  the AppImage.
- Export CSV regularly and before changing browser profiles or updating the
  app. Clearing site/app data can remove saved records.
- To move records from browser to desktop, export CSV in the browser and
  import it in Electron. Import replaces existing records after confirmation.
- Core functionality is local, but Google Fonts makes external network
  requests when available. System fallback fonts are used offline.

## Repository hygiene

Keep source, tests, documentation, and `package-lock.json` in Git. Build
outputs, caches, dependencies, `.env` files, and default-named application
CSV exports are excluded by `.gitignore`.

Review `git status` before committing. Renamed exports and other personal
files are not automatically protected, and ignore rules do not remove files
already tracked by Git. Share AppImages through releases rather than
committing them into the source repository.
