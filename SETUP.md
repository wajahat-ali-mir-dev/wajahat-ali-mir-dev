# Install the profile README repair

This package is designed for the special GitHub profile repository:

`wajahat-ali-mir-dev/wajahat-ali-mir-dev`

## 1. Copy the files into the repository root

Extract this ZIP and upload/commit the included files while preserving their folders:

- Replace `README.md` in the profile repository with the included `README.md`.
- Add `.github/workflows/profile-assets.yml`.
- Add `scripts/generate_profile_assets.py`.
- Add the included `profile/` directory. It contains valid placeholder SVGs, so no image URL is broken while the first workflow is waiting to run.

Do not rename the `profile` directory or the SVG files. Their paths are used by the README.

## 2. Allow the workflow to write generated SVG files

In the repository, open **Settings → Actions → General → Workflow permissions** and select **Read and write permissions**. Save the setting.

The image-generation job requests `contents: read` only. A separate publishing job receives `contents: write` after generation is complete; it only downloads the generated files and commits them. The workflow uses the repository's built-in `GITHUB_TOKEN`; you do not need to create or paste a personal access token. The token is read from the workflow environment and is never written into the repository or printed by the script.

## 3. Run the workflow once

Open **Actions → Refresh GitHub Profile Assets → Run workflow** and run it on the `main` branch.

The workflow will:

1. Build GitHub statistics, top-language, streak, contribution-activity, and achievement SVGs locally.
2. Generate the animated contribution snake.
3. Generate Pac-Man, Breakout, and Galaga contribution animations.
4. Keep valid placeholder SVGs if an optional animation generator fails.
5. Upload the generated images as a short-lived workflow artifact.
6. Use a separate, write-enabled job to commit changed SVG files into `profile/` on the `main` branch.

After the first successful run, reload the GitHub profile page. Later updates run automatically once per day and whenever you change the README, generator script, or workflow.

## 4. Troubleshooting

- **Workflow cannot push:** confirm that repository workflow permissions are set to **Read and write** and that the workflow is running from `main`.
- **Stats render but contribution calendar is a placeholder:** open the workflow log and inspect the GraphQL contribution-calendar step output. The script intentionally leaves a valid SVG in place if GitHub does not return contribution data.
- **Snake or arcade image remains a placeholder:** check the corresponding optional generator step in the Actions log. The rest of the README assets still update independently.
- **Preview before first run:** placeholder SVGs are intentionally included and should render immediately after the files are committed.

## Design and security notes

- All README images are local SVG files committed to this repository; the README does not depend on live third-party image-card servers.
- No PAT, password, API key, or other manual secret is required.
- The workflow runs only for `main`. The generator job uses read-only repository permissions; only the separate publish job can write. Generated asset commits do not trigger another push run because the push filter watches only the README, script, and workflow files.
- The Snake action is referenced by its v3 major tag. The arcade generator is referenced by its v5.0.0 release tag. These are external Actions; review their upstream repositories before changing versions.
- The achievements image is a custom board calculated from public GitHub data, not a claim that the account has earned official GitHub achievement badges.
