import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Eye,
  EyeOff,
  Trash2,
  Upload,
} from "lucide-react";

import {
  deleteAdminGalleryImage,
  getAdminGallery,
  getMediaUrl,
  reorderAdminGalleryImages,
  setAdminGalleryImageActive,
  uploadAdminGalleryImages,
  type AdminGalleryCategory,
  type AdminGalleryImage,
} from "../../lib/api";

/*
|--------------------------------------------------------------------------
| KATEGORİLER
|--------------------------------------------------------------------------
*/

const categories: {
  value: AdminGalleryCategory;
  label: string;
  description: string;
}[] = [
  {
    value: "hero",
    label: "Ana Sayfa / Hero",
    description:
      "Ana sayfanın en üstündeki büyük slider görselleri.",
  },

  {
    value: "kutahya",
    label: "Kütahya / Şehir",
    description:
      "Kütahya sayfasındaki Hero, tarihi noktalar, çini, mutfak ve Frig Vadisi görselleri.",
  },

  {
    value: "lobi",
    label: "Lobi",
    description:
      "Ana sayfadaki Otelin Yaşam Alanları bölümünün lobi görselleri.",
  },

  {
    value: "restoran",
    label: "Restoran",
    description:
      "Ana sayfadaki restoran alanı ve restoran galerisi.",
  },

  {
    value: "kahvalti",
    label: "Kahvaltı",
    description:
      "Ana sayfa kahvaltı alanı ve kahvaltı galerisi.",
  },

  {
    value: "genel",
    label: "Genel",
    description:
      "Ana sayfadaki otel tanıtım alanının büyük ve küçük görselleri.",
  },
];

/*
|--------------------------------------------------------------------------
| GÖRSELİN SİTEDE KULLANILDIĞI ALAN
|--------------------------------------------------------------------------
*/

function getUsageLabel(
  category: AdminGalleryCategory,
  index: number
) {
  const position =
    index + 1;

  if (
    category === "hero"
  ) {
    return `Hero Slider ${position}`;
  }

  if (
    category === "kutahya"
  ) {
    const kutahyaSlots = [
      "Kütahya Sayfası Hero",
      "Kütahya Kalesi",
      "Ulu Camii",
      "Çini Müzesi",
      "Germiyan Sokak",
      "Frig Vadisi Kartı",
      "Aizanoi Antik Kenti",
      "Çini Kültürü Büyük Görsel",
      "Kütahya Mutfağı Büyük Görsel",
      "Frig Vadisi Büyük Görsel",
    ];

    return (
      kutahyaSlots[
        index
      ] ||
      `Ek Kütahya Görseli ${position}`
    );
  }

  if (
    category === "lobi"
  ) {
    if (
      index === 0
    ) {
      return "Lobi Kapak Görseli";
    }

    return `Lobi Galeri ${position}`;
  }

  if (
    category ===
    "restoran"
  ) {
    if (
      index === 0
    ) {
      return "Restoran Kapak Görseli";
    }

    return `Restoran Galeri ${position}`;
  }

  if (
    category ===
    "kahvalti"
  ) {
    if (
      index === 0
    ) {
      return "Ana Sayfa Kahvaltı Görseli";
    }

    return `Kahvaltı Galeri ${position}`;
  }

  if (
    category === "genel"
  ) {
    if (
      index === 0
    ) {
      return "Otel Tanıtımı - Büyük Görsel";
    }

    if (
      index === 1
    ) {
      return "Otel Tanıtımı - Küçük Görsel";
    }

    return `Genel Galeri ${position}`;
  }

  return `Görsel ${position}`;
}

/*
|--------------------------------------------------------------------------
| COMPONENT
|--------------------------------------------------------------------------
*/

