import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createReleaseIndex } from "../website/lib/release-index.mjs";

const repository = "arminabdijs/video-player";

function release(overrides = {}) {
  return {
    tag_name: "v2.5.31",
    name: "Aura Player v2.5.31",
    draft: false,
    prerelease: false,
    published_at: "2026-12-08T10:00:00Z",
    html_url: `https://github.com/${repository}/releases/tag/v2.5.31`,
    body: "Release notes",
    assets: [
      { name: "Aura-Player-Setup-2.5.31-x64.exe", size: 1200, download_count: 7, browser_download_url: `https://github.com/${repository}/releases/download/v2.5.31/Aura-Player-Setup-2.5.31-x64.exe` },
      { name: "Aura-Player-2.5.31-amd64.deb", size: 2400, download_count: 5, browser_download_url: `https://github.com/${repository}/releases/download/v2.5.31/Aura-Player-2.5.31-amd64.deb` },
      { name: "Aura-Player-2.5.31-linux-x86_64.AppImage", size: 3600, download_count: 4, browser_download_url: `https://github.com/${repository}/releases/download/v2.5.31/Aura-Player-2.5.31-linux-x86_64.AppImage` },
      { name: "SHA256SUMS.txt", size: 500, download_count: 2, browser_download_url: `https://github.com/${repository}/releases/download/v2.5.31/SHA256SUMS.txt` }
    ],
    ...overrides
  };
}

test("creates separate stable and prerelease collections in newest-first order", () => {
  const index = createReleaseIndex([
    release({ tag_name: "v2.5.30", published_at: "2026-11-01T10:00:00Z", html_url: `https://github.com/${repository}/releases/tag/v2.5.30` }),
    release(),
    release({ tag_name: "v2.6.0-rc.1", prerelease: true, published_at: "2026-12-09T10:00:00Z", html_url: `https://github.com/${repository}/releases/tag/v2.6.0-rc.1` })
  ], { repository, generatedAt: "2026-12-09T00:00:00Z" });

  assert.equal(index.schemaVersion, 1);
  assert.equal(index.generatedAt, "2026-12-09T00:00:00Z");
  assert.deepEqual(index.stableReleases.map(item => item.tagName), ["v2.5.31", "v2.5.30"]);
  assert.deepEqual(index.preReleases.map(item => item.tagName), ["v2.6.0-rc.1"]);
});

test("maps only the supported installer and checksum assets", () => {
  const index = createReleaseIndex([release()], { repository });
  const assets = index.stableReleases[0].assets;
  assert.deepEqual(assets.map(asset => asset.type), ["windows", "debian", "appImage", "checksums"]);
  assert.equal(assets[0].size, 1200);
  assert.equal(assets[0].downloadCount, 7);
});

test("does not turn drafts, foreign URLs or unsupported packages into downloads", () => {
  const draft = release({ draft: true });
  const unsafe = release({
    assets: [
      { name: "Aura-Player-Setup.exe", size: 1, download_count: 0, browser_download_url: "https://example.com/Aura-Player-Setup.exe" },
      { name: "Aura-Player.rpm", size: 1, download_count: 0, browser_download_url: `https://github.com/${repository}/releases/download/v2.5.31/Aura-Player.rpm` }
    ]
  });
  const index = createReleaseIndex([draft, unsafe], { repository });
  assert.equal(index.stableReleases.length, 1);
  assert.equal(index.stableReleases[0].assets.length, 0);
});

test("keeps a release with a missing platform package honest", () => {
  const partial = release({
    assets: [
      { name: "Aura-Player-Setup.exe", size: 10, download_count: 1, browser_download_url: `https://github.com/${repository}/releases/download/v2.5.31/Aura-Player-Setup.exe` }
    ]
  });
  const index = createReleaseIndex([partial], { repository });
  const types = index.stableReleases[0].assets.map(asset => asset.type);
  assert.deepEqual(types, ["windows"]);
  assert.equal(types.includes("debian"), false);
  assert.equal(types.includes("appImage"), false);
});

test("returns a valid empty index when no release has been published", () => {
  const index = createReleaseIndex([], { repository, generatedAt: "2026-12-09T00:00:00Z" });
  assert.deepEqual(index.stableReleases, []);
  assert.deepEqual(index.preReleases, []);
});

