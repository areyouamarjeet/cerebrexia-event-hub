const pointers = import.meta.glob<{ url: string }>("../../assets/legacy/*.asset.json", { eager: true, import: "default" });
const imagesByFilename = new Map(Object.entries(pointers).map(([path, asset]) => [path.split("/").at(-1)?.replace(/\.asset\.json$/, ""), asset.url]));

/** Resolve copied catalogue photos, including image addresses in saved settings. */
export function legacyImage(filenameOrUrl: string): string {
  const filename = filenameOrUrl.split("/").at(-1)?.split(/[?#]/)[0];
  return imagesByFilename.get(filename) ?? filenameOrUrl;
}
