export const PUBLIC_LANGUAGES = [
    "tr",
    "en",
    "fa",
    "ru",
    "fr",
];
export const TARGET_LANGUAGES = [
    "en",
    "fa",
    "ru",
    "fr",
];
function getConfig() {
    const key = process.env
        .AZURE_TRANSLATOR_KEY
        ?.trim();
    const region = process.env
        .AZURE_TRANSLATOR_REGION
        ?.trim();
    const endpoint = (process.env
        .AZURE_TRANSLATOR_ENDPOINT ||
        "https://api.cognitive.microsofttranslator.com")
        .trim()
        .replace(/\/+$/, "");
    if (!key) {
        throw new Error("AZURE_TRANSLATOR_KEY tanımlı değil.");
    }
    return {
        key,
        region,
        endpoint,
    };
}
export function normalizeLanguage(value) {
    if (value === "en" ||
        value === "fa" ||
        value === "ru" ||
        value === "fr") {
        return value;
    }
    return "tr";
}
export async function translateTurkishTexts(texts) {
    const cleaned = texts.map((text) => String(text ?? "").trim());
    const result = {
        en: Array(cleaned.length).fill(""),
        fa: Array(cleaned.length).fill(""),
        ru: Array(cleaned.length).fill(""),
        fr: Array(cleaned.length).fill(""),
    };
    const indexes = cleaned
        .map((text, index) => ({
        text,
        index,
    }))
        .filter((item) => item.text.length >
        0);
    if (indexes.length === 0) {
        return result;
    }
    const { key, region, endpoint, } = getConfig();
    const params = new URLSearchParams({
        "api-version": "3.0",
        from: "tr",
    });
    for (const language of TARGET_LANGUAGES) {
        params.append("to", language);
    }
    const headers = {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/json; charset=UTF-8",
    };
    if (region) {
        headers["Ocp-Apim-Subscription-Region"] = region;
    }
    const response = await fetch(`${endpoint}/translate?${params.toString()}`, {
        method: "POST",
        headers,
        body: JSON.stringify(indexes.map((item) => ({
            Text: item.text,
        }))),
    });
    const data = (await response.json());
    if (!response.ok) {
        const message = data.error?.message ||
            "Çeviri servisi hata verdi.";
        throw new Error(message);
    }
    indexes.forEach((sourceItem, responseIndex) => {
        const translations = data[responseIndex]?.translations ||
            [];
        for (const translated of translations) {
            const language = translated.to;
            if (!language ||
                !TARGET_LANGUAGES.includes(language)) {
                continue;
            }
            result[language][sourceItem.index] =
                translated.text ||
                    "";
        }
    });
    return result;
}
export async function translateTurkishRecord(source) {
    const entries = Object.entries(source);
    const keys = entries.map(([key]) => key);
    const values = entries.map(([, value,]) => String(value ?? ""));
    const translated = await translateTurkishTexts(values);
    const result = {
        tr: {},
        en: {},
        fa: {},
        ru: {},
        fr: {},
    };
    keys.forEach((key, index) => {
        result.tr[key] =
            values[index];
        for (const language of TARGET_LANGUAGES) {
            result[language][key] =
                translated[language][index] ||
                    "";
        }
    });
    return result;
}
