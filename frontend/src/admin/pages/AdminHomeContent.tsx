import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  Check,
  Save,
} from "lucide-react";

import {
  getAdminHomeContent,
  updateAdminHomeContent,
  type HomeContent,
} from "../../lib/api";

type FieldDefinition = {
  key: string;
  label: string;
  type?:
    | "text"
    | "textarea";
  rows?: number;
};

type SectionDefinition = {
  title: string;
  description: string;
  fields:
    FieldDefinition[];
};

const sections:
  SectionDefinition[] = [
  {
    title:
      "Otel Tanıtımı",

    description:
      "Ana sayfadaki büyük otel tanıtım alanının başlık ve açıklamaları.",

    fields: [
      {
        key:
          "intro_badge",
        label:
          "Üst Küçük Başlık",
      },
      {
        key:
          "intro_title",
        label:
          "Ana Başlık",
      },
      {
        key:
          "intro_title_accent",
        label:
          "İtalik Başlık",
      },
      {
        key:
          "intro_description_1",
        label:
          "Birinci Açıklama",
        type:
          "textarea",
        rows: 4,
      },
      {
        key:
          "intro_description_2",
        label:
          "İkinci Açıklama",
        type:
          "textarea",
        rows: 4,
      },
    ],
  },

  {
    title:
      "Odalar Bölümü",

    description:
      "Ana sayfadaki Odalarımız bölümünün başlık ve açıklaması.",

    fields: [
      {
        key:
          "rooms_badge",
        label:
          "Üst Küçük Başlık",
      },
      {
        key:
          "rooms_title",
        label:
          "Bölüm Başlığı",
      },
      {
        key:
          "rooms_description",
        label:
          "Açıklama",
        type:
          "textarea",
        rows: 4,
      },
    ],
  },

  {
    title:
      "Hizmetler Bölümü",

    description:
      "Hizmet kartlarının sol tarafındaki ana metinler.",

    fields: [
      {
        key:
          "services_badge",
        label:
          "Üst Küçük Başlık",
      },
      {
        key:
          "services_title",
        label:
          "Ana Başlık",
      },
      {
        key:
          "services_title_accent",
        label:
          "İtalik Başlık",
      },
      {
        key:
          "services_description",
        label:
          "Açıklama",
        type:
          "textarea",
        rows: 4,
      },
    ],
  },

  {
    title:
      "Kahvaltı Bölümü",

    description:
      "Kahvaltı görselinin yanındaki tanıtım metinleri.",

    fields: [
      {
        key:
          "breakfast_badge",
        label:
          "Üst Küçük Başlık",
      },
      {
        key:
          "breakfast_title",
        label:
          "Ana Başlık",
      },
      {
        key:
          "breakfast_title_accent",
        label:
          "İtalik Başlık",
      },
      {
        key:
          "breakfast_description",
        label:
          "Açıklama",
        type:
          "textarea",
        rows: 4,
      },
    ],
  },

  {
    title:
      "Kütahya Bölümü",

    description:
      "Ana sayfadaki Kütahya'yı keşfet alanının metinleri.",

    fields: [
      {
        key:
          "kutahya_badge",
        label:
          "Üst Küçük Başlık",
      },
      {
        key:
          "kutahya_title",
        label:
          "Ana Başlık",
      },
      {
        key:
          "kutahya_title_accent",
        label:
          "İtalik Başlık",
      },
      {
        key:
          "kutahya_description",
        label:
          "Açıklama",
        type:
          "textarea",
        rows: 4,
      },
    ],
  },

  {
    title:
      "Rezervasyon Alanı",

    description:
      "Ana sayfanın en altındaki rezervasyon çağrı metni.",

    fields: [
      {
        key:
          "reservation_title",
        label:
          "Ana Başlık",
      },
      {
        key:
          "reservation_title_accent",
        label:
          "İtalik Başlık",
      },
    ],
  },
];

