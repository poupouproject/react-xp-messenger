// Downloads the original MSN Messenger emoticons into public/emoticons/.
//
// The pictures are © Microsoft, so they are deliberately not committed to this
// repository. They are extracted by https://github.com/bernzrdo/msn-emoticons
// (76 emoticons; animated ones are APNG). Without them the app falls back to emoji.
//
// Runs by itself after `npm install` (--postinstall): only what is missing is
// downloaded, and a failure never breaks the install. Skipped in CI, so that the
// published builds don't contain the pictures. By hand:  npm run emoticons

import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const isPostinstall = process.argv.includes("--postinstall");
if (isPostinstall && process.env.CI && process.env.CI !== "false") {
    console.log("CI: MSN emoticons not downloaded");
    process.exit(0);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "emoticons");
const base = "https://raw.githubusercontent.com/bernzrdo/msn-emoticons/main/original";
const emoticons = JSON.parse(await readFile(join(root, "src", "data", "msnEmoticons.json"), "utf-8"));

await mkdir(outDir, { recursive: true });

let done = 0;
const failed = [];
const exists = (file) => access(join(outDir, `${file}.png`)).then(() => true, () => false);
const queue = [];
for (const item of emoticons) if (!isPostinstall || !(await exists(item.file))) queue.push(item);
const total = queue.length;

const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
        try {
            const response = await fetch(`${base}/${item.file}.png`, { signal: AbortSignal.timeout(15000) });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            await writeFile(join(outDir, `${item.file}.png`), Buffer.from(await response.arrayBuffer()));
            done++;
        } catch (error) {
            failed.push(`${item.file}: ${error.message}`);
        }
    }
};

await Promise.all(Array.from({ length: 8 }, worker));

if (total) console.log(`Downloaded ${done}/${total} emoticons to public/emoticons/`);
if (failed.length) {
    console.error(failed.join("\n"));
    if (isPostinstall) console.error("The app will show emoji instead. To try again: npm run emoticons");
    else process.exit(1);
}
