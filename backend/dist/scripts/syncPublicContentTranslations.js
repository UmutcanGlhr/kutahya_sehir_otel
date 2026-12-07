import "dotenv/config";
import { translateTurkishTexts, TARGET_LANGUAGES } from "../services/translationService.js";
import { db } from "../db.js";
async function main() {
    const [home, rooms, services] = await Promise.all([
        db.query("SELECT content_key, content_value FROM homepage_content WHERE language = 'tr'"),
        db.query("SELECT id, name, description, bed FROM rooms"),
        db.query("SELECT id, title, description FROM hotel_services"),
    ]);
    const items = [
        ...home.rows.map(r => ({ kind: "home", id: r.content_key, field: "", source: String(r.content_value ?? "") })),
        ...rooms.rows.flatMap(r => ["name", "description", "bed"].map(field => ({ kind: "room", id: r.id, field, source: String(r[field] ?? "") }))),
        ...services.rows.flatMap(r => ["title", "description"].map(field => ({ kind: "service", id: r.id, field, source: String(r[field] ?? "") }))),
    ];
    // Explicit one-time resync. Existing translations for these fields will be replaced.
    const unique = [...new Set(items.map(x => x.source).filter(x => x.trim()))];
    console.log(`${items.length} public content fields; estimated ${unique.reduce((n, s) => n + s.length, 0) * 4} input-target characters.`);
    if (process.argv.includes("--check"))
        return;
    if (!process.argv.includes("--apply"))
        throw new Error("Uygulamak için --apply kullanın. Bu işlem mevcut oda, hizmet ve ana sayfa çevirilerini yeniler.");
    if (unique.length && !process.env.AZURE_TRANSLATOR_KEY?.trim())
        throw new Error("Azure Translator anahtarı eksik.");
    const result = new Map();
    for (let i = 0; i < unique.length;) {
        let end = i, length = 0;
        while (end < unique.length && end - i < 20 && (end === i || length + unique[end].length <= 6000)) {
            length += unique[end].length;
            end++;
        }
        const batch = unique.slice(i, end), translated = await translateTurkishTexts(batch);
        batch.forEach((source, j) => { const values = {}; for (const lang of TARGET_LANGUAGES) {
            const text = translated[lang][j]?.trim();
            if (!text)
                throw new Error(`Eksik çeviri: ${lang}`);
            values[lang] = text;
        } result.set(source, values); });
        i = end;
    }
    const client = await db.connect();
    try {
        await client.query("BEGIN");
        for (const item of items)
            for (const lang of TARGET_LANGUAGES) {
                const value = item.source.trim() ? result.get(item.source)[lang] : "";
                if (item.kind === "home")
                    await client.query(`INSERT INTO homepage_content(content_key,language,content_value,updated_at) VALUES($1,$2,$3,CURRENT_TIMESTAMP) ON CONFLICT(content_key,language) DO UPDATE SET content_value=EXCLUDED.content_value,updated_at=CURRENT_TIMESTAMP`, [item.id, lang, value]);
                else
                    await client.query(`INSERT INTO entity_translations(entity_type,entity_id,field_key,language,content_value,updated_at) VALUES($1,$2,$3,$4,$5,CURRENT_TIMESTAMP) ON CONFLICT(entity_type,entity_id,field_key,language) DO UPDATE SET content_value=EXCLUDED.content_value,updated_at=CURRENT_TIMESTAMP`, [item.kind, item.id, item.field, lang, value]);
            }
        await client.query("COMMIT");
        console.log("Mevcut ziyaretçi içeriklerinin dört dil çevirisi güncellendi.");
    }
    catch (e) {
        await client.query("ROLLBACK");
        throw e;
    }
    finally {
        client.release();
    }
}
main().catch(e => { console.error(e instanceof Error ? e.message : "Senkronizasyon başarısız."); process.exitCode = 1; }).finally(() => db.end());
