import {
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useHotel } from "../context/HotelContext";

import LegalFooterLinks from "./LegalFooterLinks";

function Footer() {

  function InstagramIcon({
  size = 17,
}: {
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      <circle
        cx="17.5"
        cy="6.5"
        r="1"
        fill="currentColor"
      />
    </svg>
  );
}
  const { hotel } = useHotel();

  /*
  |--------------------------------------------------------------------------
  | OTEL BİLGİLERİ
  |--------------------------------------------------------------------------
  */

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

  const mapsUrl =
    hotel?.maps_url?.trim() ||
    "https://www.google.com/maps/search/?api=1&query=Kütahya+Şehir+Otel";

  const instagram =
    hotel?.instagram?.trim() || "";

  const whatsapp =
    hotel?.whatsapp?.trim() || "";

  /*
  |--------------------------------------------------------------------------
  | LINKLER
  |--------------------------------------------------------------------------
  */

  const phoneHref = phone
    ? `tel:${phone.replace(/[^\d+]/g, "")}`
    : "";

  const emailHref = email
    ? `mailto:${email}`
    : "";

  const whatsappHref = whatsapp
    ? `https://wa.me/${whatsapp.replace(/\D/g, "")}`
    : "";

  /*
  |--------------------------------------------------------------------------
  | FOOTER MARKA ADI
  |--------------------------------------------------------------------------
  |
  | Kütahya Şehir Otel adı için mevcut premium görünümü koruyoruz.
  | Veritabanında isim değiştirilirse tam isim yine alt bölümde kullanılıyor.
  |
  */

  const isDefaultHotelName =
    hotelName
      .toLocaleLowerCase("tr-TR")
      .includes("kütahya şehir otel");

  const currentYear =
    new Date().getFullYear();

  return (
    <footer className="bg-[#171815] text-white">
      <div className="mx-auto max-w-[1400px] px-6 py-20 lg:px-12">

        {/* TOP */}
        <div className="grid gap-14 lg:grid-cols-[1.4fr_0.7fr_0.7fr_1fr]">

          {/* BRAND */}
          <div>
            <Link
              to="/"
              className="inline-block"
              aria-label={`${hotelName} ana sayfa`}
            >
              {isDefaultHotelName ? (
                <>
                  <div className="font-display text-4xl tracking-[0.05em]">
                    KÜTAHYA
                  </div>

                  <div className="mt-2 text-[9px] tracking-[0.42em] text-[#c4a16b]">
                    ŞEHİR OTEL
                  </div>
                </>
              ) : (
                <div className="font-display max-w-[320px] text-4xl leading-[0.95] tracking-[0.03em]">
                  {hotelName}
                </div>
              )}
            </Link>

            <p className="mt-7 max-w-[330px] text-sm leading-7 text-white/45">
              Kütahya'nın merkezinde modern konforu ve sıcak
              misafirperverliği bir araya getiren ayrıcalıklı bir
              konaklama deneyimi.
            </p>

            {/* SOCIAL */}
            {(instagram || whatsapp) && (
              <div className="mt-8 flex items-center gap-3">

                {/* INSTAGRAM */}
                {instagram && (
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/45 transition duration-300 hover:border-[#c4a16b] hover:bg-[#c4a16b] hover:text-white"
                  >
                    <InstagramIcon size={17} />
                  </a>
                )}

                {/* WHATSAPP */}
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="WhatsApp"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/45 transition duration-300 hover:border-[#c4a16b] hover:bg-[#c4a16b] hover:text-white"
                  >
                    <MessageCircle
                      size={17}
                      strokeWidth={1.5}
                    />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* OTEL */}
          <div>
            <p className="text-[9px] font-semibold tracking-[0.25em] text-[#c4a16b]">
              OTEL
            </p>

            <div className="mt-7 flex flex-col gap-4 text-sm text-white/45">
              <a
                href="/#otelimiz"
                className="transition hover:text-white"
              >
                Otelimiz
              </a>

              <Link
                to="/odalar"
                className="transition hover:text-white"
              >
                Odalarımız
              </Link>

              <a
                href="/#hizmetler"
                className="transition hover:text-white"
              >
                Hizmetler
              </a>

              <Link
                to="/rezervasyon"
                className="transition hover:text-white"
              >
                Rezervasyon
              </Link>
            </div>
          </div>

          {/* KEŞFET */}
          <div>
            <p className="text-[9px] font-semibold tracking-[0.25em] text-[#c4a16b]">
              KEŞFET
            </p>

            <div className="mt-7 flex flex-col gap-4 text-sm text-white/45">
              <Link
                to="/kutahya"
                className="transition hover:text-white"
              >
                Kütahya
              </Link>

              <Link
                to="/iletisim"
                className="transition hover:text-white"
              >
                İletişim
              </Link>

              <a
                href="/#otelimiz"
                className="transition hover:text-white"
              >
                Galeri
              </a>
            </div>
          </div>

          {/* CONTACT */}
          <div>
            <p className="text-[9px] font-semibold tracking-[0.25em] text-[#c4a16b]">
              İLETİŞİM
            </p>

            <div className="mt-7 space-y-5 text-sm text-white/45">

              {/* ADDRESS */}
              <div className="flex gap-3">
                <MapPin
                  size={17}
                  className="mt-1 shrink-0 text-[#c4a16b]"
                />

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="leading-6 transition hover:text-white"
                >
                  <span className="text-white/65">
                    {hotelName}
                  </span>

                  <br />

                  {address}

                  <br />

                  {city} / {country}
                </a>
              </div>

              {/* PHONE */}
              <div className="flex items-start gap-3">
                <Phone
                  size={16}
                  className="mt-1 shrink-0 text-[#c4a16b]"
                />

                {phone ? (
                  <a
                    href={phoneHref}
                    className="break-words leading-6 transition hover:text-white"
                  >
                    {phone}
                  </a>
                ) : (
                  <span className="leading-6 text-white/30">
                    Telefon bilgisi yakında
                  </span>
                )}
              </div>

              {/* EMAIL */}
              <div className="flex items-start gap-3">
                <Mail
                  size={16}
                  className="mt-1 shrink-0 text-[#c4a16b]"
                />

                {email ? (
                  <a
                    href={emailHref}
                    className="break-all leading-6 transition hover:text-white"
                  >
                    {email}
                  </a>
                ) : (
                  <span className="leading-6 text-white/30">
                    E-posta bilgisi yakında
                  </span>
                )}
              </div>

              {/* WHATSAPP TEXT LINK */}
              {whatsappHref && (
                <div className="flex items-start gap-3">
                  <MessageCircle
                    size={16}
                    className="mt-1 shrink-0 text-[#c4a16b]"
                  />

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="leading-6 transition hover:text-white"
                  >
                    WhatsApp üzerinden ulaşın
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="mt-16 flex flex-col justify-between gap-5 border-t border-white/10 pt-7 text-[9px] tracking-[0.1em] text-white/25 sm:flex-row">
          <span>
            © {currentYear} {hotelName}. Tüm hakları saklıdır.
          </span>

          <span>
            U&B YAZILIM
          </span>
          <LegalFooterLinks />
        </div>
      </div>
    </footer>
  );
}

export default Footer;