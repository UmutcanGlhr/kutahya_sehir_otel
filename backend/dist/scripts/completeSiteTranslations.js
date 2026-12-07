import "dotenv/config";
import { readFile, writeFile, rename } from "node:fs/promises";
import { resolve } from "node:path";
import { translateTurkishTexts, TARGET_LANGUAGES } from "../services/translationService.js";
const file = resolve(process.cwd(), "../frontend/src/i18n/siteCopyCatalog.json");
const targets = TARGET_LANGUAGES;
async function main() {
    const catalog = JSON.parse(await readFile(file, "utf8"));
    const pending = Object.keys(catalog).filter(k => targets.some(l => !catalog[k][l]?.trim()));
    const chars = pending.reduce((n, s) => n + s.length, 0);
    console.log(`Sözlük: ${Object.keys(catalog).length}, eksik: ${pending.length}, çeviri girdisi: yaklaşık ${chars * targets.length} karakter (4 hedef dil).`);
    if (process.argv.includes("--check")) {
        if (pending.length)
            process.exitCode = 2;
        return;
    }
    if (pending.length) {
        if (!process.env.AZURE_TRANSLATOR_KEY?.trim())
            throw new Error("backend/.env içinde AZURE_TRANSLATOR_KEY eksik; mevcut çeviri servisini yapılandırın. Sözlük değiştirilmedi.");
        // One-time translation of public source text, not visitor or booking data.
        for (let start = 0; start < pending.length;) {
            let end = start;
            let length = 0;
            while (end < pending.length && end - start < 20 && (end === start || length + pending[end].length <= 6000)) {
                length += pending[end].length;
                end++;
            }
            const batch = pending.slice(start, end);
            const result = await translateTurkishTexts(batch);
            for (const [i, text] of batch.entries())
                for (const l of targets) {
                    if (catalog[text][l]?.trim())
                        continue;
                    const translated = result[l][i]?.trim();
                    if (!translated)
                        throw new Error(`Çeviri eksik (${l}); sözlük değiştirilmedi.`);
                    catalog[text][l] = translated;
                }
            start = end;
            console.log(`${start}/${pending.length} tamamlandı`);
        }
        await writeFile(`${file}.tmp`, JSON.stringify(catalog, null, 2) + "\n", "utf8");
        await rename(`${file}.tmp`, file);
    }
    console.log("Sabit metin sözlüğünde eksik dil kalmadı. Hukuki metinleri yayımlamadan önce kontrol edin.");
}
main().catch(e => { console.error(e instanceof Error ? e.message : "Çeviri başarısız."); process.exitCode = 1; });
