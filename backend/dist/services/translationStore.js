import { PUBLIC_LANGUAGES, } from "./translationService.js";
export async function upsertEntityTranslations(client, entityType, entityId, translations) {
    for (const language of PUBLIC_LANGUAGES) {
        const fields = translations[language];
        for (const [fieldKey, contentValue,] of Object.entries(fields)) {
            await client.query(`
        INSERT INTO entity_translations (
          entity_type,
          entity_id,
          field_key,
          language,
          content_value,
          updated_at
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          CURRENT_TIMESTAMP
        )

        ON CONFLICT (
          entity_type,
          entity_id,
          field_key,
          language
        )

        DO UPDATE SET
          content_value =
            EXCLUDED.content_value,
          updated_at =
            CURRENT_TIMESTAMP
        `, [
                entityType,
                entityId,
                fieldKey,
                language,
                contentValue,
            ]);
        }
    }
}
