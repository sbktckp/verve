// Usage: node scripts/gallery-import.mjs <album-slug> <folder-with-photos>
// Resizes photos to web WebP into public/gallery/<slug>/ and writes
// src/lib/albums/<slug>.json (dimensions + tiny blur placeholders).
// Then edit the JSON labels and register the album in src/lib/gallery.ts.
// HEIC is not supported here: convert those to JPEG first.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const [slug, srcDir] = process.argv.slice(2);
if (!slug || !srcDir) {
  console.error("Usage: node scripts/gallery-import.mjs <album-slug> <folder>");
  process.exit(1);
}
const outDir = path.join("public", "albums", slug);
fs.mkdirSync(outDir, { recursive: true });
const jsonPath = path.join("src", "lib", "albums", `${slug}.json`);
const prev = fs.existsSync(jsonPath) ? JSON.parse(fs.readFileSync(jsonPath, "utf8")) : [];

const files = fs
  .readdirSync(srcDir)
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  .sort();

const photos = [];
for (const [i, f] of files.entries()) {
  const id = String(i + 1).padStart(2, "0");
  const img = sharp(path.join(srcDir, f)).rotate();
  const info = await img
    .clone()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 76 })
    .toFile(path.join(outDir, `${id}.webp`));
  const blur = (
    await img.clone().resize(14).webp({ quality: 40 }).toBuffer()
  ).toString("base64");
  const old = prev.find((p) => p.id === id);
  photos.push({
    id,
    width: info.width,
    height: info.height,
    label: old?.label ?? "",
    focus: old?.focus ?? "50% 50%",
    blur: `data:image/webp;base64,${blur}`,
  });
  console.log(id, f, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`);
}
fs.writeFileSync(jsonPath, JSON.stringify(photos, null, 2));
