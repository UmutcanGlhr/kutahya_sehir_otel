import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  Save,
  Star,
  Trash2,
  Upload,
} from "lucide-react";

import {
  deleteAdminRoomImage,
  getAdminRooms,
  getMediaUrl,
  reorderAdminRoomImages,
  setAdminRoomCover,
  updateAdminRoom,
  syncAdminRoomTranslations,
  uploadAdminRoomImages,
  type AdminRoom,
  type AdminRoomImage,
  type UpdateAdminRoomData,
} from "../../lib/api";

function AdminRooms() {
  const [
    rooms,
    setRooms,
  ] = useState<
    AdminRoom[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    selectedRoom,
    setSelectedRoom,
  ] =
    useState<AdminRoom | null>(
      null
    );

  const [
    form,
    setForm,
  ] =
    useState<UpdateAdminRoomData | null>(
      null
    );

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    imageBusy,
    setImageBusy,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  const fileInputRef =
    useRef<HTMLInputElement>(
      null
    );

  /*
  |--------------------------------------------------------------------------
  | LOAD
  |--------------------------------------------------------------------------
  */

  async function loadRooms() {
    try {
      setLoading(true);
      setError("");

      const result =
        await getAdminRooms();

      const normalized =
        result.map(
          (room) => ({
            ...room,

            images:
              room.images ||
              [],
          })
        );

      setRooms(
        normalized
      );

      if (
        normalized.length >
          0 &&
        !selectedRoom
      ) {
        selectRoom(
          normalized[0]
        );
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Odalar alınamadı."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | SELECT ROOM
  |--------------------------------------------------------------------------
  */

  function selectRoom(
    room: AdminRoom
  ) {
    const normalized = {
      ...room,

      images:
        room.images || [],
    };

    setSelectedRoom(
      normalized
    );

    setForm({
      name:
        room.name || "",

      description:
        room.description ||
        "",

      capacity:
        Number(
          room.capacity
        ) || 1,

      size:
        Number(
          room.size
        ) || 1,

      bed:
        room.bed || "",

      basePrice:
        Number(
          room.base_price
        ) || 0,

      active:
        room.active,
    });

    setError("");
    setSuccess("");
  }

  /*
  |--------------------------------------------------------------------------
  | UPDATE FIELD
  |--------------------------------------------------------------------------
  */

  function updateField<
    K extends keyof UpdateAdminRoomData
  >(
    field: K,
    value:
      UpdateAdminRoomData[K]
  ) {
    setForm(
      (current) => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          [field]: value,
        };
      }
    );
  }

  /*
  |--------------------------------------------------------------------------
  | UPDATE IMAGES LOCAL STATE
  |--------------------------------------------------------------------------
  */

  function applyImages(
    images:
      AdminRoomImage[]
  ) {
    if (!selectedRoom) {
      return;
    }

    const updatedRoom = {
      ...selectedRoom,
      images,
    };

    setSelectedRoom(
      updatedRoom
    );

    setRooms(
      (current) =>
        current.map(
          (room) =>
            room.id ===
            updatedRoom.id
              ? updatedRoom
              : room
        )
    );
  }

  /*
  |--------------------------------------------------------------------------
  | SAVE ROOM
  |--------------------------------------------------------------------------
  */

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !selectedRoom ||
      !form ||
      saving || imageBusy
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const result =
        await updateAdminRoom(
          selectedRoom.id,
          form
        );

      const textChanged = form.name !== selectedRoom.name || form.description !== (selectedRoom.description || "") || form.bed !== (selectedRoom.bed || "");
      const updatedRoom = {
        ...result.room,

        images:
          result.room
            .images ||
          selectedRoom.images ||
          [],
      };

      setSuccess(result.message);
      if (textChanged) {
        try { await syncAdminRoomTranslations(selectedRoom.id); setSuccess(`${result.message} Çeviriler güncellendi.`); }
        catch { setError("Oda kaydedildi ancak diğer dil çevirileri güncellenemedi. Çeviri ayarlarını kontrol edin."); }
      }

      setRooms(
        (current) =>
          current.map(
            (room) =>
              room.id ===
              updatedRoom.id
                ? updatedRoom
                : room
          )
      );

      setSelectedRoom(
        updatedRoom
      );

      setForm({
        name:
          updatedRoom.name,

        description:
          updatedRoom
            .description ||
          "",

        capacity:
          Number(
            updatedRoom
              .capacity
          ),

        size:
          Number(
            updatedRoom
              .size
          ),

        bed:
          updatedRoom.bed ||
          "",

        basePrice:
          Number(
            updatedRoom
              .base_price
          ),

        active:
          updatedRoom.active,
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Oda kaydedilemedi."
      );
    } finally {
      setSaving(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | UPLOAD IMAGES
  |--------------------------------------------------------------------------
  */

  async function handleImageUpload(
    event:
      ChangeEvent<HTMLInputElement>
  ) {
    if (
      !selectedRoom || saving || imageBusy
    ) {
      return;
    }

    const files =
      Array.from(
        event.target
          .files || []
      );

    if (
      files.length === 0
    ) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      setImageBusy(true);

      const images =
        await uploadAdminRoomImages(
          selectedRoom.id,
          files
        );

      applyImages(
        images
      );

      setSuccess(
        `${files.length} fotoğraf başarıyla yüklendi.`
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Fotoğraflar yüklenemedi."
      );
    } finally {
      setImageBusy(false);

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          "";
      }
    }
  }

  /*
  |--------------------------------------------------------------------------
  | COVER
  |--------------------------------------------------------------------------
  */

  async function handleCover(
    imageId: number
  ) {
    if (
      !selectedRoom ||
      imageBusy || saving
    ) {
      return;
    }

    try {
      setImageBusy(true);
      setError("");

      const images =
        await setAdminRoomCover(
          selectedRoom.id,
          imageId
        );

      applyImages(
        images
      );

      setSuccess(
        "Kapak fotoğrafı değiştirildi."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Kapak fotoğrafı değiştirilemedi."
      );
    } finally {
      setImageBusy(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | DELETE
  |--------------------------------------------------------------------------
  */

  async function handleDeleteImage(
    imageId: number
  ) {
    if (
      !selectedRoom ||
      imageBusy || saving
    ) {
      return;
    }

    const approved =
      window.confirm(
        "Bu fotoğrafı silmek istediğinize emin misiniz?"
      );

    if (!approved) {
      return;
    }

    try {
      setImageBusy(true);
      setError("");

      const images =
        await deleteAdminRoomImage(
          selectedRoom.id,
          imageId
        );

      applyImages(
        images
      );

      setSuccess(
        "Fotoğraf silindi."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Fotoğraf silinemedi."
      );
    } finally {
      setImageBusy(false);
    }
  }

  /*
  |--------------------------------------------------------------------------
  | MOVE IMAGE
  |--------------------------------------------------------------------------
  */

  async function moveImage(
    index: number,
    direction:
      | "left"
      | "right"
  ) {
    if (
      !selectedRoom ||
      imageBusy || saving
    ) {
      return;
    }

    const images =
      [
        ...(selectedRoom.images ||
          []),
      ];

    const targetIndex =
      direction === "left"
        ? index - 1
        : index + 1;

    if (
      targetIndex < 0 ||
      targetIndex >=
        images.length
    ) {
      return;
    }

    const current =
      images[index];

    images[index] =
      images[targetIndex];

    images[targetIndex] =
      current;

    try {
      setImageBusy(true);
      setError("");

      const result =
        await reorderAdminRoomImages(
          selectedRoom.id,
          images.map(
            (image) =>
              image.id
          )
        );

      applyImages(
        result
      );

      setSuccess(
        "Fotoğraf sırası güncellendi."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Fotoğraflar sıralanamadı."
      );
    } finally {
      setImageBusy(false);
    }
  }

  const busy = saving || imageBusy;
  const buttonClass = "inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";
  const primaryClass = "inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50";
  const inputClass = "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500";
  const images = selectedRoom?.images || [];

  return (
    <div className="space-y-4 text-slate-900">
      <header>
        <h1 className="text-2xl font-semibold">Odalar</h1>
        <p className="mt-1 text-sm text-slate-500">Oda tiplerini, fiyatları ve fotoğrafları yönetin.</p>
      </header>
      {error && <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div role="status" className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{success}</div>}
      {loading ? <div className="rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-500">Odalar yükleniyor...</div> : (
        <div className="grid items-start gap-4 xl:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="min-w-0 overflow-hidden rounded-md border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold">Oda tipleri ({rooms.length})</div>
            {rooms.length === 0 && <p className="p-4 text-sm text-slate-500">Kayıtlı oda bulunamadı.</p>}
            {rooms.map(room => (
              <button key={room.id} type="button" disabled={busy} onClick={() => selectRoom(room)} aria-pressed={selectedRoom?.id === room.id} className={`w-full border-b border-slate-100 px-4 py-3 text-left last:border-b-0 disabled:opacity-60 ${selectedRoom?.id === room.id ? "bg-slate-100 ring-inset ring-1 ring-slate-300" : "hover:bg-slate-50"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{room.name}</span>
                  <span className={`rounded px-2 py-0.5 text-xs ${room.active ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>{room.active ? "Aktif" : "Pasif"}</span>
                </div>
                <div className="mt-1 flex justify-between gap-2 text-xs text-slate-500">
                  <span>{Number(room.base_price).toLocaleString("tr-TR")} ₺</span><span>{room.images?.length || 0} fotoğraf</span>
                </div>
              </button>
            ))}
          </aside>
          {selectedRoom && form ? (
            <div className="min-w-0 space-y-4">
              <form onSubmit={handleSubmit} className="rounded-md border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
                  <div><h2 className="text-base font-semibold">{selectedRoom.name}</h2><p className="text-xs text-slate-500">{selectedRoom.slug}</p></div>
                  <button type="submit" disabled={busy} className={primaryClass}><Save size={16}/>{saving ? "Kaydediliyor..." : "Odayı kaydet"}</button>
                </div>
                <fieldset disabled={busy} className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 disabled:opacity-70">
                  <label className="text-sm font-medium sm:col-span-2">Oda adı<input required className={inputClass} value={form.name} onChange={e => updateField("name",e.target.value)}/></label>
                  <label className="text-sm font-medium">Gecelik fiyat (₺)<input required type="number" min="0" step="0.01" className={inputClass} value={form.basePrice} onChange={e => updateField("basePrice", Number(e.target.value))}/></label>
                  <label className="text-sm font-medium">Kapasite<input required type="number" min="1" className={inputClass} value={form.capacity} onChange={e => updateField("capacity", Number(e.target.value))}/></label>
                  <label className="text-sm font-medium">Oda büyüklüğü (m²)<input required type="number" min="0" className={inputClass} value={form.size} onChange={e => updateField("size", Number(e.target.value))}/></label>
                  <label className="text-sm font-medium">Yatak bilgisi<input required className={inputClass} value={form.bed} onChange={e => updateField("bed", e.target.value)}/></label>
                  <label className="text-sm font-medium sm:col-span-2">Açıklama<textarea rows={4} className={inputClass} value={form.description} onChange={e => updateField("description",e.target.value)}/></label>
                  <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2"><input type="checkbox" checked={form.active} onChange={e => updateField("active",e.target.checked)} className="h-4 w-4 accent-slate-900"/> Web sitesinde göster</label>
                </fieldset>
              </form>
              <section className="rounded-md border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
                  <div><h2 className="text-base font-semibold">Oda fotoğrafları ({images.length})</h2><p className="text-xs text-slate-500">Fotoğraf işlemleri ayrı olarak kaydedilir.</p></div>
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImageUpload} disabled={busy} className="hidden"/>
                  <button type="button" disabled={busy} onClick={() => fileInputRef.current?.click()} className={buttonClass}><Upload size={16}/>{imageBusy ? "İşleniyor..." : "Fotoğraf yükle"}</button>
                </div>
                {images.length === 0 ? <p className="p-5 text-sm text-slate-500">Henüz fotoğraf yok.</p> : (
                  <div className="grid gap-3 p-4 sm:grid-cols-2 2xl:grid-cols-3">
                    {images.map((image,index) => (
                      <div key={image.id} className="min-w-0 overflow-hidden rounded-md border border-slate-200">
                        <div className="relative bg-slate-100"><img src={getMediaUrl(image.image_url)} alt={`${selectedRoom.name} - ${index+1}`} className="h-36 w-full object-cover" loading="lazy"/>{image.is_cover && <span className="absolute left-2 top-2 rounded bg-slate-900 px-2 py-1 text-xs text-white">Kapak</span>}<span className="absolute bottom-2 right-2 rounded bg-slate-900 px-2 py-1 text-xs text-white">{index+1}</span></div>
                        <div className="space-y-2 p-2">
                          {!image.is_cover && <button type="button" disabled={busy} onClick={() => handleCover(image.id)} className={`${buttonClass} w-full`}><Star size={14}/> Kapak yap</button>}
                          <div className="grid grid-cols-3 gap-2">
                            <button type="button" disabled={busy || index === 0} onClick={() => moveImage(index,"left")} className={buttonClass} title="Sola taşı" aria-label="Sola taşı"><ArrowLeft size={15}/></button>
                            <button type="button" disabled={busy || index === images.length-1} onClick={() => moveImage(index,"right")} className={buttonClass} title="Sağa taşı" aria-label="Sağa taşı"><ArrowRight size={15}/></button>
                            <button type="button" disabled={busy} onClick={() => handleDeleteImage(image.id)} className={`${buttonClass} !border-red-200 !text-red-700`} title="Fotoğrafı sil" aria-label="Fotoğrafı sil"><Trash2 size={15}/></button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : <div className="rounded-md border border-slate-200 bg-white p-5 text-sm text-slate-500">Düzenlemek için bir oda seçin.</div>}
        </div>
      )}
    </div>
  );
}

export default AdminRooms;
