import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Build once, serve static WebP directly, including on the very first visit.
// Limit memory/CPU during a release on the shared host.
sharp.concurrency(1);
const folder = "public/assets/responsive";
await mkdir(folder, { recursive: true });
const site = {};
const products = {};
let written = 0;

async function prepare(manifest, src, input, candidates, { quality = 78, thumbnails = false } = {}) {
  const { width, height } = await sharp(input).metadata();
  const widths = candidates.filter(size => size < width * 0.94);
  // Keep the full-size supplier WebP as-is. The 320px images already have
  // larger variants, so they only need true thumbnails for the admin/gallery.
  if (!thumbnails) widths.push(width);
  const options = { quality, effort: 4 };
  const id = createHash("sha256").update(input)
    .update(JSON.stringify([options, sharp.versions.sharp, sharp.versions.webp])).digest("hex").slice(0, 16);
  const original = !thumbnails && src.endsWith(".webp");
  manifest[src] = { id, widths, ...(manifest === site && { height }), ...(original && { original: width }) };
  for (const size of widths) {
    if (size === width && original) continue;
    const target = `${folder}/${id}-${size}.webp`;
    if (existsSync(target)) continue;
    const tmp = target + "." + process.pid + ".tmp";
    await sharp(input).resize({ width: size, withoutEnlargement: true }).webp(options).toFile(tmp);
    await rename(tmp, target);
    written++;
  }
}

// Only published asset directories belong here. Never scan uploads or import files.
const files = (await readdir("public/assets", { recursive: true })).sort();
for (const file of files) {
  const src = "/assets/" + file;
  if (/^(about|home|news|variants)\/[^/]+\.(jpg|png|webp)$/.test(file) ||
      /^catalog\/(beer|bird|meat\/(miratorg|primebeef))\/hero\.png$/.test(file) ||
      file === "catalog/meat/catalog-hero/bull-clean.png" || file === "catalog/meat/primebeef/cow.png") {
    const diagram = /map|bull-clean|cow\.png/.test(file);
    await prepare(site, src, await readFile("public" + src),
      diagram ? [768, 1080, 1440] : [192, 384, 576, 800, 1080, 1440], { quality: diagram ? 86 : 72 });
  } else if (/^catalog\/(beer|bird|meat\/(miratorg|primebeef))\/[^/]+\.png$/.test(file) ||
      /^catalog\/meat\/supplier-2026-11-23\/[^/]+\.webp$/.test(file)) {
    await prepare(products, src, await readFile("public" + src), [128, 192, 320, 480, 720, 960]);
  }
}

// Already-prepared sets include some CMS URLs. Read only their known local files.
for (const name of ["indilight", "aleksandrov", "snacks-primebeef"]) {
  const sets = JSON.parse(await readFile(`src/components/ProductImage/${name}-media.json`, "utf8"));
  for (const [src, variants] of Object.entries(sets)) {
    await prepare(products, src, await readFile("public" + variants[0].src), [128, 192], { thumbnails: true });
  }
}

// Both contact layouts use exactly the same 3x3 mosaic and attribution.
const tiles = await Promise.all(Array.from({ length: 9 }, async (_, i) => {
  const row = Math.floor(i / 3), col = i % 3;
  return { input: await readFile(`public/assets/contacts/map/${row}-${col}.png`), top: row * 256, left: col * 256 };
}));
const map = await sharp({ create: { width: 768, height: 768, channels: 3, background: "white" } })
  .composite(tiles).png().toBuffer();
await prepare(site, "/assets/contacts/map", map, [], { quality: 80 });

async function saveManifest(path, manifest) {
  const lines = Object.entries(manifest).map(([src, item]) => `  ${JSON.stringify(src)}: ${JSON.stringify(item)}`);
  const json = "{\n" + lines.join(",\n") + "\n}\n";
  if (!existsSync(path) || await readFile(path, "utf8") !== json) await writeFile(path, json);
}
await saveManifest("src/components/ResponsiveImage/site-media.json", site);
await saveManifest("src/components/ProductImage/catalog-media.json", products);
console.log(`Prepared ${written} new responsive images.`);
