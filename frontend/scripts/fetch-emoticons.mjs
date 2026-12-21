// Downloads the original MSN Messenger emoticons into public/emoticons/.
//
// The pictures are © Microsoft, so they are deliberately not committed to this
// repository. They are extracted by https://github.com/bernzrdo/msn-emoticons
// (76 emoticons; animated ones are APNG). Run once:  npm run emoticons
// Without them the app falls back to emoji.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "emoticons");
const base = "https://raw.githubusercontent.com/bernzrdo/msn-emoticons/main/original";
const emoticons = JSON.parse(await readFile(join(root, "src", "data", "msnEmoticons.json"), "utf-8"));

await mkdir(outDir, { recursive: true });

let done = 0;
const failed = [];
const queue = [...emoticons];

const worker = async () => {
    for (let item = queue.shift(); item; item = queue.shift()) {
        try {
            const response = await fetch(`${base}/${item.file}.png`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            await writeFile(join(outDir, `${item.file}.png`), Buffer.from(await response.arrayBuffer()));
            done++;
        } catch (error) {
            failed.push(`${item.file}: ${error.message}`);
        }
    }
};

await Promise.all(Array.from({ length: 8 }, worker));

console.log(`Downloaded ${done}/${emoticons.length} emoticons to public/emoticons/`);
if (failed.length) {
    console.error(failed.join("\n"));
    process.exit(1);
}
