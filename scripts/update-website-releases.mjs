import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReleaseIndex } from "../website/lib/release-index.mjs";

const repository = process.env.GITHUB_REPOSITORY || "arminabdijs/video-player";
const token = process.env.GITHUB_TOKEN;

if (!token) {
  throw new Error("GITHUB_TOKEN is required to build the public release index.");
}
if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) {
  throw new Error("GITHUB_REPOSITORY must use the owner/name format.");
}

async function fetchReleases() {
  const allReleases = [];
  const [owner, name] = repository.split("/");

  for (let page = 1; page <= 20; page += 1) {
    const url = new URL(\`https://api.github.com/repos/\${owner}/\${name}/releases\`);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));

    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: \`Bearer \${token}\`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Aura-Player-Website-Release-Index"
      },
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      const detail = (await response.text()).slice(0, 1000);
      throw new Error(\`GitHub Releases API failed with HTTP \${response.status}: \${detail}\`);
    }

    const pageItems = await response.json();
    if (!Array.isArray(pageItems)) {
      throw new Error("GitHub Releases API returned an unexpected response.");
    }

    allReleases.push(...pageItems);
    if (pageItems.length < 100) return allReleases;
  }

  throw new Error("Release history exceeds the 2,000-release safety limit.");
}

const releases = await fetchReleases();
const index = createReleaseIndex(releases, {
  repository,
  generatedAt: new Date().toISOString()
});

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputPath = resolve(scriptDirectory, "../website/data/releases.json");
await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, \`\${JSON.stringify(index, null, 2)}\n\`, "utf8");

console.log(
  \`Wrote \${index.stableReleases.length} stable and \${index.preReleases.length} preview releases to \${outputPath}\`
);
