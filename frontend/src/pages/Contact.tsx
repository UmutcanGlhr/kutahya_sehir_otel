import { useLanguage } from "../context/LanguageContext";
import { useSiteCopy } from "../i18n/siteCopy";
import {
  useState,
  type FormEvent,
} from "react";

import {
  ArrowUpRight,
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import { useHotel } from "../context/HotelContext";

import lobbyImage from "../assets/hotel/lobi/lobi-1.jpg";

import {
  sendContactMessage,
  type ContactFormData,
} from "../lib/api";

const initialForm: ContactFormData = {
  fullName: "",
  phone: "",
  email: "",
  subject: "",
  message: "",
};

function Contact() {
  const siteCopy = useSiteCopy();
  const { language } = useLanguage();


  const { hotel } = useHotel();

const hotelName =
  hotel?.hotel_name?.trim() ||
  "Kütahya Şehir Otel";

const phone =
  hotel?.phone?.trim() || "";

const email =
  hotel?.email?.trim() || "";

const address =
  hotel?.address?.trim() ||
  "Kütahya Merkez";

const city =
  hotel?.city?.trim() ||
  "Kütahya";

const country =
  hotel?.country?.trim() ||
  "Türkiye";

const receptionText =
  hotel?.reception_text?.trim() ||
  "7 Gün / 24 Saat";

const mapsUrl =
  hotel?.maps_url?.trim() ||
  "https://www.google.com/maps/search/?api=1&query=Kütahya+Şehir+Otel";

const mapsEmbedUrl =
  `https://www.google.com/maps?q=${encodeURIComponent(
    `${hotelName} ${address} ${city} ${country}`
  )}&output=embed`;

const phoneHref = phone
  ? `tel:${phone.replace(/[^\d+]/g, "")}`
  : "";

const emailHref = email
  ? `mailto:${email}`
  : "";

  const [
    form,
    setForm,
  ] =
    useState<ContactFormData>(
      initialForm
    );

  const [
    sending,
    setSending,
  ] = useState(false);

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  /*
  |--------------------------------------------------------------------------
  | FORM ALANINI GÜNCELLE
  |--------------------------------------------------------------------------
  */

  function updateField(
    field: keyof ContactFormData,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  /*
  |--------------------------------------------------------------------------
  | FORM GÖNDER
  |--------------------------------------------------------------------------
  */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (sending) {
      return;
    }

    setSuccessMessage("");
    setErrorMessage("");

    try {
      setSending(true);

      const result =
        await sendContactMessage(
          form
        );

      setSuccessMessage(
        language === "tr" && result.message ? result.message : siteCopy("Mesajınız başarıyla gönderildi.")
      );

      /*
       * Başarılı gönderimden sonra
       * formu temizle.
       */
      setForm(initialForm);
    } catch (error) {
      console.error(
        "İletişim formu hatası:",
        error
      );

      setErrorMessage(
        language === "tr" && error instanceof Error
          ? error.message
          : siteCopy("Mesaj gönderilirken bir hata oluştu.")
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f0e8]">
      <Header />

      <main>
        {/* HERO */}
        <section className="relative min-h-[560px] overflow-hidden bg-[#1d1e1b]">
          <img
            src={lobbyImage}
            alt="Kütahya Şehir Otel"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-black/55" />

          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10" />

          <div className="relative z-10 mx-auto flex min-h-[560px] max-w-[1450px] items-end px-6 pb-16 pt-32 lg:px-12 lg:pb-20">
            <div className="max-w-[850px]">
              <div className="mb-6 flex items-center gap-4">
                <span className="h-px w-10 bg-[#d2ad73]" />

                <span className="text-[9px] font-semibold tracking-[0.3em] text-[#dfc293]">{siteCopy("BİZE ULAŞIN")}</span>
              </div>

              <h1 className="font-display text-[64px] leading-[0.92] text-white sm:text-[82px] lg:text-[105px]">{siteCopy("Sizi dinlemek")}<br />

                <span className="italic text-[#e5d1b0]">{siteCopy("için buradayız.")}</span>
              </h1>

              <p className="mt-7 max-w-[580px] text-[14px] leading-7 text-white/65">{siteCopy("Rezervasyon, konaklama ve otelimiz hakkındaki tüm sorularınız için bizimle iletişime geçebilirsiniz.")}</p>
            </div>
          </div>
        </section>

        {/* CONTACT INTRO */}
        <section className="px-6 py-20 lg:px-12 lg:py-28">
          <div className="mx-auto max-w-[1400px]">
            <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
              {/* LEFT */}
              <div>
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-px w-10 bg-[#a17d4c]" />

                  <span className="text-[9px] font-semibold tracking-[0.3em] text-[#9d7b4e]">{siteCopy("İLETİŞİM")}</span>
                </div>

                <h2 className="font-display text-[52px] leading-[1] text-[#222] sm:text-[64px]">{siteCopy("Kütahya'nın")}<br />

                  <span className="italic text-[#9d7b4e]">{siteCopy("merkezindeyiz.")}</span>
                </h2>

                <p className="mt-7 max-w-[460px] text-[14px] leading-7 text-[#6f6b64]">{siteCopy("Konaklamanız öncesinde veya sırasında ihtiyaç duyabileceğiniz her konuda ekibimizle iletişime geçebilirsiniz.")}</p>
              </div>

              {/* INFO */}
              <div className="grid border-t border-black/10 sm:grid-cols-2">
                {/* ADDRESS */}
                <div className="border-b border-black/10 py-8 sm:border-r sm:pr-10">
                  <MapPin
                    size={24}
                    strokeWidth={1.4}
                    className="text-[#a17d4c]"
                  />

                  <span className="mt-7 block text-[9px] font-semibold tracking-[0.2em] text-[#9d7b4e]">{siteCopy("ADRES")}</span>

                  <p className="font-display mt-3 text-2xl leading-8 text-[#252522]">
  {hotelName}
  <br />
  {address}
  <br />
  {city} / {country}
</p>

<a
  href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-6 inline-flex items-center gap-3 text-[9px] font-semibold tracking-[0.16em] text-[#222]"
                  >{siteCopy("HARİTADA GÖR")}<ArrowUpRight
                      size={15}
                    />
                  </a>
                </div>

                {/* PHONE */}
                <div className="border-b border-black/10 py-8 sm:pl-10">
                  <Phone
                    size={24}
                    strokeWidth={1.4}
                    className="text-[#a17d4c]"
                  />

                  <span className="mt-7 block text-[9px] font-semibold tracking-[0.2em] text-[#9d7b4e]">{siteCopy("TELEFON")}</span>

                  {phone ? (
  <a
    href={phoneHref}
    className="font-display mt-3 block text-2xl text-[#252522] transition hover:text-[#9d7b4e]"
  >
    {phone}
  </a>
) : (
  <p className="font-display mt-3 text-2xl text-[#8c8880]">{siteCopy("Telefon bilgisi yakında")}</p>
)}

                  <p className="mt-3 text-xs leading-6 text-[#77736b]">{siteCopy("Rezervasyon ve bilgi talepleriniz için.")}</p>
                </div>

                {/* EMAIL */}
                <div className="border-b border-black/10 py-8 sm:border-b-0 sm:border-r sm:pr-10">
                  <Mail
                    size={24}
                    strokeWidth={1.4}
                    className="text-[#a17d4c]"
                  />

                  {email ? (
  <a
    href={emailHref}
    className="font-display mt-3 block break-all text-2xl text-[#252522] transition hover:text-[#9d7b4e]"
  >
    {email}
  </a>
) : (
  <p className="font-display mt-3 text-2xl text-[#8c8880]">{siteCopy("E-posta bilgisi yakında")}</p>
)}

                  <p className="font-display mt-3 text-2xl text-[#252522]">{siteCopy("E-posta bilgisi")}</p>

                  <p className="mt-3 text-xs leading-6 text-[#77736b]">{siteCopy("Talepleriniz için bize e-posta gönderebilirsiniz.")}</p>
                </div>

                {/* RECEPTION */}
                <div className="py-8 sm:pl-10">
                  <Clock
                    size={24}
                    strokeWidth={1.4}
                    className="text-[#a17d4c]"
                  />

                  <span className="mt-7 block text-[9px] font-semibold tracking-[0.2em] text-[#9d7b4e]">{siteCopy("RESEPSİYON")}</span>

                 <p className="font-display mt-3 text-2xl text-[#252522]">
  {siteCopy(receptionText)}
</p>

                  <p className="mt-3 text-xs leading-6 text-[#77736b]">{siteCopy("Misafirlerimiz için kesintisiz resepsiyon hizmeti.")}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT FORM */}
        <section className="bg-[#1d1e1b] px-6 py-20 text-white lg:px-12 lg:py-28">
          <div className="mx-auto grid max-w-[1400px] gap-16 lg:grid-cols-[0.75fr_1.25fr] lg:gap-24">
            {/* LEFT */}
            <div>
              <span className="text-[9px] font-semibold tracking-[0.3em] text-[#c5a36d]">{siteCopy("MESAJ GÖNDERİN")}</span>

              <h2 className="font-display mt-6 text-[52px] leading-[0.98] sm:text-[68px]">{siteCopy("Size nasıl")}<br />

                <span className="italic text-[#d5bb93]">{siteCopy("yardımcı olabiliriz?")}</span>
              </h2>

              <p className="mt-7 max-w-[430px] text-[14px] leading-7 text-white/45">{siteCopy("Sorunuzu veya talebinizi form aracılığıyla bize iletebilirsiniz. Ekibimiz en kısa sürede sizinle iletişime geçecektir.")}</p>
            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="grid gap-x-8 gap-y-8 sm:grid-cols-2"
            >
              {/* AD SOYAD */}
              <div>
                <label
                  htmlFor="fullName"
                  className="text-[9px] font-semibold tracking-[0.18em] text-white/45"
                >{siteCopy("AD SOYAD *")}</label>

                <input
                  id="fullName"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(event) =>
                    updateField(
                      "fullName",
                      event.target.value
                    )
                  }
                  placeholder={siteCopy("Adınız ve soyadınız")}
                  className="mt-3 w-full border-0 border-b border-white/15 bg-transparent py-4 text-[14px] text-white outline-none transition placeholder:text-white/20 focus:border-[#c5a36d]"
                />
              </div>

              {/* TELEFON */}
              <div>
                <label
                  htmlFor="phone"
                  className="text-[9px] font-semibold tracking-[0.18em] text-white/45"
                >{siteCopy("TELEFON")}</label>

                <input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) =>
                    updateField(
                      "phone",
                      event.target.value
                    )
                  }
                  placeholder={siteCopy("Telefon numaranız")}
                  className="mt-3 w-full border-0 border-b border-white/15 bg-transparent py-4 text-[14px] text-white outline-none transition placeholder:text-white/20 focus:border-[#c5a36d]"
                />
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="email"
                  className="text-[9px] font-semibold tracking-[0.18em] text-white/45"
                >{siteCopy("E-POSTA *")}</label>

                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) =>
                    updateField(
                      "email",
                      event.target.value
                    )
                  }
                  placeholder={siteCopy("E-posta adresiniz")}
                  className="mt-3 w-full border-0 border-b border-white/15 bg-transparent py-4 text-[14px] text-white outline-none transition placeholder:text-white/20 focus:border-[#c5a36d]"
                />
              </div>

              {/* KONU */}
              <div>
                <label
                  htmlFor="subject"
                  className="text-[9px] font-semibold tracking-[0.18em] text-white/45"
                >{siteCopy("KONU *")}</label>

                <select
                  id="subject"
                  required
                  value={form.subject}
                  onChange={(event) =>
                    updateField(
                      "subject",
                      event.target.value
                    )
                  }
                  className="mt-3 w-full border-0 border-b border-white/15 bg-[#1d1e1b] py-4 text-[14px] text-white/70 outline-none transition focus:border-[#c5a36d]"
                >
                  <option
                    value=""
                    disabled
                  >{siteCopy("Konu seçiniz")}</option>

                  <option value="reservation">{siteCopy("Rezervasyon")}</option>

                  <option value="accommodation">{siteCopy("Konaklama")}</option>

                  <option value="information">{siteCopy("Genel Bilgi")}</option>

                  <option value="other">{siteCopy("Diğer")}</option>
                </select>
              </div>

              {/* MESAJ */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="message"
                  className="text-[9px] font-semibold tracking-[0.18em] text-white/45"
                >{siteCopy("MESAJINIZ *")}</label>

                <textarea
                  id="message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={(event) =>
                    updateField(
                      "message",
                      event.target.value
                    )
                  }
                  placeholder={siteCopy("Size nasıl yardımcı olabiliriz?")}
                  className="mt-3 w-full resize-none border-0 border-b border-white/15 bg-transparent py-4 text-[14px] leading-7 text-white outline-none transition placeholder:text-white/20 focus:border-[#c5a36d]"
                />
              </div>

              {/* SUCCESS MESSAGE */}
              {successMessage && (
                <div className="sm:col-span-2">
                  <div className="flex items-center gap-4 border border-[#c5a36d]/30 bg-[#c5a36d]/10 px-5 py-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c5a36d]/15 text-[#d9bd91]">
                      <Check
                        size={17}
                      />
                    </span>

                    <div>
                      <span className="block text-[8px] font-semibold tracking-[0.18em] text-[#d9bd91]">{siteCopy("MESAJ GÖNDERİLDİ")}</span>

                      <p className="mt-1 text-[12px] leading-6 text-white/70">
                        {
                          successMessage
                        }
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ERROR MESSAGE */}
              {errorMessage && (
                <div className="sm:col-span-2">
                  <div className="border border-red-400/20 bg-red-400/10 px-5 py-4">
                    <span className="block text-[8px] font-semibold tracking-[0.18em] text-red-200">{siteCopy("MESAJ GÖNDERİLEMEDİ")}</span>

                    <p className="mt-2 text-[12px] leading-6 text-red-100">
                      {
                        errorMessage
                      }
                    </p>
                  </div>
                </div>
              )}

              {/* BUTTON */}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="group mt-2 flex h-16 w-full items-center justify-between bg-[#b4915c] px-7 text-[10px] font-semibold tracking-[0.18em] text-white transition hover:bg-[#c19d66] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-[280px]"
                >
                  <span>
                    {sending
                      ? siteCopy("GÖNDERİLİYOR...")
                      : siteCopy("MESAJI GÖNDER")}
                  </span>

                  <Send
                    size={16}
                    className={
                      sending
                        ? "animate-pulse"
                        : "transition-transform group-hover:translate-x-1"
                    }
                  />
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* MAP */}
        <section className="bg-[#ebe5da] px-6 py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1400px]">
            <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-4">
                  <span className="h-px w-10 bg-[#a17d4c]" />

                  <span className="text-[9px] font-semibold tracking-[0.28em] text-[#9d7b4e]">{siteCopy("KONUM")}</span>
                </div>

                <h2 className="font-display mt-4 text-[44px] leading-none text-[#222] sm:text-[56px]">{siteCopy("Bizi kolayca")}<br />

                  <span className="italic text-[#9d7b4e]">{siteCopy("bulun.")}</span>
                </h2>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-5 text-[9px] font-semibold tracking-[0.16em] text-[#222]"
              >{siteCopy("GOOGLE MAPS'TE YOL TARİFİ AL")}<span className="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 transition group-hover:bg-[#222] group-hover:text-white">
                  <ArrowUpRight
                    size={16}
                  />
                </span>
              </a>
            </div>

            <div className="overflow-hidden rounded-[28px] border border-black/[0.08] bg-white shadow-[0_24px_70px_rgba(35,28,20,0.08)]">
              <div className="grid lg:grid-cols-[0.35fr_0.65fr]">
                {/* LOCATION INFO */}
                <div className="flex flex-col justify-between bg-[#1d1e1b] p-7 text-white sm:p-9 lg:p-10">
                  <div>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#b4915c] text-white">
                      <MapPin
                        size={20}
                        strokeWidth={1.7}
                      />
                    </span>

                    <p className="mt-7 text-[9px] font-semibold tracking-[0.22em] text-[#c5a36d]">
                      KÜTAHYA ŞEHİR OTEL
                    </p>

                    <h3 className="font-display mt-4 text-[34px] leading-[1.05] text-[#f7f3eb]">{siteCopy("Şehrin merkezinde,")}<br />{siteCopy("kolay ulaşım.")}</h3>

                    <div className="mt-8 border-t border-white/10 pt-6">
                      <p className="text-[8px] font-semibold tracking-[0.18em] text-white/35">{siteCopy("ADRES")}</p>

                      <p className="mt-3 text-[13px] leading-7 text-white/75">
                        {address}
                        <br />
                        {city} / {country}
                      </p>
                    </div>
                  </div>

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group mt-9 flex h-14 items-center justify-between rounded-[14px] bg-[#b4915c] px-5 text-[9px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#c39d64]"
                  >{siteCopy("YOL TARİFİ AL")}<ArrowUpRight
                      size={15}
                      className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </div>

                {/* GOOGLE MAP */}
                <div className="relative min-h-[430px] bg-[#d8d1c6] lg:min-h-[520px]">
                  <iframe
                    title={`${hotelName} Konumu`}
                    src={mapsEmbedUrl}
                    width="100%"
                    height="100%"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 h-full w-full border-0"
                  />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/10 to-transparent" />
                </div>
              </div>
            </div>

            <p className="mt-5 text-[10px] leading-5 text-[#77736b]">{siteCopy("Haritayı sürükleyebilir, yakınlaştırabilir veya yol tarifi için Google Maps'i açabilirsiniz.")}</p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Contact; 