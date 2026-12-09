const ALLOWED_ASSETS = [
  ["windows", /\.exe$/i],
  ["debian", /\.deb$/i],
  ["appImage", /\.appimage$/i],
  ["checksums", /^SHA256SUMS\.txt$/i]
];

function isSafeGitHubUrl(value, prefix) {
  return typeof value === "string" && value.startsWith(prefix);
}

function normalizeAsset(asset, tagName, repository) {
  if (!asset || typeof asset.name !== "string") return null;
  const match = ALLOWED_ASSETS.find(([, pattern]) => pattern.test(asset.name));
  if (!match) return null;

  const prefix = \`https://github.com/\${repository}/releases/download/\${encodeURIComponent(tagName)}/\`;
  if (!isSafeGitHubUrl(asset.browser_download_url, prefix)) return null;

  const [type] = match;
  return {
    type,
    name: asset.name,
    size: Number.isFinite(asset.size) ? asset.size : 0,
    downloadCount: Number.isFinite(asset.download_count) ? asset.download_count : 0,
    downloadUrl: asset.browser_download_url
  };
}

function normalizeRelease(release, repository) {
  if (!release || release.draft === true || typeof release.tag_name !== "string") return null;
  const pagePrefix = \`https://github.com/\${repository}/releases/tag/\`;
  if (!isSafeGitHubUrl(release.html_url, pagePrefix)) return null;

  const assets = (Array.isArray(release.assets) ? release.assets : [])
    .map(asset => normalizeAsset(asset, release.tag_name, repository))
    .filter(Boolean);

  return {
    tagName: release.tag_name,
    name: typeof release.name === "string" && release.name.trim() ? release.name : release.tag_name,
    publishedAt: typeof release.published_at === "string" ? release.published_at : null,
    htmlUrl: release.html_url,
    prerelease: release.prerelease === true,
    body: typeof release.body === "string" ? release.body.slice(0, 12000) : "",
    assets
  };
}

export function createReleaseIndex(apiReleases, options = {}) {
  const repository = options.repository || "arminabdijs/video-player";
  const generatedAt = options.generatedAt || new Date().toISOString();
  const normalized = (Array.isArray(apiReleases) ? apiReleases : [])
    .map(release => normalizeRelease(release, repository))
    .filter(Boolean)
    .sort((a, b) => Date.parse(b.publishedAt || 0) - Date.parse(a.publishedAt || 0));

  return {
    schemaVersion: 1,
    generatedAt,
    repository,
    stableReleases: normalized.filter(release => !release.prerelease),
    preReleases: normalized.filter(release => release.prerelease)
  };
}
