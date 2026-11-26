/// <reference types="vite/client" />
/**
 * Drop-in art. Any image in /art-overrides whose path matches an exported art name replaces the
 * drawn art of that name: art-overrides/portraits/kael-happy.png replaces art/portraits/kael-happy.svg.
 * PNG, WebP, JPEG, GIF and SVG all work. Anything without an override keeps the drawn art.
 * The release build embeds the images in Oathbound.html. See art-overrides/README.md.
 */
let files: Record<string, string> = {};
try {
  files = import.meta.glob('/art-overrides/**/*.{png,webp,jpg,jpeg,gif,svg}', { eager: true, import: 'default', query: '?url' }) as Record<string, string>;
} catch {
  // outside Vite (the test and export scripts): no overrides, always the drawn art
}

const byName = new Map(Object.entries(files).map(([path, url]) => [path.replace(/^\/art-overrides\//, '').replace(/\.\w+$/, '').toLowerCase(), url]));

/** The URL of the first override that exists among these names (e.g. 'portraits/kael-happy'), if any. */
export function overrideFor(...names: (string | false | undefined)[]): string | undefined {
  for (const n of names) {
    if (!n) continue;
    const url = byName.get(n.toLowerCase());
    if (url) return url;
  }
  return undefined;
}

/** How many override images were found (shown in the sprite browser). */
export const overrideCount = byName.size;
