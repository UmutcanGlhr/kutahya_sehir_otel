import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import Header from "../components/Header";
import Footer from "../components/Footer";

import heroImage from "../assets/hero.jpg";
import kutahya1 from "../assets/kutahya/kutahya-1.jpg";

import {
  getHotelGallery,
  getMediaUrl,
  type PublicGalleryImage,
} from "../lib/api";

import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
} from "lucide-react";

/*
|--------------------------------------------------------------------------
| KÜTAHYA NOKTALARI
|--------------------------------------------------------------------------
*/

const basePlaces = [
  {
    number: "01",
    title: "Kütahya Kalesi",
    category: "TARİH",
    description:
      "Şehre hâkim konumu ve tarihi dokusuyla Kütahya'nın en önemli simgelerinden biri.",
    image: heroImage,
    mapQuery:
      "Kütahya Kalesi",
  },

  {
    number: "02",
    title: "Ulu Camii",
    category: "MİMARİ",
    description:
      "Kütahya'nın tarihi merkezinde şehrin kültürel mirasını yansıtan önemli yapılardan biri.",
    image: heroImage,
    mapQuery:
      "Kütahya Ulu Camii",
  },

  {
    number: "03",
    title: "Çini Müzesi",
    category: "SANAT",
    description:
      "Kütahya'nın köklü çini geleneğini ve eşsiz sanat mirasını yakından keşfedin.",
    image: heroImage,
    mapQuery:
      "Kütahya Çini Müzesi",
  },

  {
    number: "04",
    title: "Germiyan Sokak",
    category:
      "ŞEHİR KÜLTÜRÜ",
    description:
      "Geleneksel Kütahya evleri ve tarihi şehir dokusuyla geçmişin izlerini taşıyan özel bir rota.",
    image: heroImage,
    mapQuery:
      "Germiyan Sokak Kütahya",
  },

  {
    number: "05",
    title: "Frig Vadisi",
    category:
      "DOĞA & TARİH",
    description:
      "Kayalara işlenmiş binlerce yıllık izler ve etkileyici doğasıyla unutulmaz bir keşif rotası.",
    image: heroImage,
    mapQuery:
      "Frig Vadisi Kütahya",
  },

  {
    number: "06",
    title:
      "Aizanoi Antik Kenti",
    category:
      "ANTİK KENT",
    description:
      "Anadolu'nun önemli antik yerleşimlerinden biri olan Aizanoi'de geçmişe doğru yolculuğa çıkın.",
    image: heroImage,
    mapQuery:
      "Aizanoi Antik Kenti",
  },
];

