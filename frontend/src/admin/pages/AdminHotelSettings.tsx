import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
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

  if (loading) {
    return (
      <div className="flex min-h-[450px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-black/10 border-t-[#b4915c]" />

          <p className="mt-5 text-[9px] font-semibold tracking-[0.2em] text-black/35">
            OTEL BİLGİLERİ
            YÜKLENİYOR
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}
      <div className="mb-10 flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[#a17d4c]" />

            <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
              OTEL AYARLARI
            </span>
          </div>

          <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">
            Otel
            <span className="italic text-[#9d7b4e]">
              {" "}
              bilgileri.
            </span>
          </h1>

          <p className="mt-5 max-w-[700px] text-sm leading-7 text-[#77736b]">
            Burada yaptığınız
            değişiklikler
            doğrudan otel
            sitesine
            yansıtılır.
          </p>
        </div>

        {hotel?.updated_at && (
          <div className="border-l border-black/10 pl-5">
            <p className="text-[8px] font-semibold tracking-[0.2em] text-black/30">
              SON GÜNCELLEME
            </p>

            <p className="mt-2 text-xs text-[#555]">
              {new Date(
                hotel.updated_at
              ).toLocaleString(
                "tr-TR"
              )}
            </p>
          </div>
        )}
      </div>

      <form
        onSubmit={
          handleSubmit
        }
      >
        <div className="grid gap-6 xl:grid-cols-[1fr_0.65fr]">

          {/* LEFT */}
          <div className="space-y-6">

            {/* BASIC */}
            <section className="border border-black/[0.07] bg-white p-7 sm:p-9">
              <SectionTitle
                icon={
                  <MapPin
                    size={20}
                  />
                }
                title="Temel Bilgiler"
                description="Otel adı ve konum bilgileri"
              />

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <Field
                  label="OTEL ADI"
                  value={
                    form.hotelName
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "hotelName",
                      value
                    )
                  }
                  required
                  full
                />

                <Field
                  label="ADRES"
                  value={
                    form.address
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "address",
                      value
                    )
                  }
                  full
                />

                <Field
                  label="ŞEHİR"
                  value={
                    form.city
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "city",
                      value
                    )
                  }
                />

                <Field
                  label="ÜLKE"
                  value={
                    form.country
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "country",
                      value
                    )
                  }
                />

                <Field
                  label="GOOGLE MAPS LINKİ"
                  value={
                    form.mapsUrl
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "mapsUrl",
                      value
                    )
                  }
                  placeholder="https://..."
                  full
                />
              </div>
            </section>

            {/* CONTACT */}
            <section className="border border-black/[0.07] bg-white p-7 sm:p-9">
              <SectionTitle
                icon={
                  <Phone
                    size={20}
                  />
                }
                title="İletişim"
                description="Misafirlerin size ulaşacağı bilgiler"
              />

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <Field
                  label="TELEFON"
                  value={
                    form.phone
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "phone",
                      value
                    )
                  }
                  placeholder="0274 ..."
                />

                <Field
                  label="E-POSTA"
                  value={
                    form.email
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "email",
                      value
                    )
                  }
                  type="email"
                  placeholder="info@..."
                />

                <Field
                  label="WHATSAPP"
                  value={
                    form.whatsapp
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "whatsapp",
                      value
                    )
                  }
                  placeholder="905..."
                />

                <Field
                  label="INSTAGRAM"
                  value={
                    form.instagram
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "instagram",
                      value
                    )
                  }
                  placeholder="https://instagram.com/..."
                />
              </div>
            </section>

            {/* SERVICE */}
            <section className="border border-black/[0.07] bg-white p-7 sm:p-9">
              <SectionTitle
                icon={
                  <Clock
                    size={20}
                  />
                }
                title="Hizmet Saatleri"
                description="Kahvaltı ve resepsiyon bilgileri"
              />

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <Field
                  label="KAHVALTI BAŞLANGIÇ"
                  value={
                    form.breakfastStart
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "breakfastStart",
                      value
                    )
                  }
                  type="time"
                />

                <Field
                  label="KAHVALTI BİTİŞ"
                  value={
                    form.breakfastEnd
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "breakfastEnd",
                      value
                    )
                  }
                  type="time"
                />

                <Field
                  label="RESEPSİYON"
                  value={
                    form.receptionText
                  }
                  onChange={(
                    value
                  ) =>
                    updateField(
                      "receptionText",
                      value
                    )
                  }
                  placeholder="7 Gün / 24 Saat"
                  full
                />
              </div>
            </section>
          </div>

          {/* RIGHT */}
          <div className="space-y-6">

            {/* SAVE CARD */}
            <section className="sticky top-[105px] bg-[#1b1c19] p-7 text-white sm:p-9">
              <Save
                size={27}
                strokeWidth={
                  1.3
                }
                className="text-[#c5a36d]"
              />

              <span className="mt-8 block text-[8px] font-semibold tracking-[0.23em] text-[#c5a36d]">
                DEĞİŞİKLİKLER
              </span>

              <h2 className="font-display mt-4 text-[38px] leading-none">
                Bilgileri
                <br />

                <span className="italic text-[#d8bd92]">
                  güncelleyin.
                </span>
              </h2>

              <p className="mt-6 text-xs leading-6 text-white/40">
                Kaydet butonuna
                bastığınızda
                bilgiler
                PostgreSQL
                veritabanında
                güncellenir ve
                sitede kullanılmaya
                başlanır.
              </p>

              {error && (
                <div className="mt-7 border-l-2 border-red-500 bg-red-500/10 px-4 py-3">
                  <p className="text-xs leading-6 text-red-200">
                    {error}
                  </p>
                </div>
              )}

              {success && (
                <div className="mt-7 flex gap-3 border-l-2 border-green-500 bg-green-500/10 px-4 py-3">
                  <Check
                    size={16}
                    className="mt-1 shrink-0 text-green-400"
                  />

                  <p className="text-xs leading-6 text-green-200">
                    {success}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={
                  saving
                }
                className="mt-8 flex h-16 w-full items-center justify-between bg-[#b4915c] px-6 text-[10px] font-semibold tracking-[0.18em] text-white transition hover:bg-[#c5a36d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {saving
                    ? "KAYDEDİLİYOR..."
                    : "DEĞİŞİKLİKLERİ KAYDET"}
                </span>

                <Save
                  size={17}
                />
              </button>
            </section>

            {/* CURRENT INFO */}
            <section className="border border-black/[0.07] bg-[#e9e2d6] p-7">
              <Mail
                size={20}
                className="text-[#9d7b4e]"
              />

              <p className="mt-5 text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                CANLI ÖNİZLEME
              </p>

              <div className="font-display mt-4 text-[28px] leading-8 text-[#222]">
                {form.hotelName ||
                  "Kütahya Şehir Otel"}
              </div>

              <div className="mt-6 space-y-2 text-xs leading-6 text-[#77736b]">
                <p>
                  {form.phone ||
                    "Telefon belirtilmedi"}
                </p>

                <p>
                  {form.email ||
                    "E-posta belirtilmedi"}
                </p>

                <p>
                  {form.address ||
                    "Adres belirtilmedi"}
                </p>

                <p>
                  {form.city}
                  {form.city &&
                  form.country
                    ? " / "
                    : ""}
                  {form.country}
                </p>
              </div>
            </section>
          </div>
        </div>
      </form>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| SECTION TITLE
|--------------------------------------------------------------------------
*/

function SectionTitle({
  icon,
  title,
  description,
}: {
  icon:
    React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#eee6d9] text-[#9d7b4e]">
        {icon}
      </div>

      <div>
        <h2 className="font-display text-[28px] leading-none text-[#222]">
          {title}
        </h2>

        <p className="mt-2 text-xs text-[#888278]">
          {description}
        </p>
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| FIELD
|--------------------------------------------------------------------------
*/

type FieldProps = {
  label: string;
  value: string;

  onChange:
    (
      value: string
    ) => void;

  type?: string;
  placeholder?: string;
  required?: boolean;
  full?: boolean;
};

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
  full,
}: FieldProps) {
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
        type={type}
        value={value}
        required={required}
        placeholder={
          placeholder
        }
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        className="mt-3 h-13 w-full border-0 border-b border-black/15 bg-transparent px-0 text-[14px] text-[#222] outline-none transition placeholder:text-black/20 focus:border-[#a17d4c]"
      />
    </div>
  );
}

export default AdminHotelSettings;