function AdminHomeContent() {
  const [
    content,
    setContent,
  ] =
    useState<HomeContent>(
      {}
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    saving,
    setSaving,
  ] =
    useState(false);

  const [
    error,
    setError,
  ] =
    useState("");

  const [
    success,
    setSuccess,
  ] =
    useState("");

  /*
  |--------------------------------------------------------------------------
  | LOAD
  |--------------------------------------------------------------------------
  */

  async function load() {
    try {
      setLoading(true);
      setError("");

      const result =
        await getAdminHomeContent(
          "tr"
        );

      setContent(
        result
      );
    } catch (error) {
      setError(
        error instanceof
          Error
          ? error.message
          : "İçerikler yüklenemedi."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | UPDATE FIELD
  |--------------------------------------------------------------------------
  */

  function updateField(
    key: string,
    value: string
  ) {
    setContent(
      (current) => ({
        ...current,
        [key]:
          value,
      })
    );

    setError("");
    setSuccess("");
  }

  /*
  |--------------------------------------------------------------------------
  | SAVE
  |--------------------------------------------------------------------------
  */

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) {
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const message =
        await updateAdminHomeContent(
          content,
          "tr"
        );

      setSuccess(
        message
      );
    } catch (error) {
      setError(
        error instanceof
          Error
          ? error.message
          : "İçerikler kaydedilemedi."
      );
    } finally {
      setSaving(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-black/10 border-t-[#b4915c]" />

          <p className="mt-5 text-[9px] font-semibold tracking-[0.2em] text-black/35">
            ANA SAYFA
            YÜKLENİYOR...
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={
        handleSubmit
      }
    >
      {/* HEADER */}

      <div className="mb-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">

        <div>
          <div className="mb-4 flex items-center gap-3">

            <span className="h-px w-8 bg-[#a17d4c]" />

            <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
              İÇERİK YÖNETİMİ
            </span>

          </div>

          <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">

            Ana
            <span className="italic text-[#9d7b4e]">
              {" "}
              sayfa.
            </span>

          </h1>

          <p className="mt-5 max-w-[720px] text-sm leading-7 text-[#77736b]">
            Ana sayfadaki başlıkları,
            açıklamaları ve tanıtım
            metinlerini buradan
            düzenleyebilirsiniz.
          </p>
        </div>

        <button
          type="submit"
          disabled={
            saving
          }
          className="flex h-13 shrink-0 items-center justify-center gap-3 bg-[#1d1e1b] px-7 text-[8px] font-semibold tracking-[0.17em] text-white transition hover:bg-[#b4915c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save
            size={15}
          />

          {saving
            ? "KAYDEDİLİYOR..."
            : "TÜM DEĞİŞİKLİKLERİ KAYDET"}
        </button>

      </div>

      {/* ALERT */}

      {error && (
        <div className="mb-6 border-l-2 border-red-700 bg-red-50 px-5 py-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center gap-3 border-l-2 border-green-700 bg-green-50 px-5 py-4 text-xs text-green-800">

          <Check
            size={16}
          />

          {success}

        </div>
      )}

      {/* LANGUAGE */}

      <div className="mb-6 border border-black/[0.07] bg-[#f5f1e9] px-6 py-5">

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

          <div>
            <span className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
              DÜZENLENEN DİL
            </span>

            <div className="font-display mt-1 text-2xl text-[#222]">
              Türkçe
            </div>
          </div>

          <span className="text-[9px] tracking-[0.12em] text-[#77736b]">
            TR
          </span>

        </div>

      </div>

      {/* SECTIONS */}

      <div className="space-y-6">

        {sections.map(
          (section) => (
            <section
              key={
                section.title
              }
              className="border border-black/[0.07] bg-white"
            >

              {/* SECTION HEADER */}

              <div className="border-b border-black/[0.07] bg-[#f7f3ec] px-6 py-5">

                <h2 className="font-display text-[30px] text-[#222]">
                  {
                    section.title
                  }
                </h2>

                <p className="mt-2 max-w-[700px] text-xs leading-6 text-[#77736b]">
                  {
                    section.description
                  }
                </p>

              </div>

              {/* FIELDS */}

              <div className="grid gap-5 p-6 lg:grid-cols-2">

                {section.fields.map(
                  (field) => {

                    const value =
                      content[
                        field.key
                      ] || "";

                    const isTextarea =
                      field.type ===
                      "textarea";

                    return (
                      <label
                        key={
                          field.key
                        }
                        className={
                          isTextarea
                            ? "block lg:col-span-2"
                            : "block"
                        }
                      >

                        <span className="text-[8px] font-semibold tracking-[0.18em] text-[#77736b]">
                          {
                            field.label
                          }
                        </span>

                        {isTextarea ? (
                          <textarea
                            value={
                              value
                            }
                            rows={
                              field.rows ||
                              4
                            }
                            onChange={(
                              event
                            ) =>
                              updateField(
                                field.key,
                                event
                                  .target
                                  .value
                              )
                            }
                            className="mt-2 w-full resize-y border border-black/10 bg-[#faf8f4] p-4 text-sm leading-7 text-[#333] outline-none transition focus:border-[#b4915c]"
                          />
                        ) : (
                          <input
                            type="text"
                            value={
                              value
                            }
                            onChange={(
                              event
                            ) =>
                              updateField(
                                field.key,
                                event
                                  .target
                                  .value
                              )
                            }
                            className="mt-2 h-12 w-full border border-black/10 bg-[#faf8f4] px-4 text-sm text-[#333] outline-none transition focus:border-[#b4915c]"
                          />
                        )}

                      </label>
                    );
                  }
                )}

              </div>

            </section>
          )
        )}

      </div>

      {/* BOTTOM SAVE */}

      <div className="mt-8 flex justify-end">

        <button
          type="submit"
          disabled={
            saving
          }
          className="flex h-13 items-center justify-center gap-3 bg-[#b4915c] px-8 text-[8px] font-semibold tracking-[0.17em] text-white transition hover:bg-[#1d1e1b] disabled:opacity-50"
        >
          <Save
            size={15}
          />

          {saving
            ? "KAYDEDİLİYOR..."
            : "DEĞİŞİKLİKLERİ KAYDET"}
        </button>

      </div>

    </form>
  );
}

export default AdminHomeContent;