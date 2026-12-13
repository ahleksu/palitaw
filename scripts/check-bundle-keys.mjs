// Fails a deploy when the built Worker holds an API key.
// The OpenNext build copies a local .env into next-env.mjs, so a key there goes live on Cloudflare.
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const KEY = /xai-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}/;

export function hasKey(text) {
  return KEY.test(text);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2] ?? ".open-next/cloudflare/next-env.mjs";
  if (!existsSync(file)) {
    console.error(`${file} does not exist. Run the OpenNext build first.`);
    process.exit(1);
  }
  if (hasKey(readFileSync(file, "utf8"))) {
    console.error(
      `${file} holds an API key, because the build read a local .env.\n` +
        "Move .env out of the project folder, run npm run deploy again, then move .env back.",
    );
    process.exit(1);
  }
  console.log("No API keys in the Worker build.");
}
