# Advanced GitHub Profile + Playable Arcade

Repository: `wajahat-ali-mir-dev/wajahat-ali-mir-dev`

## What this package includes

- A redesigned, search-friendly profile README with descriptive headings, accessible image text and verified links from the previous profile context.
- Self-hosted GitHub stats, streak, language, contribution activity and achievement SVGs.
- Contribution Snake and Pac-Man / Breakout / Galaga animated SVG generators.
- A separate interactive HTML5 arcade with three playable games: Maze Munch, Brick Breaker and Orbit Defender.
- A GitHub Pages deployment workflow and weekly GitHub Actions dependency update configuration.

**Important platform limitation:** GitHub profile README content is rendered as Markdown/limited HTML. It does not execute custom JavaScript or host an interactive canvas inside the README. Contribution-game images are animated SVG visualizations, not playable controls. The README therefore links to the actual playable games hosted by GitHub Pages.

## Install into the profile repository

1. Download and extract the ZIP.
2. Copy the contents of `github_profile_advanced/` to the root of `wajahat-ali-mir-dev/wajahat-ali-mir-dev`.
3. Replace the existing `README.md` and add/replace all included folders. Keep the paths unchanged.
4. Commit the files to the repository's `main` branch.

Do not upload the outer ZIP folder itself as one nested directory. The contents of the package must become root-level repository files (`README.md`, `.github/`, `arcade/`, `profile/`, `scripts/`, `docs/`).

## Enable GitHub Pages for the interactive games

1. Open repository **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Commit/push the package to `main`, or manually run **Actions → Deploy Developer Arcade to GitHub Pages → Run workflow**. The workflow now requests Pages write permission and asks `configure-pages` to enable Pages when the site has not yet been created.
4. Wait for both `build` and `deploy` jobs to show **green / Success**. A run that says **Queued** or **Waiting** has not started yet; a red **Failure** is not a waiting state.
5. If GitHub still reports that Pages is not enabled, open **Settings → Pages**, choose **GitHub Actions** under **Build and deployment → Source**, save, and rerun the deployment workflow.

Expected Arcade URL:

`https://wajahat-ali-mir-dev.github.io/wajahat-ali-mir-dev/arcade/`

The three game links in the README point to this URL with a game query parameter. The arcade URL returns 404 until a successful Pages deployment has published the `site/arcade/` directory.

## Enable profile SVG refresh

1. Open **Settings → Actions → General**.
2. Under **Workflow permissions**, enable **Read and write permissions**. This is required only for the final publishing job to commit the generated SVG files.
3. Run **Actions → Refresh GitHub Profile Assets → Run workflow** on `main`.
4. Confirm that the workflow completes. Open the commit history for the `profile/` directory to see refreshed SVG assets.

The workflow has two jobs: generation runs with `contents: read`; the publish job receives `contents: write` only to commit generated SVGs. It uses the built-in `GITHUB_TOKEN`; no personal access token, password, API key or added repository secret is needed.

## Directory structure

```text
.
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       ├── deploy-arcade.yml
│       └── profile-assets.yml
├── arcade/
│   ├── assets/
│   │   ├── css/styles.css
│   │   └── js/
│   │       ├── main.js
│   │       └── games/
│   │           ├── maze.js
│   │           ├── breakout.js
│   │           └── space.js
│   ├── index.html
│   ├── og-image.png
│   ├── favicon.svg
│   ├── manifest.webmanifest
│   ├── robots.txt
│   └── sitemap.xml
├── docs/SETUP.md
├── package.json
├── tests/arcade-smoke.mjs
├── profile/                 # local SVGs referenced by README
├── scripts/
│   ├── generate_profile_assets.py
│   └── validate_profile_assets.py
└── README.md
```

## Game controls

- **Maze Munch:** arrow keys or WASD; touch D-pad on phones.
- **Brick Breaker:** left/right arrows or A/D; Space or tap to launch; mouse/touch pointer moves the paddle.
- **Orbit Defender:** arrow keys or WASD to move; Space to fire; touch D-pad and FIRE button on phones.

Best scores are stored in browser `localStorage` on the device being used. They are not sent to a server.

## Data accuracy and reliability

- Statistics are calculated from public repository data using GitHub's API.
- Language percentages are based on public repository language bytes; they are not a measurement of time spent coding.
- Contribution calendar and streak totals are calculated from the public contribution calendar.
- The generated milestone board is a custom profile graphic, not official GitHub trophy data.
- The generator creates placeholder files only when an asset is missing; on a temporary API failure, it preserves the last successful files instead of replacing them with placeholders.
- The workflow validates every SVG as XML before publication.
- GitHub Actions versions are major-tag pinned and Dependabot checks for newer releases weekly. Review updates before merging them.
- No external analytics, ad scripts, tracking pixels, backend or game-server connection is included. The Arcade itself is self-contained: no third-party scripts, fonts, analytics, advertising, game server or runtime API calls are required. GitHub API calls occur only inside the profile-asset workflow.

## Local testing

Run a local server from the repository root:

```bash
python -m http.server 8080
```

Open `http://localhost:8080/arcade/`. ES modules require HTTP(S), so do not open `index.html` directly using `file://`.

Run the arcade logic smoke tests and profile SVG validation:

```bash
npm run test:arcade
python scripts/validate_profile_assets.py
```

Asset validation alone:

```bash
python scripts/validate_profile_assets.py
```