test("installer buttons use direct GitHub asset URLs without a hidden iframe", () => {
  const html = readFileSync(resolve("website/index.html"), "utf8");
  const app = readFileSync(resolve("website/app.js"), "utf8");
  const emptyStart = html.indexOf('<div class="empty-release"');
  const emptyEnd = html.indexOf("</div>", emptyStart);
  const emptyState = emptyStart >= 0 && emptyEnd >= 0 ? html.slice(emptyStart, emptyEnd + 6) : "";

  assert.equal(html.includes('name="auraDownloadFrame"'), false, "downloads must not depend on a hidden iframe");
  assert.ok(app.includes("link.href = asset.downloadUrl"));
  assert.equal(app.includes('link.target = "auraDownloadFrame"'), false);
  assert.equal(app.includes('checksumLink.target = "auraDownloadFrame"'), false);
  assert.ok(app.includes("downloadStarting"));
  assert.equal(emptyState.includes("href="), false, "the no-release message must not redirect visitors to a GitHub page");
  assert.equal(app.includes("actions/workflows/"), false, "installer controls must never link to GitHub Actions");
});

test("main branch builds publish a versioned release only when that version is not already public", () => {
  const workflow = readFileSync(resolve(".github/workflows/release.yml"), "utf8");

  assert.ok(workflow.includes("branches:"));
  assert.ok(workflow.includes("- main"));
  assert.ok(workflow.includes("name: Check whether this version needs a public release"));
  assert.ok(workflow.includes("releases/tags/${tag_name}"));
  assert.ok(workflow.includes("needs.release-check.outputs.should_publish"));
  assert.ok(workflow.includes("target_commitish: ${{ github.sha }}"));
  assert.ok(workflow.includes("gh workflow run pages.yml"));
});

test("public README directs users to the product download page instead of Actions or the Releases index", () => {
  const readme = readFileSync(resolve("README.md"), "utf8");

  assert.ok(readme.includes("https://arminabdijs.github.io/video-player/"));
  assert.equal(readme.includes("github.com/arminabdijs/video-player/actions/workflows/"), false);
  assert.equal(/https:\/\/github\.com\/arminabdijs\/video-player\/releases(?:\/latest)?(?:[)"\\s]|$)/.test(readme), false);
});

test("download page exposes focused SEO metadata, semantic headings and structured data", () => {
  const html = readFileSync(resolve("website/index.html"), "utf8");
  const app = readFileSync(resolve("website/app.js"), "utf8");
  const seoCss = readFileSync(resolve("website/experience.css"), "utf8");

  assert.match(html, /<title>Aura Player Download \| Windows &amp; Linux Video Player<\/title>/);
  assert.match(html, /<meta name="description" content="Download Aura Player for Windows 10\/11 and Linux\./);
  assert.match(html, /rel="canonical" href="https:\/\/arminabdijs\.github\.io\/video-player\//);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /"@type": "SoftwareApplication"/);
  assert.match(html, /"@type": "FAQPage"/);
  assert.match(html, /id="download-heading"/);
  assert.match(html, /<h1><span data-i18n="heroTitleOne">A desktop video player<\/span>/);
  assert.match(app, /document\.title = localized\.pageTitle/);
  assert.match(app, /meta\[name="description"\]/);
  assert.match(seoCss, /prefers-reduced-motion: reduce/);
});

test("English and Persian download routes have reciprocal hreflang and locale-specific canonical metadata", () => {
  const english = readFileSync(resolve("website/index.html"), "utf8");
  const persian = readFileSync(resolve("website/fa/index.html"), "utf8");
  const sitemap = readFileSync(resolve("website/sitemap.xml"), "utf8");
  const app = readFileSync(resolve("website/app.js"), "utf8");

  assert.match(english, /hreflang="fa" href="https:\/\/arminabdijs\.github\.io\/video-player\/fa\//);
  assert.match(persian, /<html lang="fa" dir="rtl" data-default-language="fa">/);
  assert.match(persian, /<title>دانلود Aura Player برای ویندوز و لینوکس/);
  assert.match(persian, /<meta name="description" content="دانلود Aura Player/);
  assert.match(persian, /rel="canonical" href="https:\/\/arminabdijs\.github\.io\/video-player\/fa\//);
  assert.match(sitemap, /<loc>https:\/\/arminabdijs\.github\.io\/video-player\/fa\//);
  assert.match(sitemap, /hreflang="x-default"/);
  assert.match(app, /document\.documentElement\.dataset\.defaultLanguage/);
  assert.match(app, /new URL\("\.\/data\/releases\.json", import\.meta\.url\)/);
});