function AdminGallery() {
  const [
    images,
    setImages,
  ] =
    useState<
      AdminGalleryImage[]
    >([]);

  const [
    category,
    setCategory,
  ] =
    useState<AdminGalleryCategory>(
      "hero"
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    busy,
    setBusy,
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

  const fileInput =
    useRef<HTMLInputElement>(
      null
    );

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
        await getAdminGallery();

      setImages(
        result
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Galeri yüklenemedi."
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
  | SELECTED CATEGORY
  |--------------------------------------------------------------------------
  */

  const currentCategory =
    categories.find(
      (item) =>
        item.value ===
        category
    );

  /*
  |--------------------------------------------------------------------------
  | FILTERED IMAGES
  |--------------------------------------------------------------------------
  */

  const filtered =
    images
      .filter(
        (image) =>
          image.category ===
          category
      )
      .sort(
        (
          first,
          second
        ) =>
          first.sort_order -
          second.sort_order
      );

  /*
  |--------------------------------------------------------------------------
  | UPLOAD
  |--------------------------------------------------------------------------
  */

  async function handleUpload(
    event:
      ChangeEvent<HTMLInputElement>
  ) {
    const files =
      Array.from(
        event.target
          .files ||
          []
      );

    if (
      !files.length
    ) {
      return;
    }

    try {
      setBusy(true);
      setError("");
      setSuccess("");

      await uploadAdminGalleryImages(
        category,
        files
      );

      await load();

      setSuccess(
        `${files.length} görsel başarıyla yüklendi.`
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Görseller yüklenemedi."
      );
    } finally {
      setBusy(false);

      if (
        fileInput.current
      ) {
        fileInput.current.value =
          "";
      }
    }
  }

  /*
  |--------------------------------------------------------------------------
  | ACTIVE / PASSIVE
  |--------------------------------------------------------------------------
  */

  async function toggleActive(
    image:
      AdminGalleryImage
  ) {
    try {
      setBusy(true);
      setError("");
      setSuccess("");

      const updated =
        await setAdminGalleryImageActive(
          image.id,
          !image.active
        );

      setImages(
        (current) =>
          current.map(
            (item) =>
              item.id ===
              updated.id
                ? updated
                : item
          )
      );

      setSuccess(
        updated.active
          ? "Görsel sitede aktif edildi."
          : "Görsel sitede pasif edildi."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Durum değiştirilemedi."
      );
    } finally {
      setBusy(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | DELETE
  |--------------------------------------------------------------------------
  */

  async function remove(
    imageId: number
  ) {
    if (
      !window.confirm(
        "Bu görsel kalıcı olarak silinsin mi?"
      )
    ) {
      return;
    }

    try {
      setBusy(true);
      setError("");
      setSuccess("");

      await deleteAdminGalleryImage(
        imageId
      );

      setImages(
        (current) =>
          current.filter(
            (image) =>
              image.id !==
              imageId
          )
      );

      setSuccess(
        "Görsel silindi."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Görsel silinemedi."
      );
    } finally {
      setBusy(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | REORDER
  |--------------------------------------------------------------------------
  */

  async function move(
    index: number,
    direction:
      | "left"
      | "right"
  ) {
    const next =
      [...filtered];

    const target =
      direction ===
      "left"
        ? index - 1
        : index + 1;

    if (
      target < 0 ||
      target >=
        next.length
    ) {
      return;
    }

    const temporary =
      next[index];

    next[index] =
      next[target];

    next[target] =
      temporary;

    try {
      setBusy(true);
      setError("");
      setSuccess("");

      await reorderAdminGalleryImages(
        next.map(
          (image) =>
            image.id
        )
      );

      await load();

      setSuccess(
        "Galeri sırası güncellendi."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Sıralama değiştirilemedi."
      );
    } finally {
      setBusy(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (
    loading
  ) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-black/10 border-t-[#b4915c]" />

          <p className="mt-5 text-[9px] font-semibold tracking-[0.2em] text-[#77736b]">
            GALERİ
            YÜKLENİYOR...
          </p>
        </div>
      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | RENDER
  |--------------------------------------------------------------------------
  */

  return (
    <div>

      {/* ================================================================ */}
      {/* PAGE HEADER */}
      {/* ================================================================ */}

      <div className="mb-10">

        <div className="mb-4 flex items-center gap-3">

          <span className="h-px w-8 bg-[#a17d4c]" />

          <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
            OTEL GALERİSİ
          </span>

        </div>

        <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">

          Otel

          <span className="italic text-[#9d7b4e]">
            {" "}
            görselleri.
          </span>

        </h1>

        <p className="mt-5 max-w-[760px] text-sm leading-7 text-[#77736b]">
          Ana sayfa, Kütahya,
          lobi, restoran,
          kahvaltı ve otel
          görsellerini buradan
          yönetin. Görsellerin
          sırası sitedeki kullanım
          sırasını belirler.
        </p>

      </div>

      {/* ================================================================ */}
      {/* MAIN CARD */}
      {/* ================================================================ */}

      <div className="border border-black/[0.07] bg-white">

        {/* CATEGORY BAR */}

        <div className="flex flex-col justify-between gap-5 border-b border-black/[0.07] p-6 lg:flex-row lg:items-center">

          <div className="flex flex-wrap gap-2">

            {categories.map(
              (item) => (
                <button
                  key={
                    item.value
                  }
                  type="button"
                  onClick={() => {
                    setCategory(
                      item.value
                    );

                    setError("");
                    setSuccess("");
                  }}
                  className={`px-5 py-3 text-[8px] font-semibold tracking-[0.16em] transition ${
                    category ===
                    item.value
                      ? "bg-[#1b1c19] text-white"
                      : "bg-[#eee8dd] text-[#6e665d] hover:bg-[#ddd5c7]"
                  }`}
                >
                  {item.label.toUpperCase()}
                </button>
              )
            )}

          </div>

          {/* UPLOAD */}

          <div>

            <input
              ref={
                fileInput
              }
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={
                handleUpload
              }
            />

            <button
              type="button"
              disabled={
                busy
              }
              onClick={() =>
                fileInput
                  .current
                  ?.click()
              }
              className="flex h-12 items-center gap-3 bg-[#b4915c] px-6 text-[8px] font-semibold tracking-[0.16em] text-white transition hover:bg-[#1b1c19] disabled:cursor-not-allowed disabled:opacity-50"
            >

              <Upload
                size={15}
              />

              {busy
                ? "İŞLEM YAPILIYOR..."
                : "GÖRSEL YÜKLE"}

            </button>

          </div>

        </div>

        {/* ============================================================ */}
        {/* CATEGORY INFO */}
        {/* ============================================================ */}

        <div className="border-b border-black/[0.07] bg-[#f7f3ec] px-6 py-5">

          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

            <div>

              <span className="text-[8px] font-semibold tracking-[0.22em] text-[#a17d4c]">
                SEÇİLİ KATEGORİ
              </span>

              <h2 className="font-display mt-2 text-2xl text-[#222]">
                {
                  currentCategory
                    ?.label
                }
              </h2>

              <p className="mt-2 max-w-[700px] text-xs leading-6 text-[#77736b]">
                {
                  currentCategory
                    ?.description
                }
              </p>

            </div>

            <div className="shrink-0 border border-black/10 bg-white px-5 py-3">

              <span className="text-[8px] font-semibold tracking-[0.16em] text-[#9d7b4e]">
                TOPLAM
              </span>

              <span className="font-display ml-3 text-2xl text-[#222]">
                {
                  filtered.length
                }
              </span>

            </div>

          </div>

        </div>

        {/* ============================================================ */}
        {/* KÜTAHYA INFO */}
        {/* ============================================================ */}

        {category ===
          "kutahya" && (
          <div className="border-b border-[#b4915c]/20 bg-[#b4915c]/[0.07] px-6 py-5">

            <div className="max-w-[1000px]">

              <span className="text-[8px] font-semibold tracking-[0.2em] text-[#9b7948]">
                KÜTAHYA GÖRSEL
                SIRASI
              </span>

              <p className="mt-2 text-xs leading-6 text-[#6f6a61]">
                Bu kategoride
                görsellerin sırası
                doğrudan Kütahya
                sayfasındaki alanları
                belirler. Görselleri
                sağ ve sol oklarla
                taşıdığınızda kullanım
                alanı da otomatik
                değişir.
              </p>

            </div>

          </div>
        )}

        {/* ============================================================ */}
        {/* HERO INFO */}
        {/* ============================================================ */}

        {category ===
          "hero" && (
          <div className="border-b border-black/[0.07] bg-black/[0.025] px-6 py-4">

            <p className="text-xs leading-6 text-[#77736b]">
              Görseller soldan
              sağa doğru ana
              sayfadaki Hero
              slider'da oynatılır.
              İlk görsel slider'ın
              başlangıç
              görselidir.
            </p>

          </div>
        )}

        {/* ============================================================ */}
        {/* GENERAL INFO */}
        {/* ============================================================ */}

        {category ===
          "genel" && (
          <div className="border-b border-black/[0.07] bg-black/[0.025] px-6 py-4">

            <p className="text-xs leading-6 text-[#77736b]">
              1. görsel ana
              sayfadaki otel
              tanıtım bölümünde
              büyük görsel, 2.
              görsel ise küçük
              görsel olarak
              kullanılır.
            </p>

          </div>
        )}

        {/* ============================================================ */}
        {/* ALERTS */}
        {/* ============================================================ */}

        {(error ||
          success) && (
          <div className="p-6 pb-0">

            {error && (
              <div className="border-l-2 border-red-700 bg-red-50 px-5 py-4 text-xs text-red-800">
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-3 border-l-2 border-green-700 bg-green-50 px-5 py-4 text-xs text-green-800">

                <Check
                  size={16}
                />

                {success}

              </div>
            )}

          </div>
        )}

        {/* ============================================================ */}
        {/* IMAGES */}
        {/* ============================================================ */}

        {filtered.length ? (
          <div className="grid gap-5 p-6 sm:grid-cols-2 xl:grid-cols-3">

            {filtered.map(
              (
                image,
                index
              ) => {
                const usageLabel =
                  getUsageLabel(
                    category,
                    index
                  );

                return (
                  <div
                    key={
                      image.id
                    }
                    className={`overflow-hidden border bg-[#f6f2eb] transition ${
                      image.active
                        ? "border-black/[0.08]"
                        : "border-black/[0.05] opacity-75"
                    }`}
                  >

                    {/* IMAGE */}

                    <div className="relative h-[270px] overflow-hidden">

                      <img
                        src={
                          getMediaUrl(
                            image.image_url
                          )
                        }
                        alt={
                          usageLabel
                        }
                        className={`h-full w-full object-cover transition duration-500 ${
                          image.active
                            ? ""
                            : "opacity-35 grayscale"
                        }`}
                      />

                      {/* DARK GRADIENT */}

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />

                      {/* USAGE */}

                      <div className="absolute left-3 top-3 max-w-[75%]">

                        <span className="inline-block bg-[#b4915c] px-3 py-2 text-[7px] font-semibold tracking-[0.13em] text-white shadow-lg">
                          {usageLabel.toUpperCase()}
                        </span>

                      </div>

                      {/* NUMBER */}

                      <span className="absolute right-3 top-3 flex h-9 min-w-9 items-center justify-center bg-black/70 px-2 font-display text-lg text-white backdrop-blur-sm">
                        {String(
                          index +
                            1
                        ).padStart(
                          2,
                          "0"
                        )}
                      </span>

                      {/* ACTIVE STATUS */}

                      <div className="absolute bottom-3 left-3">

                        <span
                          className={`inline-flex items-center gap-2 px-3 py-2 text-[7px] font-semibold tracking-[0.12em] backdrop-blur-md ${
                            image.active
                              ? "bg-green-900/75 text-white"
                              : "bg-black/70 text-white/65"
                          }`}
                        >

                          {image.active ? (
                            <Eye
                              size={
                                11
                              }
                            />
                          ) : (
                            <EyeOff
                              size={
                                11
                              }
                            />
                          )}

                          {image.active
                            ? "AKTİF"
                            : "PASİF"}

                        </span>

                      </div>

                    </div>

                    {/* INFO */}

                    <div className="p-4">

                      <div className="mb-4">

                        <span className="text-[7px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                          SİTEDE
                          KULLANILDIĞI
                          ALAN
                        </span>

                        <h3 className="font-display mt-2 text-[22px] leading-tight text-[#222]">
                          {
                            usageLabel
                          }
                        </h3>

                        <p className="mt-2 text-[10px] leading-5 text-[#837d74]">
                          Sıra No:{" "}
                          {
                            index +
                            1
                          }
                        </p>

                      </div>

                      {/* ACTIVE BUTTON */}

                      <button
                        type="button"
                        disabled={
                          busy
                        }
                        onClick={() =>
                          toggleActive(
                            image
                          )
                        }
                        className={`flex h-10 w-full items-center justify-center gap-2 text-[8px] font-semibold tracking-[0.12em] transition disabled:opacity-50 ${
                          image.active
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-black/5 text-black/45 hover:bg-black/10"
                        }`}
                      >

                        {image.active ? (
                          <Eye
                            size={
                              14
                            }
                          />
                        ) : (
                          <EyeOff
                            size={
                              14
                            }
                          />
                        )}

                        {image.active
                          ? "SİTEDE AKTİF"
                          : "SİTEDE PASİF"}

                      </button>

                      {/* ACTIONS */}

                      <div className="mt-3 grid grid-cols-3 gap-2">

                        {/* LEFT */}

                        <button
                          type="button"
                          disabled={
                            busy ||
                            index ===
                              0
                          }
                          onClick={() =>
                            move(
                              index,
                              "left"
                            )
                          }
                          title="Sola taşı"
                          className="flex h-11 items-center justify-center border border-black/10 bg-white text-[#555] transition hover:bg-[#1b1c19] hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
                        >
                          <ArrowLeft
                            size={
                              15
                            }
                          />
                        </button>

                        {/* RIGHT */}

                        <button
                          type="button"
                          disabled={
                            busy ||
                            index ===
                              filtered.length -
                                1
                          }
                          onClick={() =>
                            move(
                              index,
                              "right"
                            )
                          }
                          title="Sağa taşı"
                          className="flex h-11 items-center justify-center border border-black/10 bg-white text-[#555] transition hover:bg-[#1b1c19] hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
                        >
                          <ArrowRight
                            size={
                              15
                            }
                          />
                        </button>

                        {/* DELETE */}

                        <button
                          type="button"
                          disabled={
                            busy
                          }
                          onClick={() =>
                            remove(
                              image.id
                            )
                          }
                          title="Görseli sil"
                          className="flex h-11 items-center justify-center border border-red-200 bg-white text-red-700 transition hover:bg-red-700 hover:text-white disabled:opacity-50"
                        >
                          <Trash2
                            size={
                              15
                            }
                          />
                        </button>

                      </div>

                    </div>

                  </div>
                );
              }
            )}

          </div>
        ) : (

          /* EMPTY */

          <div className="px-6 py-24 text-center">

            <Camera
              size={34}
              className="mx-auto text-black/15"
            />

            <span className="mt-6 block text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
              {
                currentCategory
                  ?.label
                  .toUpperCase()
              }
            </span>

            <p className="font-display mt-3 text-3xl text-[#333]">
              Bu kategoride
              henüz görsel yok.
            </p>

            <p className="mx-auto mt-3 max-w-[430px] text-xs leading-6 text-[#77736b]">
              Sağ üstteki
              Görsel Yükle
              butonuyla JPEG,
              PNG veya WEBP
              görseller
              ekleyebilirsiniz.
            </p>

            <button
              type="button"
              disabled={
                busy
              }
              onClick={() =>
                fileInput
                  .current
                  ?.click()
              }
              className="mx-auto mt-7 flex h-12 items-center gap-3 bg-[#b4915c] px-6 text-[8px] font-semibold tracking-[0.16em] text-white transition hover:bg-[#1b1c19]"
            >
              <Upload
                size={
                  15
                }
              />

              İLK GÖRSELİ
              YÜKLE
            </button>

          </div>
        )}

      </div>

    </div>
  );
}

export default AdminGallery;