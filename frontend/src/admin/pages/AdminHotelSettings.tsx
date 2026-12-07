import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  Save,
} from "lucide-react";

import {
  updateHotelInfo,
  type UpdateHotelInfoData,
} from "../../lib/api";

import {
  useHotel,
} from "../../context/HotelContext";

const emptyForm:
  UpdateHotelInfoData = {
    hotelName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    country: "",
    whatsapp: "",
    instagram: "",
    mapsUrl: "",
    breakfastStart: "",
    breakfastEnd: "",
    receptionText: "",
  };

function AdminHotelSettings() {
  const {
    hotel,
    loading,
    refreshHotel,
  } = useHotel();

  const [
    form,
    setForm,
  ] =
    useState<UpdateHotelInfoData>(
      emptyForm
    );

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    success,
    setSuccess,
  ] = useState("");

  const [
    error,
    setError,
  ] = useState("");

  /*
  |--------------------------------------------------------------------------
  | LOAD CURRENT HOTEL
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!hotel) {
      return;
    }

    setForm({
      hotelName:
        hotel.hotel_name ||
        "",

      phone:
        hotel.phone || "",

      email:
        hotel.email || "",

      address:
        hotel.address || "",

      city:
        hotel.city || "",

      country:
        hotel.country ||
        "",

      whatsapp:
        hotel.whatsapp ||
        "",

      instagram:
        hotel.instagram ||
        "",

      mapsUrl:
        hotel.maps_url ||
        "",

      breakfastStart:
        hotel.breakfast_start ||
        "",

      breakfastEnd:
        hotel.breakfast_end ||
        "",

      receptionText:
        hotel.reception_text ||
        "",
    });
  }, [hotel]);

  function updateField(
    field:
      keyof UpdateHotelInfoData,
    value: string
  ) {
    setForm(
      (current) => ({
        ...current,
        [field]: value,
      })
    );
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

    setSuccess("");
    setError("");

    try {
      setSaving(true);

      const result =
        await updateHotelInfo(
          form
        );

      setSuccess(
        result.message
      );

      /*
       * Context'i yeniden çek.
       * Header / Footer / Contact
       * anında güncellensin.
       */
      await refreshHotel();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Otel bilgileri kaydedilemedi."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass = "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500";
  const fields: { title: string; items: { key: keyof UpdateHotelInfoData; label: string; type?: string; placeholder?: string; full?: boolean; required?: boolean }[] }[] = [
    {title:"Temel bilgiler",items:[
      {key:"hotelName",label:"Otel adı",full:true,required:true},
      {key:"address",label:"Adres",full:true},
      {key:"city",label:"Şehir"},{key:"country",label:"Ülke"},
      {key:"mapsUrl",label:"Google Maps bağlantısı",placeholder:"https://...",full:true}
    ]},
    {title:"İletişim",items:[
      {key:"phone",label:"Telefon",type:"tel",placeholder:"0274 ..."},
      {key:"email",label:"E-posta",type:"email",placeholder:"info@..."},
      {key:"whatsapp",label:"WhatsApp",placeholder:"905..."},
      {key:"instagram",label:"Instagram",placeholder:"https://instagram.com/..."}
    ]},
    {title:"Hizmet saatleri",items:[
      {key:"breakfastStart",label:"Kahvaltı başlangıç",type:"time"},
      {key:"breakfastEnd",label:"Kahvaltı bitiş",type:"time"},
      {key:"receptionText",label:"Resepsiyon",placeholder:"7 Gün / 24 Saat",full:true}
    ]}
  ];

  return (
    <div className="space-y-4 text-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div><h1 className="text-2xl font-semibold">Otel Bilgileri</h1><p className="mt-1 text-sm text-slate-500">Web sitesinde gösterilen otel bilgilerini düzenleyin.</p></div>
        {hotel?.updated_at && <p className="text-xs text-slate-500">Son güncelleme: {new Date(hotel.updated_at).toLocaleString("tr-TR")}</p>}
      </header>
      {error && <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {success && <div role="status" className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{success}</div>}
      {loading ? <div className="rounded-md border border-slate-200 bg-white p-4 text-sm text-slate-500">Otel bilgileri yükleniyor...</div> : !hotel ? <div className="rounded-md border border-red-200 bg-white p-4 text-sm text-red-700">Otel bilgileri alınamadı. <button type="button" onClick={() => void refreshHotel()} className="ml-2 underline">Tekrar dene</button></div> : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white p-3 sm:px-5">
            <p className="text-sm text-slate-600">Değişiklikler kaydedildiğinde web sitesine yansır.</p>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"><Save size={16}/>{saving ? "Kaydediliyor..." : "Değişiklikleri kaydet"}</button>
          </div>
          <fieldset disabled={saving} className="grid items-start gap-4 xl:grid-cols-2 disabled:opacity-70">
            {fields.map(group => (
              <section key={group.title} className="min-w-0 rounded-md border border-slate-200 bg-white">
                <h2 className="border-b border-slate-200 px-4 py-3 text-base font-semibold sm:px-5">{group.title}</h2>
                <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
                  {group.items.map(field => (
                    <label key={field.key} className={`min-w-0 text-sm font-medium ${field.full ? "sm:col-span-2" : ""}`}>
                      {field.label}
                      <input type={field.type || "text"} value={form[field.key]} onChange={e => updateField(field.key,e.target.value)} required={field.required} placeholder={field.placeholder} className={inputClass}/>
                    </label>
                  ))}
                </div>
              </section>
            ))}
            <section className="min-w-0 rounded-md border border-slate-200 bg-white">
              <h2 className="border-b border-slate-200 px-4 py-3 text-base font-semibold sm:px-5">Önizleme</h2>
              <dl className="divide-y divide-slate-100 px-4 text-sm sm:px-5">
                {[["Otel adı",form.hotelName],["Telefon",form.phone],["E-posta",form.email],["Adres",form.address],["Konum",[form.city,form.country].filter(Boolean).join(" / ")]].map(([label,value]) => (
                  <div key={label} className="grid grid-cols-[100px_minmax(0,1fr)] gap-3 py-3"><dt className="text-slate-500">{label}</dt><dd className="break-words font-medium">{value || "—"}</dd></div>
                ))}
              </dl>
            </section>
          </fieldset>
        </form>
      )}
    </div>
  );
}

export default AdminHotelSettings;
