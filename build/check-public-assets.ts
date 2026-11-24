import { readdir } from "node:fs/promises";

const publicRoot = new URL("../public/", import.meta.url);
const publicFiles = [
  /^(?:favicon\.svg|theme-init\.js)$/,
  /^fonts\/[\w-]+\.(?:woff2|ttf|txt)$/,
  /^media\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.(?:webp|jpg|jpeg|png|avif|mp4|webm|mp3|ogg|wav)$/,
  /^documents\/[a-z0-9-]+\.pdf$/,
  /^(?:media|documents)\/README\.md$/,
];

export async function checkPublicAssets(directory = ""): Promise<void> {
  const entries = await readdir(new URL(directory, publicRoot), {
    withFileTypes: true,
  });
  for (const entry of entries) {
    const path = `${directory}${entry.name}`;
    if (entry.isDirectory() && /^[a-z0-9/-]+$/.test(path)) {
      await checkPublicAssets(`${path}/`);
    } else if (
      !entry.isFile() ||
      !publicFiles.some((rule) => rule.test(path))
    ) {
      throw new Error(
        `Unexpected public asset: ${path}. Keep source files outside public/.`,
      );
    }
  }
}
