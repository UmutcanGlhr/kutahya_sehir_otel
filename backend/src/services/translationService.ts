export type SupportedLanguage =
  | "tr"
  | "en"
  | "fa"
  | "ru"
  | "fr";

export const PUBLIC_LANGUAGES:
  SupportedLanguage[] = [
  "tr",
  "en",
  "fa",
  "ru",
  "fr",
];

export const TARGET_LANGUAGES:
  Exclude<
    SupportedLanguage,
    "tr"
  >[] = [
  "en",
  "fa",
  "ru",
  "fr",
];

type AzureTranslationItem = {
  translations?: {
    text?: string;
    to?: string;
  }[];
};

function getConfig() {
  const key =
    process.env
      .AZURE_TRANSLATOR_KEY
      ?.trim();

  const region =
    process.env
      .AZURE_TRANSLATOR_REGION
      ?.trim();

  const endpoint =
    (
      process.env
        .AZURE_TRANSLATOR_ENDPOINT ||
      "https://api.cognitive.microsofttranslator.com"
    )
      .trim()
      .replace(
        /\/+$/,
        ""
      );

  if (!key) {
    throw new Error(
      "AZURE_TRANSLATOR_KEY tanımlı değil."
    );
  }

  return {
    key,
    region,
    endpoint,
  };
}

export function normalizeLanguage(
  value: unknown
): SupportedLanguage {
  if (
    value === "en" ||
    value === "fa" ||
    value === "ru" ||
    value === "fr"
  ) {
    return value;
  }

  return "tr";
}

export async function translateTurkishTexts(
  texts: string[]
): Promise<
  Record<
    Exclude<
      SupportedLanguage,
      "tr"
    >,
    string[]
  >
> {
  const cleaned =
    texts.map(
      (text) =>
        String(
          text ?? ""
        ).trim()
    );

  const result = {
    en: Array(
      cleaned.length
    ).fill(""),
    fa: Array(
      cleaned.length
    ).fill(""),
    ru: Array(
      cleaned.length
    ).fill(""),
    fr: Array(
      cleaned.length
    ).fill(""),
  } satisfies Record<
    Exclude<
      SupportedLanguage,
      "tr"
    >,
    string[]
  >;

  const indexes =
    cleaned
      .map(
        (
          text,
          index
        ) => ({
          text,
          index,
        })
      )
      .filter(
        (item) =>
          item.text.length >
          0
      );

  if (
    indexes.length === 0
  ) {
    return result;
  }

  const {
    key,
    region,
    endpoint,
  } = getConfig();

  const params =
    new URLSearchParams({
      "api-version":
        "3.0",
      from: "tr",
    });

  for (
    const language of
    TARGET_LANGUAGES
  ) {
    params.append(
      "to",
      language
    );
  }

  const headers:
    Record<
      string,
      string
    > = {
    "Ocp-Apim-Subscription-Key":
      key,
    "Content-Type":
      "application/json; charset=UTF-8",
  };

  if (region) {
    headers[
      "Ocp-Apim-Subscription-Region"
    ] = region;
  }

  const response =
    await fetch(
      `${endpoint}/translate?${params.toString()}`,
      {
        method:
          "POST",
        headers,
        body:
          JSON.stringify(
            indexes.map(
              (item) => ({
                Text:
                  item.text,
              })
            )
          ),
      }
    );

  const data =
    (await response.json()) as
      AzureTranslationItem[] & {
        error?: {
          message?: string;
        };
      };

  if (!response.ok) {
    const message =
      (
        data as unknown as {
          error?: {
            message?: string;
          };
        }
      ).error?.message ||
      "Çeviri servisi hata verdi.";

    throw new Error(
      message
    );
  }

  indexes.forEach(
    (
      sourceItem,
      responseIndex
    ) => {
      const translations =
        data[
          responseIndex
        ]?.translations ||
        [];

      for (
        const translated of
        translations
      ) {
        const language =
          translated.to as
            | Exclude<
                SupportedLanguage,
                "tr"
              >
            | undefined;

        if (
          !language ||
          !TARGET_LANGUAGES.includes(
            language
          )
        ) {
          continue;
        }

        result[
          language
        ][
          sourceItem.index
        ] =
          translated.text ||
          "";
      }
    }
  );

  return result;
}

export async function translateTurkishRecord(
  source:
    Record<
      string,
      string
    >
): Promise<
  Record<
    SupportedLanguage,
    Record<
      string,
      string
    >
  >
> {
  const entries =
    Object.entries(
      source
    );

  const keys =
    entries.map(
      ([key]) =>
        key
    );

  const values =
    entries.map(
      (
        [
          ,
          value,
        ]
      ) =>
        String(
          value ?? ""
        )
    );

  const translated =
    await translateTurkishTexts(
      values
    );

  const result =
    {
      tr: {},
      en: {},
      fa: {},
      ru: {},
      fr: {},
    } as Record<
      SupportedLanguage,
      Record<
        string,
        string
      >
    >;

  keys.forEach(
    (
      key,
      index
    ) => {
      result.tr[
        key
      ] =
        values[
          index
        ];

      for (
        const language of
        TARGET_LANGUAGES
      ) {
        result[
          language
        ][
          key
        ] =
          translated[
            language
          ][
            index
          ] ||
          "";
      }
    }
  );

  return result;
}