function Kutahya() {
  /*
  |--------------------------------------------------------------------------
  | ADMIN GALLERY
  |--------------------------------------------------------------------------
  */

  const [
    kutahyaGallery,
    setKutahyaGallery,
  ] =
    useState<
      PublicGalleryImage[]
    >([]);

  /*
  |--------------------------------------------------------------------------
  | LOAD
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let mounted = true;

    async function loadKutahyaGallery() {
      try {
        const result =
          await getHotelGallery(
            "kutahya"
          );

        if (mounted) {
          setKutahyaGallery(
            result
          );
        }
      } catch (error) {
        /*
         * API çalışmazsa mevcut
         * local fotoğraflar kullanılmaya
         * devam eder.
         */

        console.error(
          "Kütahya galerisi alınamadı:",
          error
        );
      }
    }

    loadKutahyaGallery();

    return () => {
      mounted = false;
    };
  }, []);

  /*
  |--------------------------------------------------------------------------
  | SORTED IMAGES
  |--------------------------------------------------------------------------
  */

  const kutahyaImages =
    useMemo(
      () =>
        [
          ...kutahyaGallery,
        ]
          .filter(
            (image) =>
              image.active !==
              false
          )
          .sort(
            (
              first,
              second
            ) =>
              first.sort_order -
              second.sort_order
          )
          .map(
            (image) =>
              getMediaUrl(
                image.image_url
              )
          )
          .filter(Boolean),
      [
        kutahyaGallery,
      ]
    );

  /*
  |--------------------------------------------------------------------------
  | IMAGE ASSIGNMENTS
  |--------------------------------------------------------------------------
  |
  | Admin sıralaması:
  |
  | 01 → Sayfa Hero
  | 02 → Kütahya Kalesi
  | 03 → Ulu Camii
  | 04 → Çini Müzesi
  | 05 → Germiyan Sokak
  | 06 → Frig Vadisi
  | 07 → Aizanoi
  | 08 → Çini bölümü
  | 09 → Kütahya Mutfağı
  | 10 → Frig Vadisi büyük bölüm
  |
  |--------------------------------------------------------------------------
  */

  const heroBackgroundImage =
    kutahyaImages[0] ||
    kutahya1;

  const places =
    useMemo(
      () =>
        basePlaces.map(
          (
            place,
            index
          ) => ({
            ...place,

            image:
              kutahyaImages[
                index + 1
              ] ||
              place.image,
          })
        ),
      [
        kutahyaImages,
      ]
    );

  const ciniImage =
    kutahyaImages[7] ||
    heroImage;

  const localFlavorsImage =
    kutahyaImages[8] ||
    heroImage;

  const frigImage =
    kutahyaImages[9] ||
    heroImage;

  return (
    <div className="min-h-screen bg-[#f4f0e8]">
      <Header />

      <main>
        {/* ============================================================ */}
        {/* HERO */}
        {/* ============================================================ */}

        <section className="relative h-[700px] overflow-hidden bg-[#111210] lg:h-[700px]">
          {/* HERO IMAGE */}

          <div className="absolute inset-0">
            <img
              src={
                heroBackgroundImage
              }
              alt="Kütahya"
              className="h-full w-full object-cover object-[center_55%]"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/10 to-transparent" />

            <div className="absolute inset-0 bg-black/5" />
          </div>

          <div className="relative mx-auto flex min-h-[650px] max-w-[1400px] items-end px-6 pb-20 lg:px-12">
            <div>
              <Link
                to="/"
                className="mb-8 flex items-center gap-3 text-[10px] tracking-[0.18em] text-white/60 transition hover:text-white"
              >
                <ArrowLeft
                  size={15}
                />

                ANA SAYFA
              </Link>

              <span className="text-[10px] font-semibold tracking-[0.3em] text-[#e1c79d]">
                KÜTAHYA'YI
                KEŞFEDİN
              </span>

              <h1 className="font-display mt-5 text-[75px] leading-[0.9] text-white sm:text-[100px]">
                Tarihin,
                <br />

                <span className="italic text-[#ead6b6]">
                  kültürün şehri.
                </span>
              </h1>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* INTRO */}
        {/* ============================================================ */}

        <section className="px-6 py-24 lg:px-12 lg:py-32">
          <div className="mx-auto grid max-w-[1400px] gap-16 lg:grid-cols-2">
            <div>
              <span className="text-[9px] font-semibold tracking-[0.3em] text-[#9b7948]">
                ŞEHRİ KEŞFEDİN
              </span>

              <h2 className="font-display mt-5 text-[55px] leading-[1] text-[#222]">
                Kütahya'nın

                <span className="italic text-[#9b7948]">
                  {" "}
                  ruhunu yaşayın.
                </span>
              </h2>
            </div>

            <div>
              <p className="text-[15px] leading-8 text-[#6f6b64]">
                Tarihi yapıları,
                çini sanatı,
                geleneksel kültürü
                ve doğal
                güzellikleriyle
                Kütahya,
                misafirlerine
                keşfedilecek zengin
                bir şehir deneyimi
                sunuyor.
              </p>

              <div className="mt-8 flex items-center gap-3 text-[#9b7948]">
                <MapPin
                  size={18}
                />

                <span className="text-sm">
                  Kütahya,
                  Türkiye
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* DISCOVER PLACES */}
        {/* ============================================================ */}

        <section className="bg-[#f4f0e8] px-6 py-24 lg:px-12 lg:py-32">
          <div className="mx-auto max-w-[1450px]">
            {/* HEADER */}

            <div className="mb-16 grid gap-10 lg:grid-cols-[1fr_0.7fr] lg:items-end">
              <div>
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-px w-10 bg-[#a17d4c]" />

                  <span className="text-[9px] font-semibold tracking-[0.3em] text-[#9d7b4e]">
                    KÜTAHYA'YI
                    KEŞFEDİN
                  </span>
                </div>

                <h2 className="font-display max-w-[760px] text-[52px] leading-[0.98] text-[#222] sm:text-[68px] lg:text-[82px]">
                  Şehrin
                  hikâyesine
                  <br />

                  <span className="italic text-[#9d7b4e]">
                    yakından bakın.
                  </span>
                </h2>
              </div>

              <p className="max-w-[470px] text-[14px] leading-7 text-[#77736b] lg:ml-auto">
                Tarihi yapılardan
                geleneksel
                sanatlara, antik
                kentlerden eşsiz
                doğa rotalarına
                kadar Kütahya'nın
                farklı yüzlerini
                keşfedin.
              </p>
            </div>

            {/* EDITORIAL GRID */}

            <div className="grid gap-4 lg:grid-cols-12">
              {places.map(
                (
                  place,
                  index
                ) => {
                  const large =
                    index ===
                      0 ||
                    index ===
                      3 ||
                    index ===
                      4;

                  return (
                    <article
                      key={
                        place.title
                      }
                      className={`group relative overflow-hidden bg-[#1d1e1b] ${
                        large
                          ? "lg:col-span-7"
                          : "lg:col-span-5"
                      }`}
                    >
                      <div
                        className={`relative overflow-hidden ${
                          index ===
                          0
                            ? "h-[620px]"
                            : "h-[500px]"
                        }`}
                      >
                        <img
                          src={
                            place.image
                          }
                          alt={
                            place.title
                          }
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/10" />

                        {/* NUMBER */}

                        <span className="absolute left-7 top-7 text-[9px] font-semibold tracking-[0.25em] text-[#d4b179]">
                          {
                            place.number
                          }
                        </span>

                        {/* MAP BUTTON */}

                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            place.mapQuery
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/10 text-white backdrop-blur-md transition hover:bg-white hover:text-[#222]"
                          aria-label={`${place.title} haritada görüntüle`}
                        >
                          <ArrowUpRight
                            size={
                              17
                            }
                          />
                        </a>

                        {/* TEXT */}

                        <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-9">
                          <div className="flex items-center gap-3">
                            <MapPin
                              size={
                                13
                              }
                              className="text-[#d4b179]"
                            />

                            <span className="text-[8px] font-semibold tracking-[0.24em] text-[#d4b179]">
                              {
                                place.category
                              }
                            </span>
                          </div>

                          <h3 className="font-display mt-4 text-[42px] leading-none text-white sm:text-[50px]">
                            {
                              place.title
                            }
                          </h3>

                          <p className="mt-4 max-w-[500px] text-[12px] leading-6 text-white/55">
                            {
                              place.description
                            }
                          </p>

                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              place.mapQuery
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-6 inline-flex items-center gap-4 text-[8px] font-semibold tracking-[0.2em] text-white/75 transition hover:text-white"
                          >
                            HARİTADA GÖR

                            <ArrowUpRight
                              size={
                                14
                              }
                            />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                }
              )}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* CINI CULTURE */}
        {/* ============================================================ */}

        <section className="overflow-hidden bg-[#1d1e1b] text-white">
          <div className="grid min-h-[760px] lg:grid-cols-[1.08fr_0.92fr]">
            {/* IMAGE */}

            <div className="group relative min-h-[520px] overflow-hidden">
              <img
                src={
                  ciniImage
                }
                alt="Kütahya Çini Sanatı"
                className="absolute inset-0 h-full w-full object-cover transition duration-[1200ms] group-hover:scale-[1.03]"
              />

              <div className="absolute inset-0 bg-black/20" />

              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#1d1e1b]/25" />

              <div className="absolute left-7 top-7 sm:left-10 sm:top-10">
                <span className="text-[9px] font-semibold tracking-[0.28em] text-[#d3ae74]">
                  01 / KÜTAHYA
                  MİRASI
                </span>
              </div>

              <div className="absolute bottom-8 left-8 sm:bottom-10 sm:left-10">
                <div className="flex items-center gap-4">
                  <span className="h-px w-10 bg-[#d3ae74]" />

                  <span className="text-[9px] font-semibold tracking-[0.25em] text-white/75">
                    GELENEKSEL
                    SANAT
                  </span>
                </div>
              </div>
            </div>

            {/* CONTENT */}

            <div className="flex items-center px-7 py-20 sm:px-12 lg:px-16 xl:px-24">
              <div className="max-w-[580px]">
                <div className="mb-7 flex items-center gap-4">
                  <span className="h-px w-10 bg-[#c5a36d]" />

                  <span className="text-[9px] font-semibold tracking-[0.3em] text-[#c5a36d]">
                    KÜTAHYA'NIN
                    İMZASI
                  </span>
                </div>

                <h2 className="font-display text-[54px] leading-[0.98] text-white sm:text-[68px] lg:text-[76px]">
                  Yüzyılların
                  <br />

                  <span className="italic text-[#d9c09a]">
                    sanatı: çini.
                  </span>
                </h2>

                <p className="mt-8 text-[15px] leading-8 text-white/55">
                  Kütahya'nın
                  kültürel
                  kimliğinin en
                  güçlü simgelerinden
                  biri olan çini
                  sanatı, yüzyıllardır
                  ustaların ellerinde
                  şekillenerek
                  yaşamaya devam
                  ediyor.
                </p>

                <p className="mt-5 text-[15px] leading-8 text-white/55">
                  Geleneksel
                  motiflerden özgün
                  renk paletlerine
                  uzanan bu köklü
                  miras, şehrin
                  sokaklarında,
                  müzelerinde ve
                  atölyelerinde
                  ziyaretçilerini
                  karşılıyor.
                </p>

                <div className="mt-10 grid grid-cols-2 border-y border-white/10">
                  <div className="border-r border-white/10 py-7 pr-6">
                    <span className="block text-[8px] font-semibold tracking-[0.2em] text-[#c5a36d]">
                      KÜLTÜR
                    </span>

                    <div className="font-display mt-3 text-2xl text-white">
                      Geleneksel Çini
                    </div>
                  </div>

                  <div className="py-7 pl-6">
                    <span className="block text-[8px] font-semibold tracking-[0.2em] text-[#c5a36d]">
                      KEŞİF
                    </span>

                    <div className="font-display mt-3 text-2xl text-white">
                      Müze &
                      Atölyeler
                    </div>
                  </div>
                </div>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=Kütahya+Çini+Müzesi"
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-9 inline-flex items-center gap-7 text-[9px] font-semibold tracking-[0.18em] text-white"
                >
                  ÇİNİ KÜLTÜRÜNÜ
                  KEŞFET

                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition group-hover:bg-white group-hover:text-[#222]">
                    <ArrowUpRight
                      size={
                        16
                      }
                    />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* LOCAL FLAVORS */}
        {/* ============================================================ */}

        <section className="overflow-hidden bg-[#f1eadf]">
          <div className="grid min-h-[720px] lg:grid-cols-2">
            {/* CONTENT */}

            <div className="flex items-center px-7 py-20 sm:px-12 lg:px-16 xl:px-24">
              <div className="max-w-[580px]">
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-px w-10 bg-[#a17d4c]" />

                  <span className="text-[9px] font-semibold tracking-[0.3em] text-[#9d7b4e]">
                    KÜTAHYA
                    MUTFAĞI
                  </span>
                </div>

                <h2 className="font-display text-[54px] leading-[0.98] text-[#222] sm:text-[68px] lg:text-[78px]">
                  Kütahya'yı
                  <br />

                  <span className="italic text-[#9d7b4e]">
                    tadın.
                  </span>
                </h2>

                <p className="mt-8 text-[15px] leading-8 text-[#6f6b64]">
                  Kütahya'nın
                  mutfağı,
                  Anadolu'nun
                  geleneksel
                  tatlarını şehrin
                  kendine özgü
                  kültürüyle bir
                  araya getiriyor.
                  Yerel lezzetler ve
                  geçmişten
                  günümüze ulaşan
                  tarifler, şehir
                  yolculuğunun
                  önemli bir
                  parçasını
                  oluşturuyor.
                </p>

                <p className="mt-5 text-[15px] leading-8 text-[#6f6b64]">
                  Kütahya'yı
                  keşfederken
                  yalnızca tarihi ve
                  kültürü değil,
                  şehrin sofra
                  geleneğini de
                  deneyimleyin.
                </p>

                <div className="mt-10 grid grid-cols-2 border-y border-black/10">
                  <div className="border-r border-black/10 py-7 pr-6">
                    <span className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                      DENEYİM
                    </span>

                    <div className="font-display mt-3 text-2xl text-[#222]">
                      Yerel Lezzetler
                    </div>
                  </div>

                  <div className="py-7 pl-6">
                    <span className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                      KÜLTÜR
                    </span>

                    <div className="font-display mt-3 text-2xl text-[#222]">
                      Geleneksel
                      Mutfak
                    </div>
                  </div>
                </div>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=Kütahya+yerel+restoranlar"
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-9 inline-flex items-center gap-7 text-[9px] font-semibold tracking-[0.18em] text-[#222]"
                >
                  YEREL LEZZETLERİ
                  KEŞFET

                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-black/20 transition group-hover:bg-[#222] group-hover:text-white">
                    <ArrowUpRight
                      size={
                        16
                      }
                    />
                  </span>
                </a>
              </div>
            </div>

            {/* IMAGE */}

            <div className="group relative min-h-[520px] overflow-hidden lg:min-h-[720px]">
              <img
                src={
                  localFlavorsImage
                }
                alt="Kütahya Mutfağı"
                className="absolute inset-0 h-full w-full object-cover transition duration-[1200ms] group-hover:scale-[1.03]"
              />

              <div className="absolute inset-0 bg-black/15" />

              <div className="absolute bottom-8 left-8 sm:bottom-10 sm:left-10">
                <div className="border border-white/25 bg-black/20 px-5 py-3 backdrop-blur-md">
                  <span className="text-[9px] font-semibold tracking-[0.2em] text-white">
                    KÜTAHYA • YEREL
                    MUTFAK
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* FRIG VALLEY */}
        {/* ============================================================ */}

        <section className="relative min-h-[820px] overflow-hidden">
          <img
            src={
              frigImage
            }
            alt="Frig Vadisi"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-black/45" />

          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent" />

          <div className="relative z-10 mx-auto flex min-h-[820px] max-w-[1450px] items-center px-6 py-24 lg:px-12">
            <div className="max-w-[760px]">
              <div className="mb-7 flex items-center gap-4">
                <span className="h-px w-10 bg-[#d0ad75]" />

                <span className="text-[9px] font-semibold tracking-[0.32em] text-[#e1c79d]">
                  ŞEHRİN ÖTESİNDE
                </span>
              </div>

              <h2 className="font-display text-[58px] leading-[0.94] text-white sm:text-[78px] lg:text-[94px]">
                Binlerce yıllık
                <br />

                <span className="italic text-[#ead6b6]">
                  bir yolculuk.
                </span>
              </h2>

              <p className="mt-8 max-w-[600px] text-[15px] leading-8 text-white/65">
                Frig Vadisi;
                kayalara işlenmiş
                izleri, doğal
                oluşumları ve
                binlerce yıllık
                geçmişiyle Kütahya
                çevresindeki en
                etkileyici keşif
                rotalarından biri.
              </p>

              <p className="mt-5 max-w-[600px] text-[15px] leading-8 text-white/55">
                Doğa ve tarihin iç
                içe geçtiği bu özel
                coğrafyada,
                Anadolu'nun
                geçmişine uzanan
                farklı bir
                yolculuğa çıkın.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Frig+Vadisi+Kütahya"
                  target="_blank"
                  rel="noreferrer"
                  className="group flex h-14 items-center gap-8 bg-white px-7 text-[9px] font-semibold tracking-[0.16em] text-[#222] transition hover:bg-[#b4915c] hover:text-white"
                >
                  FRİG VADİSİ'Nİ
                  KEŞFET

                  <ArrowUpRight
                    size={
                      16
                    }
                    className="transition-transform group-hover:translate-x-1"
                  />
                </a>

                <a
                  href="https://www.google.com/maps/search/?api=1&query=Frig+Vadisi+Kütahya"
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-14 items-center gap-3 border border-white/30 px-6 text-[9px] font-semibold tracking-[0.16em] text-white backdrop-blur-sm transition hover:bg-white hover:text-[#222]"
                >
                  <MapPin
                    size={
                      16
                    }
                  />

                  HARİTADA GÖR
                </a>
              </div>

              <div className="mt-14 flex flex-wrap gap-x-10 gap-y-5 border-t border-white/15 pt-7">
                <div>
                  <span className="block text-[8px] font-semibold tracking-[0.2em] text-[#d0ad75]">
                    DENEYİM
                  </span>

                  <span className="font-display mt-2 block text-2xl text-white">
                    Tarih & Doğa
                  </span>
                </div>

                <div>
                  <span className="block text-[8px] font-semibold tracking-[0.2em] text-[#d0ad75]">
                    BÖLGE
                  </span>

                  <span className="font-display mt-2 block text-2xl text-white">
                    Frigya
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-8 right-8 z-10 hidden text-right lg:block">
            <span className="font-display text-[80px] leading-none text-white/10">
              02
            </span>
          </div>
        </section>

        {/* ============================================================ */}
        {/* FINAL HOTEL CTA */}
        {/* ============================================================ */}

        <section className="relative overflow-hidden bg-[#1d1e1b] px-6 py-24 text-white lg:px-12 lg:py-32">
          <div className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full border border-white/5" />

          <div className="absolute -right-10 -top-10 h-[260px] w-[260px] rounded-full border border-white/5" />

          <div className="relative z-10 mx-auto max-w-[1400px]">
            <div className="grid gap-14 lg:grid-cols-[1fr_0.65fr] lg:items-end">
              <div>
                <div className="mb-7 flex items-center gap-4">
                  <span className="h-px w-10 bg-[#c5a36d]" />

                  <span className="text-[9px] font-semibold tracking-[0.3em] text-[#c5a36d]">
                    KÜTAHYA ŞEHİR
                    OTEL
                  </span>
                </div>

                <h2 className="font-display max-w-[850px] text-[55px] leading-[0.95] sm:text-[72px] lg:text-[88px]">
                  Şehri keşfedin,
                  <br />

                  <span className="italic text-[#d9c09a]">
                    konforunuza
                    geri dönün.
                  </span>
                </h2>

                <p className="mt-8 max-w-[600px] text-[15px] leading-8 text-white/50">
                  Kütahya'nın
                  tarihini,
                  kültürünü ve
                  eşsiz atmosferini
                  keşfettikten sonra
                  gününüzü şehir
                  merkezindeki
                  konforlu konaklama
                  deneyiminizle
                  tamamlayın.
                </p>
              </div>

              <div className="lg:pb-2">
                <div className="border-l border-white/10 pl-8">
                  <span className="text-[8px] font-semibold tracking-[0.24em] text-white/35">
                    KONAKLAMANIZI
                    PLANLAYIN
                  </span>

                  <p className="mt-4 text-[13px] leading-7 text-white/45">
                    Size uygun odayı
                    keşfedin ve
                    Kütahya
                    seyahatinizi
                    tamamlayın.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-14 flex flex-wrap gap-4 border-t border-white/10 pt-10">
              <Link
                to="/odalar"
                className="group flex h-16 min-w-[220px] items-center justify-between bg-white px-7 text-[10px] font-semibold tracking-[0.17em] text-[#222] transition hover:bg-[#b4915c] hover:text-white"
              >
                ODALARIMIZ

                <ArrowUpRight
                  size={
                    17
                  }
                  className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>

              <Link
                to="/rezervasyon"
                className="group flex h-16 min-w-[250px] items-center justify-between bg-[#b4915c] px-7 text-[10px] font-semibold tracking-[0.17em] text-white transition hover:bg-[#c5a36d]"
              >
                REZERVASYON YAP

                <ArrowUpRight
                  size={
                    17
                  }
                  className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>
            </div>

            <div className="mt-16 grid gap-8 border-t border-white/10 pt-10 sm:grid-cols-3">
              <div>
                <span className="text-[8px] font-semibold tracking-[0.2em] text-[#c5a36d]">
                  KONUM
                </span>

                <div className="font-display mt-3 text-2xl">
                  Kütahya Merkez
                </div>
              </div>

              <div>
                <span className="text-[8px] font-semibold tracking-[0.2em] text-[#c5a36d]">
                  RESEPSİYON
                </span>

                <div className="font-display mt-3 text-2xl">
                  7 / 24
                </div>
              </div>

              <div>
                <span className="text-[8px] font-semibold tracking-[0.2em] text-[#c5a36d]">
                  KONAKLAMA
                </span>

                <div className="font-display mt-3 text-2xl">
                  Şehrin Kalbinde
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Kutahya;