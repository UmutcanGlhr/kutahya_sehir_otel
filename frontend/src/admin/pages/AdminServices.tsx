import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  Car,
  Check,
  Clock,
  Coffee,
  Eye,
  EyeOff,
  Save,
  Wifi,
} from "lucide-react";

import {
  getAdminServices,
  reorderAdminServices,
  updateAdminService,
  type AdminHotelService,
  type HotelServiceIcon,
  type UpdateAdminServiceData,
} from "../../lib/api";

function getServiceIcon(
  icon:
    HotelServiceIcon,
  size = 23
) {
  if (
    icon === "coffee"
  ) {
    return (
      <Coffee
        size={size}
      />
    );
  }

  if (
    icon === "clock"
  ) {
    return (
      <Clock
        size={size}
      />
    );
  }

  if (
    icon === "car"
  ) {
    return (
      <Car
        size={size}
      />
    );
  }

  return (
    <Wifi
      size={size}
    />
  );
}

function AdminServices() {
  const [
    services,
    setServices,
  ] =
    useState<
      AdminHotelService[]
    >([]);

  const [
    forms,
    setForms,
  ] =
    useState<
      Record<
        number,
        UpdateAdminServiceData
      >
    >({});

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    busyId,
    setBusyId,
  ] =
    useState<
      number | null
    >(null);

  const [
    ordering,
    setOrdering,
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
        await getAdminServices();

      setServices(
        result
      );

      const nextForms:
        Record<
          number,
          UpdateAdminServiceData
        > = {};

      result.forEach(
        (service) => {
          nextForms[
            service.id
          ] = {
            title:
              service.title,

            description:
              service.description,

            icon:
              service.icon,

            active:
              service.active,
          };
        }
      );

      setForms(
        nextForms
      );
    } catch (error) {
      setError(
        error instanceof
          Error
          ? error.message
          : "Hizmetler yüklenemedi."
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
  | CHANGE FIELD
  |--------------------------------------------------------------------------
  */

  function updateField<
    K extends keyof UpdateAdminServiceData
  >(
    serviceId: number,
    field: K,
    value:
      UpdateAdminServiceData[K]
  ) {
    setForms(
      (current) => ({
        ...current,

        [serviceId]: {
          ...current[
            serviceId
          ],

          [field]:
            value,
        },
      })
    );

    setSuccess("");
    setError("");
  }

  /*
  |--------------------------------------------------------------------------
  | SAVE
  |--------------------------------------------------------------------------
  */

  async function saveService(
    event:
      FormEvent<HTMLFormElement>,
    serviceId: number
  ) {
    event.preventDefault();

    const form =
      forms[
        serviceId
      ];

    if (!form) {
      return;
    }

    try {
      setBusyId(
        serviceId
      );

      setError("");
      setSuccess("");

      const result =
        await updateAdminService(
          serviceId,
          form
        );

      setServices(
        (current) =>
          current.map(
            (service) =>
              service.id ===
              result.service.id
                ? result.service
                : service
          )
      );

      setSuccess(
        `${result.service.title} güncellendi.`
      );
    } catch (error) {
      setError(
        error instanceof
          Error
          ? error.message
          : "Hizmet kaydedilemedi."
      );
    } finally {
      setBusyId(
        null
      );
    }
  }

  /*
  |--------------------------------------------------------------------------
  | MOVE
  |--------------------------------------------------------------------------
  */

  async function move(
    index: number,
    direction:
      | "left"
      | "right"
  ) {
    const next =
      [...services];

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

    [
      next[index],
      next[target],
    ] = [
      next[target],
      next[index],
    ];

    try {
      setOrdering(
        true
      );

      setError("");
      setSuccess("");

      /*
       * Önce ekranda anında
       * yerini değiştir.
       */
      setServices(
        next
      );

      const result =
        await reorderAdminServices(
          next.map(
            (service) =>
              service.id
          )
        );

      setServices(
        result
      );

      setSuccess(
        "Hizmet sırası güncellendi."
      );
    } catch (error) {
      setError(
        error instanceof
          Error
          ? error.message
          : "Sıralama değiştirilemedi."
      );

      await load();
    } finally {
      setOrdering(
        false
      );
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

          <p className="mt-5 text-[9px] font-semibold tracking-[0.2em] text-black/35">
            HİZMETLER
            YÜKLENİYOR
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
            HİZMET YÖNETİMİ
          </span>
        </div>

        <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">
          Otel
          <span className="italic text-[#9d7b4e]">
            {" "}
            hizmetleri.
          </span>
        </h1>

        <p className="mt-5 max-w-[720px] text-sm leading-7 text-[#77736b]">
          Ana sayfada
          gösterilen hizmet
          kartlarının başlık,
          açıklama, ikon,
          görünürlük ve
          sıralamasını buradan
          yönetebilirsiniz.
        </p>
      </div>

      {/* ALERTS */}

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

      {/* SERVICES */}

      <div className="grid gap-6 xl:grid-cols-2">
        {services.map(
          (
            service,
            index
          ) => {
            const form =
              forms[
                service.id
              ];

            if (!form) {
              return null;
            }

            const saving =
              busyId ===
              service.id;

            return (
              <form
                key={
                  service.id
                }
                onSubmit={(
                  event
                ) =>
                  saveService(
                    event,
                    service.id
                  )
                }
                className="overflow-hidden border border-black/[0.08] bg-white"
              >
                {/* CARD HEADER */}

                <div className="flex items-center justify-between border-b border-black/[0.07] bg-[#f6f2eb] p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center bg-[#1d1e1b] text-[#c5a36d]">
                      {getServiceIcon(
                        form.icon
                      )}
                    </div>

                    <div>
                      <span className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                        HİZMET{" "}
                        {String(
                          index +
                            1
                        ).padStart(
                          2,
                          "0"
                        )}
                      </span>

                      <h2 className="font-display mt-1 text-2xl text-[#222]">
                        {
                          form.title
                        }
                      </h2>
                    </div>
                  </div>

                  <div
                    className={`flex items-center gap-2 px-3 py-2 text-[7px] font-semibold tracking-[0.13em] ${
                      form.active
                        ? "bg-green-50 text-green-700"
                        : "bg-black/5 text-black/40"
                    }`}
                  >
                    {form.active ? (
                      <Eye
                        size={
                          12
                        }
                      />
                    ) : (
                      <EyeOff
                        size={
                          12
                        }
                      />
                    )}

                    {form.active
                      ? "AKTİF"
                      : "PASİF"}
                  </div>
                </div>

                <div className="p-6">
                  {/* TITLE */}

                  <label className="block">
                    <span className="text-[8px] font-semibold tracking-[0.18em] text-[#77736b]">
                      BAŞLIK
                    </span>

                    <input
                      type="text"
                      value={
                        form.title
                      }
                      maxLength={
                        120
                      }
                      onChange={(
                        event
                      ) =>
                        updateField(
                          service.id,
                          "title",
                          event
                            .target
                            .value
                        )
                      }
                      className="mt-2 h-12 w-full border border-black/10 bg-[#faf8f4] px-4 text-sm outline-none transition focus:border-[#b4915c]"
                    />
                  </label>

                  {/* DESCRIPTION */}

                  <label className="mt-5 block">
                    <span className="text-[8px] font-semibold tracking-[0.18em] text-[#77736b]">
                      AÇIKLAMA
                    </span>

                    <textarea
                      value={
                        form.description
                      }
                      maxLength={
                        1000
                      }
                      rows={
                        4
                      }
                      onChange={(
                        event
                      ) =>
                        updateField(
                          service.id,
                          "description",
                          event
                            .target
                            .value
                        )
                      }
                      className="mt-2 w-full resize-none border border-black/10 bg-[#faf8f4] p-4 text-sm leading-6 outline-none transition focus:border-[#b4915c]"
                    />
                  </label>

                  {/* ICON */}

                  <label className="mt-5 block">
                    <span className="text-[8px] font-semibold tracking-[0.18em] text-[#77736b]">
                      İKON
                    </span>

                    <select
                      value={
                        form.icon
                      }
                      onChange={(
                        event
                      ) =>
                        updateField(
                          service.id,
                          "icon",
                          event
                            .target
                            .value as HotelServiceIcon
                        )
                      }
                      className="mt-2 h-12 w-full border border-black/10 bg-[#faf8f4] px-4 text-sm outline-none focus:border-[#b4915c]"
                    >
                      <option value="wifi">
                        Wi-Fi
                      </option>

                      <option value="coffee">
                        Kahvaltı /
                        Kahve
                      </option>

                      <option value="clock">
                        Saat /
                        Resepsiyon
                      </option>

                      <option value="car">
                        Araç /
                        Otopark
                      </option>
                    </select>
                  </label>

                  {/* ACTIVE */}

                  <div className="mt-5 flex items-center justify-between border border-black/[0.07] bg-[#faf8f4] p-4">
                    <div>
                      <div className="text-xs font-semibold text-[#333]">
                        Sitede Göster
                      </div>

                      <p className="mt-1 text-[10px] text-[#888078]">
                        Pasif hizmetler
                        ziyaretçilere
                        gösterilmez.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          service.id,
                          "active",
                          !form.active
                        )
                      }
                      className={`relative h-7 w-12 rounded-full transition ${
                        form.active
                          ? "bg-[#b4915c]"
                          : "bg-black/15"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
                          form.active
                            ? "left-6"
                            : "left-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* ACTIONS */}

                  <div className="mt-6 grid grid-cols-[48px_48px_1fr] gap-2">
                    <button
                      type="button"
                      disabled={
                        ordering ||
                        index ===
                          0
                      }
                      onClick={() =>
                        move(
                          index,
                          "left"
                        )
                      }
                      title="Öne taşı"
                      className="flex h-12 items-center justify-center border border-black/10 transition hover:bg-[#1d1e1b] hover:text-white disabled:opacity-20"
                    >
                      <ArrowLeft
                        size={
                          15
                        }
                      />
                    </button>

                    <button
                      type="button"
                      disabled={
                        ordering ||
                        index ===
                          services.length -
                            1
                      }
                      onClick={() =>
                        move(
                          index,
                          "right"
                        )
                      }
                      title="Arkaya taşı"
                      className="flex h-12 items-center justify-center border border-black/10 transition hover:bg-[#1d1e1b] hover:text-white disabled:opacity-20"
                    >
                      <ArrowRight
                        size={
                          15
                        }
                      />
                    </button>

                    <button
                      type="submit"
                      disabled={
                        saving
                      }
                      className="flex h-12 items-center justify-center gap-3 bg-[#1d1e1b] px-6 text-[8px] font-semibold tracking-[0.16em] text-white transition hover:bg-[#b4915c] disabled:opacity-50"
                    >
                      <Save
                        size={
                          14
                        }
                      />

                      {saving
                        ? "KAYDEDİLİYOR..."
                        : "DEĞİŞİKLİKLERİ KAYDET"}
                    </button>
                  </div>
                </div>
              </form>
            );
          }
        )}
      </div>
    </div>
  );
}

export default AdminServices;