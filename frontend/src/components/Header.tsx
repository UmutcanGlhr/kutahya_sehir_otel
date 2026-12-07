import { useSiteCopy } from "../i18n/siteCopy";
import { useState } from "react";
import {
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useLanguage } from "../context/LanguageContext";
import { useHotel } from "../context/HotelContext";

type HeaderProps = {
  variant?: "overlay" | "solid";
};

function Header({
  variant = "solid",
}: HeaderProps) {
  const siteCopy = useSiteCopy();

  /*
  |--------------------------------------------------------------------------
  | CONTEXT
  |--------------------------------------------------------------------------
  */

  const { hotel } = useHotel();

  const {
    language,
    setLanguage,
    languages,
    activeLanguage,
    texts,
  } = useLanguage();

  /*
  |--------------------------------------------------------------------------
  | STATE
  |--------------------------------------------------------------------------
  */

  const [
    mobileMenuOpen,
    setMobileMenuOpen,
  ] = useState(false);

  const [
    languageOpen,
    setLanguageOpen,
  ] = useState(false);

  /*
  |--------------------------------------------------------------------------
  | HOTEL INFO
  |--------------------------------------------------------------------------
  */

  const hotelName =
    hotel?.hotel_name?.trim() ||
    "Kütahya Şehir Otel";

  const isDefaultHotelName =
    hotelName
      .toLocaleLowerCase("tr-TR")
      .includes(
        "kütahya şehir otel"
      );

  /*
  |--------------------------------------------------------------------------
  | HEADER STYLE
  |--------------------------------------------------------------------------
  */

  const overlay =
    variant === "overlay";

  /*
  |--------------------------------------------------------------------------
  | HELPERS
  |--------------------------------------------------------------------------
  */

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  function selectLanguage(
    code: typeof language
  ) {
    setLanguage(code);
    setLanguageOpen(false);
  }

  return (
    <header
      className={
        overlay
          ? "absolute left-0 right-0 top-0 z-50 border-b border-white/15"
          : "relative z-50 border-b border-white/10 bg-[#191a17]"
      }
    >
      <div className="mx-auto flex h-[94px] max-w-[1500px] items-center justify-between px-6 lg:px-12">

        {/* LOGO */}
        <Link
          to="/"
          aria-label={`${hotelName} ana sayfa`}
          className="flex shrink-0 flex-col text-white"
          onClick={() => {
            closeMobileMenu();
            setLanguageOpen(false);
          }}
        >
          {isDefaultHotelName ? (
            <>
              <span className="font-display text-[28px] leading-none tracking-[0.08em]">
                KÜTAHYA
              </span>

              <div className="mt-2 flex items-center gap-3">
                <span className="h-px w-5 bg-[#c6a064]" />

                <span className="text-[9px] tracking-[0.42em] text-white/65">
                  ŞEHİR OTEL
                </span>

                <span className="h-px w-5 bg-[#c6a064]" />
              </div>
            </>
          ) : (
            <>
              <span className="font-display max-w-[230px] text-[25px] leading-none tracking-[0.04em]">
                {hotelName}
              </span>

              <div className="mt-2 flex items-center gap-3">
                <span className="h-px w-5 bg-[#c6a064]" />

                <span className="text-[8px] tracking-[0.3em] text-white/55">
                  KÜTAHYA
                </span>
              </div>
            </>
          )}
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-8 xl:flex">
          <Link
            to="/"
            className="text-[11px] tracking-[0.05em] text-white/75 transition hover:text-[#d3ae74]"
            onClick={() =>
              setLanguageOpen(false)
            }
          >
            {texts.header.home}
          </Link>

          <Link
            to="/odalar"
            className="text-[11px] tracking-[0.05em] text-white/75 transition hover:text-[#d3ae74]"
            onClick={() =>
              setLanguageOpen(false)
            }
          >
            {texts.header.rooms}
          </Link>

          <a
            href="/#otelimiz"
            className="text-[11px] tracking-[0.05em] text-white/75 transition hover:text-[#d3ae74]"
            onClick={() =>
              setLanguageOpen(false)
            }
          >
            {texts.header.hotel}
          </a>

          <a
            href="/#hizmetler"
            className="text-[11px] tracking-[0.05em] text-white/75 transition hover:text-[#d3ae74]"
            onClick={() =>
              setLanguageOpen(false)
            }
          >
            {texts.header.services}
          </a>

          <Link
            to="/kutahya"
            className="text-[11px] tracking-[0.05em] text-white/75 transition hover:text-[#d3ae74]"
            onClick={() =>
              setLanguageOpen(false)
            }
          >
            {texts.header.kutahya}
          </Link>

          <Link
            to="/iletisim"
            className="text-[11px] tracking-[0.05em] text-white/75 transition hover:text-[#d3ae74]"
            onClick={() =>
              setLanguageOpen(false)
            }
          >
            {texts.header.contact}
          </Link>
        </nav>

        {/* RIGHT */}
        <div className="flex items-center gap-3 sm:gap-4">

          {/* DESKTOP LANGUAGE */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() =>
                setLanguageOpen(
                  (value) => !value
                )
              }
              className="flex h-12 items-center gap-2 px-3 text-[10px] font-semibold tracking-[0.12em] text-white/75 transition hover:text-white"
              aria-expanded={
                languageOpen
              }
              aria-label={siteCopy("Dil seçimi")}
            >
              {activeLanguage.short}

              <ChevronDown
                size={13}
                className={`transition-transform duration-300 ${
                  languageOpen
                    ? "rotate-180"
                    : ""
                }`}
              />
            </button>

            {languageOpen && (
              <div className="absolute right-0 top-[58px] z-[100] w-[210px] border border-black/10 bg-[#f7f4ee] py-2 shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
                {languages.map(
                  (item) => (
                    <button
                      key={
                        item.code
                      }
                      type="button"
                      onClick={() =>
                        selectLanguage(
                          item.code
                        )
                      }
                      className={`flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-[#ebe4d8] ${
                        language ===
                        item.code
                          ? "bg-[#eee6d8]"
                          : ""
                      }`}
                    >
                      <span className="text-[13px] text-[#222]">
                        {
                          item.name
                        }
                      </span>

                      <span className="text-[9px] font-semibold tracking-[0.15em] text-[#a17d4c]">
                        {
                          item.short
                        }
                      </span>
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {/* RESERVATION */}
          <Link
            to="/rezervasyon"
            onClick={() => {
              closeMobileMenu();
              setLanguageOpen(
                false
              );
            }}
            className="hidden h-12 items-center justify-center bg-[#b4915c] px-7 text-[10px] font-semibold tracking-[0.16em] text-white transition hover:bg-[#9d7b48] lg:flex"
          >
            {
              texts.header
                .reservation
            }
          </Link>

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(
                (value) => !value
              );

              setLanguageOpen(
                false
              );
            }}
            className="flex h-11 w-11 items-center justify-center border border-white/20 text-white transition hover:border-[#c6a064] hover:text-[#d3ae74] xl:hidden"
            aria-label={
              mobileMenuOpen
                ? siteCopy("Menüyü kapat")
                : siteCopy("Menüyü aç")
            }
            aria-expanded={
              mobileMenuOpen
            }
          >
            {mobileMenuOpen ? (
              <X size={20} />
            ) : (
              <Menu size={22} />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {mobileMenuOpen && (
        <div className="absolute left-0 right-0 top-[94px] z-[90] max-h-[calc(100vh-94px)] overflow-y-auto border-t border-white/10 bg-[#191a17]/[0.98] px-6 py-8 shadow-2xl backdrop-blur-xl xl:hidden">

          <nav className="flex flex-col">

            {/* HOME */}
            <Link
              to="/"
              onClick={
                closeMobileMenu
              }
              className="border-b border-white/10 py-4 font-display text-2xl text-white transition hover:text-[#d3ae74]"
            >
              {
                texts.header
                  .home
              }
            </Link>

            {/* ROOMS */}
            <Link
              to="/odalar"
              onClick={
                closeMobileMenu
              }
              className="border-b border-white/10 py-4 font-display text-2xl text-white transition hover:text-[#d3ae74]"
            >
              {
                texts.header
                  .rooms
              }
            </Link>

            {/* HOTEL */}
            <a
              href="/#otelimiz"
              onClick={
                closeMobileMenu
              }
              className="border-b border-white/10 py-4 font-display text-2xl text-white transition hover:text-[#d3ae74]"
            >
              {
                texts.header
                  .hotel
              }
            </a>

            {/* SERVICES */}
            <a
              href="/#hizmetler"
              onClick={
                closeMobileMenu
              }
              className="border-b border-white/10 py-4 font-display text-2xl text-white transition hover:text-[#d3ae74]"
            >
              {
                texts.header
                  .services
              }
            </a>

            {/* KUTAHYA */}
            <Link
              to="/kutahya"
              onClick={
                closeMobileMenu
              }
              className="border-b border-white/10 py-4 font-display text-2xl text-white transition hover:text-[#d3ae74]"
            >
              {
                texts.header
                  .kutahya
              }
            </Link>

            {/* CONTACT */}
            <Link
              to="/iletisim"
              onClick={
                closeMobileMenu
              }
              className="border-b border-white/10 py-4 font-display text-2xl text-white transition hover:text-[#d3ae74]"
            >
              {
                texts.header
                  .contact
              }
            </Link>

            {/* MOBILE LANGUAGE */}
            <div className="border-b border-white/10 py-6">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[9px] font-semibold tracking-[0.22em] text-[#c6a064]">{siteCopy("DİL")}</span>

                <span className="text-[9px] tracking-[0.15em] text-white/30">
                  {
                    activeLanguage.name
                  }
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {languages.map(
                  (item) => {
                    const active =
                      language ===
                      item.code;

                    return (
                      <button
                        key={
                          item.code
                        }
                        type="button"
                        onClick={() =>
                          selectLanguage(
                            item.code
                          )
                        }
                        className={`flex h-11 items-center justify-center border text-[9px] font-semibold tracking-[0.12em] transition ${
                          active
                            ? "border-[#c6a064] bg-[#c6a064] text-white"
                            : "border-white/10 text-white/45 hover:border-white/30 hover:text-white"
                        }`}
                        aria-label={
                          item.name
                        }
                      >
                        {
                          item.short
                        }
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* RESERVATION */}
            <Link
              to="/rezervasyon"
              onClick={
                closeMobileMenu
              }
              className="mt-6 flex h-14 items-center justify-center bg-[#b4915c] text-[10px] font-semibold tracking-[0.17em] text-white transition hover:bg-[#9d7b48]"
            >
              {
                texts.header
                  .reserveNow
              }
            </Link>
          </nav>

          {/* MOBILE HOTEL NAME */}
          <div className="mt-8 border-t border-white/10 pt-6">
            <p className="text-[8px] font-semibold tracking-[0.2em] text-[#c6a064]">
              KÜTAHYA
            </p>

            <p className="font-display mt-2 text-lg text-white/55">
              {hotelName}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;