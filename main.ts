// Deer Hut River: courier for the Boost-X hand-in list.
// The X posts themselves are the entry and carry the score; this program
// only checks POSTS.json honestly and mirrors it to /output unchanged.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const parsed: unknown = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8"));

function refuse(reason: string): never {
  throw new Error(`POSTS.json refused: ${reason}`);
}

if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
  refuse("top level must be an object");
}
const posts = (parsed as Record<string, unknown>).posts;
if (!Array.isArray(posts)) refuse("posts must be a list");
if (posts.length === 0) refuse("empty hand-in list");
if (posts.length > 4) refuse(`at most four posts allowed, found ${posts.length}`);

const ids = new Set<string>();
const address = /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/;
let handle = "";
for (const item of posts) {
  if (typeof item !== "string") refuse("every post must be an address string");
  const match = address.exec(item.trim());
  if (!match) refuse(`not an X post address: ${item}`);
  const owner = match[1];
  const id = match[2];
  if (owner.toLowerCase() === "makefunai") refuse("posts must be ours, never make.fun's own");
  if (handle === "") handle = owner;
  if (owner.toLowerCase() !== handle.toLowerCase()) refuse("all posts must share one account");
  if (ids.has(id)) refuse(`post ${id} named twice`);
  ids.add(id);
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`wrote ${posts.length} post(s) for @${handle}`);
