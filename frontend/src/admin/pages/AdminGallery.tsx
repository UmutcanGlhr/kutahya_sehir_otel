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

      setImages(result);
      return true;
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Galeri yüklenemedi."
      );
      return false;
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

    if (busy || !files.length) {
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

      if (!(await load())) return;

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
    if (busy) return;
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
      busy || !window.confirm(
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
    if (busy) return;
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

      if (!(await load())) return;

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

  const actionClass = "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="space-y-4 text-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Galeri</h1>
          <p className="mt-1 text-sm text-slate-500">Sitede kullanılan görselleri yönetin.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={actionClass} disabled={busy || loading} onClick={() => void load()}>
            Yenile
          </button>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={handleUpload} disabled={busy || loading} />
          <button type="button" disabled={busy || loading} onClick={() => fileInput.current?.click()} className="inline-flex h-9 items-center gap-2 rounded-md bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50">
            <Upload size={16} /> {busy ? "İşlem yapılıyor..." : "Görsel yükle"}
          </button>
        </div>
      </header>

      {error && <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {success && <div role="status" className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"><Check size={16} />{success}</div>}

      <section className="overflow-hidden rounded-md border border-slate-200 bg-white">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 p-3">
          {categories.map(item => (
            <button key={item.value} type="button" disabled={busy || loading} aria-pressed={category === item.value} onClick={() => { setCategory(item.value); setError(""); setSuccess(""); }} className={`rounded-md px-3 py-2 text-sm font-medium disabled:opacity-50 ${category === item.value ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
              {item.label} <span className="ml-1 text-xs opacity-75">({images.filter(image => image.category === item.value).length})</span>
            </button>
          ))}
        </div>
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">{currentCategory?.label}</h2>
            <p className="text-sm text-slate-500">{filtered.length} görsel · {filtered.filter(image => image.active).length} aktif</p>
          </div>
          <p className="mt-1 text-sm text-slate-500">{currentCategory?.description}</p>
          {category === "kutahya" && <p className="mt-2 rounded border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">Görsellerin sırası Kütahya sayfasındaki kullanım alanını belirler. Sıralamayı değiştirirken alan adlarını kontrol edin.</p>}
          {category === "hero" && <p className="mt-2 text-xs text-slate-600">İlk görsel slider'ın başlangıç görselidir.</p>}
          {category === "genel" && <p className="mt-2 text-xs text-slate-600">İlk görsel büyük, ikinci görsel küçük tanıtım görselidir.</p>}
        </div>

        {loading ? <p role="status" className="p-6 text-sm text-slate-500">Galeri yükleniyor...</p> : filtered.length ? (
          <div className="divide-y divide-slate-200">
            {filtered.map((image, index) => {
              const usageLabel = getUsageLabel(category, index);
              return (
                <div key={image.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
                  <span className="hidden w-8 shrink-0 text-center text-sm tabular-nums text-slate-500 sm:block">{index + 1}</span>
                  <img loading="lazy" src={getMediaUrl(image.image_url)} alt={usageLabel} className={`h-24 w-full shrink-0 rounded border border-slate-200 object-cover sm:w-36 ${image.active ? "" : "opacity-50"}`} />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold">{usageLabel}</p>
                    <p className="mt-1 text-xs text-slate-500">Sıra: {index + 1}</p>
                    <span className={`mt-1 inline-block rounded px-2 py-1 text-xs ${image.active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600"}`}>{image.active ? "Aktif" : "Pasif"}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" disabled={busy} onClick={() => void toggleActive(image)} className={actionClass}>
                      {image.active ? <EyeOff size={15} /> : <Eye size={15} />}{image.active ? "Gizle" : "Yayınla"}
                    </button>
                    <button type="button" disabled={busy || index === 0} onClick={() => void move(index, "left")} title="Öne taşı" aria-label={`${usageLabel}: öne taşı`} className={actionClass}><ArrowLeft size={16} /></button>
                    <button type="button" disabled={busy || index === filtered.length - 1} onClick={() => void move(index, "right")} title="Arkaya taşı" aria-label={`${usageLabel}: arkaya taşı`} className={actionClass}><ArrowRight size={16} /></button>
                    <button type="button" disabled={busy} onClick={() => void remove(image.id)} className="inline-flex h-9 items-center gap-2 rounded-md border border-red-200 px-3 text-sm text-red-700 hover:bg-red-50 disabled:opacity-40"><Trash2 size={15} />Sil</button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-sm text-slate-500">
            <Camera size={24} className="mx-auto mb-3 text-slate-400" />
            {error ? "Görseller alınamadı. Yenile düğmesini kullanın." : "Bu kategoride henüz görsel yok. JPEG, PNG veya WEBP yükleyebilirsiniz."}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminGallery;
