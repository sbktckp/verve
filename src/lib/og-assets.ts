import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

// Shared by every opengraph-image route so the font/logo fetch logic (and
// its cost) exists in exactly one place.
export async function loadAnton() {
  const css = await fetch(
    "https://fonts.googleapis.com/css2?family=Anton&display=swap"
  ).then((r) => r.text());
  const url = css.match(/src: url\(([^)]+)\)/)?.[1];
  if (!url) return null;
  return fetch(url).then((r) => r.arrayBuffer());
}

export async function loadLogo() {
  const buf = await readFile(
    path.join(process.cwd(), "public/brand/logo-cream.png")
  );
  return `data:image/png;base64,${buf.toString("base64")}`;
}
