# Aura Player website

This folder is the standalone, static product website. It is intentionally isolated from the Electron renderer at the repository root.

## Architecture

- 'index.html', 'styles.css', and 'app.js' deliver a dependency-free frontend with English and Persian UI.
- 'data/releases.json' is the generated, public release catalogue consumed by the browser.
- '../scripts/update-website-releases.mjs' fetches published releases with the workflow-scoped GitHub token, normalizes installer assets and writes the catalogue.
- 'website/lib/release-index.mjs' validates asset types and download URL origins before any link can be rendered.
- '.github/workflows/pages.yml' tests the catalogue code, generates the JSON file and deploys this directory to GitHub Pages.

The visitor's browser does not call the GitHub API. This avoids unauthenticated API rate limits and prevents the website from needing a private token.

## Downloads and release lifecycle

Only assets attached to a non-draft, published GitHub Release are eligible. The site recognizes:

- Windows x64: .exe
- Debian 13 amd64: .deb
- Compatible Linux x86-64: .AppImage
- Integrity file: SHA256SUMS.txt

The website never constructs a download URL from package.json, a Git tag, a workflow artifact, or a guessed filename. It uses each verified asset's browser_download_url from the Releases API. Incomplete releases remain incomplete in the UI; a missing package is shown as unavailable.

The Pages workflow refreshes the catalogue when:
- website or release-index source changes on main;
- a release is published manually;
- the desktop release workflow dispatches pages.yml after all release assets have been published successfully.

The explicit workflow_dispatch call is intentional: GitHub suppresses most downstream workflow triggers caused by GITHUB_TOKEN, but workflow_dispatch is a documented exception. The release workflow has only the additional actions: write permission needed to start the Pages workflow; the Pages job itself uses a read-only token to fetch public release metadata.

## Local preview

From the repository root:

~~~bash
npx serve website
~~~

The initial committed catalogue is intentionally empty when the repository has no public releases. To generate it locally, export a fine-scoped GitHub token with read access to repository contents and releases, then run:

~~~bash
GITHUB_REPOSITORY=arminabdijs/video-player GITHUB_TOKEN=YOUR_TOKEN node scripts/update-website-releases.mjs
~~~

Do not commit a personal access token or a generated catalogue containing private draft information.

## One-time GitHub Pages setup

Before the first production deployment, open the repository's **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Save the setting. The repository currently has Pages disabled, and the official configure-pages action cannot create the Pages site with the default GITHUB_TOKEN; do not put a personal token into this public repository.

After that one-time setting, the Pages workflow handles validation, release metadata generation and deployment automatically.

## Published URL

After the Pages workflow succeeds, the project site is:

https://arminabdijs.github.io/video-player/
