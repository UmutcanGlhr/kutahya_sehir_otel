import {
  useEffect,
  useRef,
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
  syncAdminServiceTranslations,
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
  const operationRef = useRef(false);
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

    if (!form || operationRef.current) {
      return;
    }

    try {
      operationRef.current = true;
      setBusyId(serviceId);

      setError("");
      setSuccess("");

      const previous = services.find(service => service.id === serviceId);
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

      setSuccess(`${result.service.title} güncellendi.`);
      if (!previous || previous.title !== form.title || previous.description !== form.description) {
        try { await syncAdminServiceTranslations(serviceId); setSuccess(`${result.service.title} ve çevirileri güncellendi.`); }
        catch { setError("Hizmet kaydedildi ancak diğer dil çevirileri güncellenemedi. Çeviri ayarlarını kontrol edin."); }
      }
    } catch (error) {
      setError(
        error instanceof
          Error
          ? error.message
          : "Hizmet kaydedilemedi."
      );
    } finally {
      operationRef.current = false;
      setBusyId(null);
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
    if (operationRef.current) return;
    const previous = services;
    const next = [...services];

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
      operationRef.current = true;
      setOrdering(true);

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

      setServices(previous);
    } finally {
      operationRef.current = false;
      setOrdering(false);
    }
  }

  const busy = ordering || busyId !== null;
  const fieldClass = "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500 disabled:bg-slate-100";
  const actionClass = "inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-40";

  return (
    <div className="space-y-4 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Hizmetler</h1>
          <p className="mt-1 text-sm text-slate-500">Hizmet bilgilerini, görünürlüğü ve yayın sırasını yönetin.</p>
        </div>
        <span className="text-sm text-slate-500">{services.length} hizmet</span>
      </div>
      {error && <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {success && <div role="status" className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800"><Check size={16} />{success}</div>}
      {loading ? <div className="rounded-md border border-slate-200 bg-white p-5 text-sm text-slate-500">Hizmetler yükleniyor...</div> : services.length === 0 ? (
        <div className="rounded-md border border-slate-200 bg-white p-5 text-sm text-slate-600">
          {error ? "Hizmetler alınamadı." : "Kayıtlı hizmet bulunamadı."}
          <button type="button" onClick={() => void load()} className={`${actionClass} ml-3`}>Yenile</button>
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((service, index) => {
            const form = forms[service.id];
            if (!form) return null;
            const saving = busyId === service.id;
            const dirty = form.title !== service.title || form.description !== service.description || form.icon !== service.icon || form.active !== service.active;
            return (
              <form key={service.id} onSubmit={(event) => void saveService(event, service.id)} className="overflow-hidden rounded-md border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="text-sm tabular-nums text-slate-500">{index + 1}.</span>
                    <span className="shrink-0 text-slate-600">{getServiceIcon(form.icon, 19)}</span>
                    <h2 className="break-words text-sm font-semibold">{form.title || "İsimsiz hizmet"}</h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {dirty && <span className="text-xs text-amber-700">Kaydedilmedi</span>}
                    <span className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${service.active ? "bg-green-50 text-green-700" : "bg-slate-200 text-slate-700"}`}>
                      {service.active ? <Eye size={13} /> : <EyeOff size={13} />}{service.active ? "Yayında" : "Pasif"}
                    </span>
                    <button type="button" title="Öne taşı" aria-label="Öne taşı" disabled={busy || index === 0} onClick={() => void move(index, "left")} className={actionClass}><ArrowLeft size={15} /></button>
                    <button type="button" title="Arkaya taşı" aria-label="Arkaya taşı" disabled={busy || index === services.length - 1} onClick={() => void move(index, "right")} className={actionClass}><ArrowRight size={15} /></button>
                  </div>
                </div>
                <fieldset disabled={busy} className="grid min-w-0 gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-slate-700">Başlık
                      <input type="text" maxLength={120} value={form.title} onChange={(event) => updateField(service.id, "title", event.target.value)} className={fieldClass} />
                    </label>
                    <label className="block text-sm font-medium text-slate-700">İkon
                      <select value={form.icon} onChange={(event) => updateField(service.id, "icon", event.target.value as HotelServiceIcon)} className={fieldClass}>
                        <option value="wifi">Wi-Fi</option>
                        <option value="coffee">Kahvaltı / Kahve</option>
                        <option value="clock">Saat / Resepsiyon</option>
                        <option value="car">Araç / Otopark</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-2 text-sm text-slate-700">
                      <input type="checkbox" checked={form.active} onChange={(event) => updateField(service.id, "active", event.target.checked)} className="h-4 w-4 accent-slate-900" /> Sitede göster
                    </label>
                  </div>
                  <label className="block text-sm font-medium text-slate-700">Açıklama
                    <textarea maxLength={1000} rows={4} value={form.description} onChange={(event) => updateField(service.id, "description", event.target.value)} className={`${fieldClass} resize-y leading-6`} />
                    <span className="mt-1 block text-right text-xs text-slate-500">{form.description.length}/1000</span>
                  </label>
                </fieldset>
                <div className="flex items-center justify-end border-t border-slate-200 px-4 py-3">
                  <button type="submit" disabled={busy || !dirty} className="flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"><Save size={15} />{saving ? "Kaydediliyor..." : "Kaydet"}</button>
                </div>
              </form>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminServices;
