import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const scanRoots = ["src", "public", "data", "docs"];
const textExtensions = new Set([
  ".css",
  ".csv",
  ".html",
  ".json",
  ".md",
  ".mjs",
  ".ts",
  ".tsx",
  ".txt",
]);
const excludedDirectories = new Set(["private", "node_modules", "dist", "qa", ".research"]);
const fullMobileNumber = /(?<!\d)1[3-9]\d{9}(?!\d)/g;
const findings = [];

async function scanDirectory(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!excludedDirectories.has(entry.name)) await scanDirectory(path);
      continue;
    }
    if (!textExtensions.has(extname(entry.name))) continue;
    const content = await readFile(path, "utf8");
    const matches = content.match(fullMobileNumber);
    if (matches?.length) {
      findings.push(`${relative(root, path)}：发现 ${matches.length} 个未脱敏手机号`);
    }
  }
}

for (const directory of scanRoots) {
  await scanDirectory(join(root, directory));
}

if (findings.length) {
  console.error("隐私检查未通过：");
  findings.forEach((item) => console.error(`- ${item}`));
  process.exit(1);
}

console.log("隐私检查通过：公开源码与数据中未发现完整中国大陆手机号。");
