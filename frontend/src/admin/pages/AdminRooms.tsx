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
  BedDouble,
  Camera,
  Check,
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
      saving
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

      const updatedRoom = {
        ...result.room,

        images:
          result.room
            .images ||
          selectedRoom.images ||
          [],
      };

      setSuccess(
        result.message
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
      !selectedRoom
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
      imageBusy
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
      imageBusy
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
      imageBusy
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
            ODALAR YÜKLENİYOR
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}

      <div className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-px w-8 bg-[#a17d4c]" />

          <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
            ODA YÖNETİMİ
          </span>
        </div>

        <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">
          Odaları

          <span className="italic text-[#9d7b4e]">
            {" "}
            yönetin.
          </span>
        </h1>

        <p className="mt-5 max-w-[720px] text-sm leading-7 text-[#77736b]">
          Oda bilgilerini,
          fiyatları ve
          fotoğraf galerilerini
          tek ekrandan
          yönetebilirsiniz.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[330px_1fr]">
        {/* ROOM LIST */}

        <aside className="border border-black/[0.07] bg-white">
          <div className="border-b border-black/[0.07] px-6 py-5">
            <p className="text-[8px] font-semibold tracking-[0.22em] text-[#9d7b4e]">
              OTEL ODALARI
            </p>

            <p className="mt-2 text-xs text-black/35">
              {rooms.length} oda
            </p>
          </div>

          <div>
            {rooms.map(
              (room) => {
                const active =
                  selectedRoom
                    ?.id ===
                  room.id;

                const cover =
                  room.images?.find(
                    (image) =>
                      image.is_cover
                  ) ||
                  room.images?.[0];

                return (
                  <button
                    key={
                      room.id
                    }
                    type="button"
                    onClick={() =>
                      selectRoom(
                        room
                      )
                    }
                    className={`w-full border-b border-black/[0.06] text-left transition ${
                      active
                        ? "bg-[#1b1c19] text-white"
                        : "bg-white text-[#222] hover:bg-[#f4f0e8]"
                    }`}
                  >
                    {cover && (
                      <div className="h-32 overflow-hidden">
                        <img
                          src={getMediaUrl(
                            cover.image_url
                          )}
                          alt={
                            room.name
                          }
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="px-6 py-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-display text-[23px] leading-none">
                            {
                              room.name
                            }
                          </p>

                          <p
                            className={`mt-2 text-[9px] tracking-[0.12em] ${
                              active
                                ? "text-white/35"
                                : "text-black/30"
                            }`}
                          >
                            {
                              room.slug
                            }
                          </p>
                        </div>

                        <span
                          className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                            room.active
                              ? "bg-green-500"
                              : "bg-red-500"
                          }`}
                        />
                      </div>

                      <div
                        className={`mt-5 flex items-center justify-between text-[10px] ${
                          active
                            ? "text-white/45"
                            : "text-black/40"
                        }`}
                      >
                        <span>
                          {Number(
                            room.base_price
                          ).toLocaleString(
                            "tr-TR"
                          )}{" "}
                          ₺
                        </span>

                        <span>
                          {
                            room.images
                              ?.length ||
                            0
                          }{" "}
                          fotoğraf
                        </span>
                      </div>
                    </div>
                  </button>
                );
              }
            )}
          </div>
        </aside>

        {/* RIGHT */}

        {selectedRoom &&
        form ? (
          <form
            onSubmit={
              handleSubmit
            }
            className="space-y-6"
          >
            {/* TOP */}

            <section className="bg-[#1b1c19] p-7 text-white sm:p-9">
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
                <div>
                  <p className="text-[8px] font-semibold tracking-[0.23em] text-[#c5a36d]">
                    SEÇİLİ ODA
                  </p>

                  <h2 className="font-display mt-3 text-[42px] leading-none">
                    {
                      form.name
                    }
                  </h2>

                  <p className="mt-3 text-[10px] tracking-[0.15em] text-white/30">
                    {
                      selectedRoom.slug
                    }
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      "active",
                      !form.active
                    )
                  }
                  className={`flex h-11 items-center gap-3 px-5 text-[9px] font-semibold tracking-[0.15em] ${
                    form.active
                      ? "bg-green-600"
                      : "bg-red-700"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-white" />

                  {form.active
                    ? "SİTEDE AKTİF"
                    : "SİTEDE PASİF"}
                </button>
              </div>
            </section>

            {/* ROOM INFO */}

            <section className="border border-black/[0.07] bg-white p-7 sm:p-9">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center bg-[#eee6d9] text-[#9d7b4e]">
                  <BedDouble
                    size={20}
                  />
                </div>

                <div>
                  <h3 className="font-display text-[28px] leading-none text-[#222]">
                    Oda Bilgileri
                  </h3>

                  <p className="mt-2 text-xs text-[#888278]">
                    Oda bilgilerini
                    düzenleyin.
                  </p>
                </div>
              </div>

              <div className="mt-9 grid gap-7 md:grid-cols-2">
                <TextField
                  label="ODA ADI"
                  value={
                    form.name
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "name",
                      value
                    )
                  }
                  full
                />

                <NumberField
                  label="GECELİK FİYAT (₺)"
                  value={
                    form.basePrice
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "basePrice",
                      value
                    )
                  }
                />

                <NumberField
                  label="KAPASİTE"
                  value={
                    form.capacity
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "capacity",
                      value
                    )
                  }
                />

                <NumberField
                  label="ODA BÜYÜKLÜĞÜ (m²)"
                  value={
                    form.size
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "size",
                      value
                    )
                  }
                />

                <TextField
                  label="YATAK BİLGİSİ"
                  value={
                    form.bed
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "bed",
                      value
                    )
                  }
                  placeholder="1 Çift Kişilik Yatak"
                  full
                />

                <div className="md:col-span-2">
                  <label className="text-[8px] font-semibold tracking-[0.18em] text-[#81796e]">
                    AÇIKLAMA
                  </label>

                  <textarea
                    rows={6}
                    value={
                      form.description
                    }
                    onChange={(
                      event
                    ) =>
                      updateField(
                        "description",
                        event
                          .target
                          .value
                      )
                    }
                    className="mt-3 w-full resize-none border border-black/10 bg-[#f8f5ef] p-5 text-sm leading-7 text-[#222] outline-none focus:border-[#a17d4c]"
                  />
                </div>
              </div>
            </section>

            {/* GALLERY */}

            <section className="border border-black/[0.07] bg-white p-7 sm:p-9">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#eee6d9] text-[#9d7b4e]">
                    <Camera
                      size={20}
                    />
                  </div>

                  <div>
                    <h3 className="font-display text-[28px] leading-none text-[#222]">
                      Oda Galerisi
                    </h3>

                    <p className="mt-2 text-xs text-[#888278]">
                      Kapak fotoğrafını ve
                      sıralamayı yönetin.
                    </p>
                  </div>
                </div>

                <div>
                  <input
                    ref={
                      fileInputRef
                    }
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={
                      handleImageUpload
                    }
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={
                      imageBusy
                    }
                    onClick={() =>
                      fileInputRef
                        .current
                        ?.click()
                    }
                    className="flex h-12 items-center gap-3 bg-[#1b1c19] px-5 text-[8px] font-semibold tracking-[0.16em] text-white transition hover:bg-[#b4915c] disabled:opacity-50"
                  >
                    <Upload
                      size={15}
                    />

                    {imageBusy
                      ? "İŞLENİYOR..."
                      : "FOTOĞRAF YÜKLE"}
                  </button>
                </div>
              </div>

              {selectedRoom
                .images
                ?.length ? (
                <div className="mt-8 grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
                  {selectedRoom.images.map(
                    (
                      image,
                      index
                    ) => (
                      <div
                        key={
                          image.id
                        }
                        className="overflow-hidden border border-black/[0.08] bg-[#f7f3ec]"
                      >
                        <div className="relative h-[220px] overflow-hidden bg-[#ddd6ca]">
                          <img
                            src={getMediaUrl(
                              image.image_url
                            )}
                            alt={`${selectedRoom.name} ${
                              index +
                              1
                            }`}
                            className="h-full w-full object-cover"
                          />

                          {image.is_cover && (
                            <span className="absolute left-3 top-3 bg-[#b4915c] px-3 py-2 text-[7px] font-semibold tracking-[0.14em] text-white">
                              KAPAK
                            </span>
                          )}

                          <span className="absolute bottom-3 right-3 bg-black/60 px-3 py-2 text-[8px] text-white">
                            {index +
                              1}
                          </span>
                        </div>

                        <div className="p-4">
                          {!image.is_cover && (
                            <button
                              type="button"
                              disabled={
                                imageBusy
                              }
                              onClick={() =>
                                handleCover(
                                  image.id
                                )
                              }
                              className="flex h-10 w-full items-center justify-center gap-2 border border-[#b4915c] text-[8px] font-semibold tracking-[0.12em] text-[#8f6d43] transition hover:bg-[#b4915c] hover:text-white"
                            >
                              <Star
                                size={13}
                              />

                              KAPAK YAP
                            </button>
                          )}

                          <div className="mt-3 grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              disabled={
                                imageBusy ||
                                index ===
                                  0
                              }
                              onClick={() =>
                                moveImage(
                                  index,
                                  "left"
                                )
                              }
                              className="flex h-10 items-center justify-center border border-black/10 text-black/50 transition hover:bg-[#eee7dc] disabled:opacity-20"
                            >
                              <ArrowLeft
                                size={14}
                              />
                            </button>

                            <button
                              type="button"
                              disabled={
                                imageBusy ||
                                index ===
                                  selectedRoom
                                    .images
                                    .length -
                                    1
                              }
                              onClick={() =>
                                moveImage(
                                  index,
                                  "right"
                                )
                              }
                              className="flex h-10 items-center justify-center border border-black/10 text-black/50 transition hover:bg-[#eee7dc] disabled:opacity-20"
                            >
                              <ArrowRight
                                size={14}
                              />
                            </button>

                            <button
                              type="button"
                              disabled={
                                imageBusy
                              }
                              onClick={() =>
                                handleDeleteImage(
                                  image.id
                                )
                              }
                              className="flex h-10 items-center justify-center border border-red-200 text-red-700 transition hover:bg-red-700 hover:text-white"
                            >
                              <Trash2
                                size={14}
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <div className="mt-8 border border-dashed border-black/15 px-6 py-14 text-center">
                  <Camera
                    size={29}
                    className="mx-auto text-black/15"
                  />

                  <p className="font-display mt-5 text-2xl text-[#333]">
                    Henüz fotoğraf yok.
                  </p>

                  <p className="mt-2 text-[10px] text-black/35">
                    Bu oda için ilk
                    fotoğrafı yükleyin.
                  </p>
                </div>
              )}
            </section>

            {/* STATUS */}

            {(error ||
              success) && (
              <div>
                {error && (
                  <div className="border-l-2 border-red-700 bg-red-50 px-5 py-4">
                    <p className="text-xs leading-6 text-red-800">
                      {error}
                    </p>
                  </div>
                )}

                {success && (
                  <div className="flex gap-3 border-l-2 border-green-700 bg-green-50 px-5 py-4">
                    <Check
                      size={17}
                      className="mt-1 shrink-0 text-green-700"
                    />

                    <p className="text-xs leading-6 text-green-800">
                      {
                        success
                      }
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* SAVE */}

            <div className="flex flex-col justify-between gap-5 border border-black/[0.07] bg-[#e9e2d6] p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                  DEĞİŞİKLİKLER
                </p>

                <p className="mt-2 text-xs text-[#77736b]">
                  Oda bilgilerini
                  kaydedin.
                </p>
              </div>

              <button
                type="submit"
                disabled={
                  saving
                }
                className="flex h-14 min-w-[250px] items-center justify-between bg-[#1b1c19] px-6 text-[9px] font-semibold tracking-[0.17em] text-white transition hover:bg-[#b4915c] disabled:opacity-50"
              >
                <span>
                  {saving
                    ? "KAYDEDİLİYOR..."
                    : "ODAYI KAYDET"}
                </span>

                <Save
                  size={16}
                />
              </button>
            </div>
          </form>
        ) : (
          <div className="flex min-h-[500px] items-center justify-center border border-black/[0.07] bg-white">
            <div className="text-center">
              <BedDouble
                size={30}
                className="mx-auto text-[#9d7b4e]"
              />

              <p className="font-display mt-5 text-3xl text-[#222]">
                Oda seçin.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  full,
}: {
  label: string;
  value: string;
  onChange:
    (
      value: string
    ) => void;
  placeholder?: string;
  full?: boolean;
}) {
  return (
    <div
      className={
        full
          ? "md:col-span-2"
          : ""
      }
    >
      <label className="text-[8px] font-semibold tracking-[0.18em] text-[#81796e]">
        {label}
      </label>

      <input
        type="text"
        value={value}
        required
        placeholder={
          placeholder
        }
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        className="mt-3 h-14 w-full border-0 border-b border-black/15 bg-transparent px-0 text-sm text-[#222] outline-none focus:border-[#a17d4c]"
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange:
    (
      value: number
    ) => void;
}) {
  return (
    <div>
      <label className="text-[8px] font-semibold tracking-[0.18em] text-[#81796e]">
        {label}
      </label>

      <input
        type="number"
        min="0"
        value={value}
        required
        onChange={(event) =>
          onChange(
            Number(
              event.target.value
            )
          )
        }
        className="mt-3 h-14 w-full border-0 border-b border-black/15 bg-transparent px-0 text-sm text-[#222] outline-none focus:border-[#a17d4c]"
      />
    </div>
  );
}

export default AdminRooms;