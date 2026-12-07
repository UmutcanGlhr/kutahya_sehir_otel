import { useSiteCopy } from "../i18n/siteCopy";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  BedDouble,
  Car,
  Clock,
  Coffee,
  Map,
  MapPin,
  Maximize2,
  Users,
  Wifi,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import HotelSpaces from "../components/HotelSpaces";
import GoogleReviews from "../components/GoogleReviews";

import { useLanguage } from "../context/LanguageContext";
import { getLocalizedRoomContent } from "../i18n/roomTranslations";
import { useHotel } from "../context/HotelContext";
import { homeEditorSections } from "../data/homeEditorFields";

import {
  getHotelGallery,
  getMediaUrl,
  getRooms,
  getServices,
  type ApiRoom,
  type HotelService,
  type PublicGalleryImage,
} from "../lib/api";

import {
  rooms as localRooms,
} from "../data/rooms";

import type {
  Room,
} from "../data/rooms";

import heroImage from "../assets/hero.jpg";

const fallbackServices: HotelService[] = [
  {
    id: 1,
    service_key: "wifi",
    title: "Hızlı Wi-Fi",
    description:
      "Otelin tüm alanlarında kesintisiz ve hızlı internet erişimi.",
    icon: "wifi",
    sort_order: 1,
  },
  {
    id: 2,
    service_key: "breakfast",
    title: "Açık Büfe Kahvaltı",
    description:
      "Güne özenle hazırlanan zengin kahvaltı seçenekleriyle başlayın.",
    icon: "coffee",
    sort_order: 2,
  },
  {
    id: 3,
    service_key: "reception",
    title: "24 Saat Resepsiyon",
    description:
      "Günün her saatinde ihtiyaçlarınız için yanınızdayız.",
    icon: "clock",
    sort_order: 3,
  },
  {
    id: 4,
    service_key: "parking",
    title: "Otopark",
    description:
      "Misafirlerimizin araçları için rahat ve güvenli park imkânı.",
    icon: "car",
    sort_order: 4,
  },
];

function ServiceIcon({
  icon,
}: {
  icon: HotelService["icon"];
}) {
  if (icon === "coffee") {
    return (
      <Coffee
        size={27}
        strokeWidth={1.4}
        className="text-[#9b7948]"
      />
    );
  }

  if (icon === "clock") {
    return (
      <Clock
        size={27}
        strokeWidth={1.4}
        className="text-[#9b7948]"
      />
    );
  }

  if (icon === "car") {
    return (
      <Car
        size={27}
        strokeWidth={1.4}
        className="text-[#9b7948]"
      />
    );
  }

  return (
    <Wifi
      size={27}
      strokeWidth={1.4}
      className="text-[#9b7948]"
    />
  );
}

function Home() {
  const siteCopy = useSiteCopy();


  

  const { texts, language, cmsHome, cmsRooms, cmsServices } = useLanguage();
  const { hotel } = useHotel();
  const defaults = Object.fromEntries(homeEditorSections.flatMap(section => section.fields.map(field => [field.key, field.defaultValue])));
  function copy(key: string, fallback?: string) {
    const saved = cmsHome[key];
    return saved ?? fallback ?? siteCopy(defaults[key] ?? "");
  }
  const breakfastHours = `${(hotel?.breakfast_start || "07:30").slice(0, 5)} — ${(hotel?.breakfast_end || "10:00").slice(0, 5)}`;
  const locationAddress = hotel?.address || "Meydan Mahallesi, Gümüşdere Sokak No: 25/1";
  const locationCity = [hotel?.city || "Kütahya", hotel?.country || "Türkiye"].join(" / ");
  const mapQuery = [hotel?.hotel_name || "Kütahya Şehir Otel", locationAddress, locationCity].join(" ");
  const mapSearch = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const mapLink = /^https?:\/\//i.test(hotel?.maps_url || "") ? hotel!.maps_url! : mapSearch;
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;


  /*
  |--------------------------------------------------------------------------
  | GALLERY STATES
  |--------------------------------------------------------------------------
  */



  const [
    heroGallery,
    setHeroGallery,
  ] = useState<PublicGalleryImage[]>([]);

  const [
  kutahyaGallery,
  setKutahyaGallery,
] = useState<
  PublicGalleryImage[]
>([]);

  const [
    generalGallery,
    setGeneralGallery,
  ] = useState<PublicGalleryImage[]>([]);

  const [
    breakfastGallery,
    setBreakfastGallery,
  ] = useState<PublicGalleryImage[]>([]);

  /*
  |--------------------------------------------------------------------------
  | HERO SLIDER STATE
  |--------------------------------------------------------------------------
  */

  const [
    activeHeroIndex,
    setActiveHeroIndex,
  ] = useState(0);

  /*
  |--------------------------------------------------------------------------
  | ROOM STATES
  |--------------------------------------------------------------------------
  */

  const [
  services,
  setServices,
] = useState<HotelService[]>([]);

const [
  servicesLoaded,
  setServicesLoaded,
] = useState(false);

  const [
    apiRooms,
    setApiRooms,
  ] = useState<ApiRoom[]>([]);

  const [
    backendRoomsLoaded,
    setBackendRoomsLoaded,
  ] = useState(false);

  /*
  |--------------------------------------------------------------------------
  | HERO GALLERY
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let mounted = true;

    async function loadHeroGallery() {
      try {
        const result =
          await getHotelGallery(
            "hero"
          );

        if (mounted) {
          setHeroGallery(
            result
          );
        }
      } catch (error) {
        console.error(
          "Hero görselleri alınamadı:",
          error
        );
      }
    }

    loadHeroGallery();

    return () => {
      mounted = false;
    };
  }, []);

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
      console.error(
        "Kütahya görseli alınamadı:",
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
  | GENERAL GALLERY
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let mounted = true;

    async function loadGeneralGallery() {
      try {
        const result =
          await getHotelGallery(
            "genel"
          );

        if (mounted) {
          setGeneralGallery(
            result
          );
        }
      } catch (error) {
        console.error(
          "Genel otel galerisi alınamadı:",
          error
        );
      }
    }

    loadGeneralGallery();

    return () => {
      mounted = false;
    };
  }, []);

  /*
  |--------------------------------------------------------------------------
  | BREAKFAST GALLERY
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let mounted = true;

    async function loadBreakfastGallery() {
      try {
        const result =
          await getHotelGallery(
            "kahvalti"
          );

        if (mounted) {
          setBreakfastGallery(
            result
          );
        }
      } catch (error) {
        console.error(
          "Kahvaltı galerisi alınamadı:",
          error
        );
      }
    }

    loadBreakfastGallery();

    return () => {
      mounted = false;
    };
  }, []);


  useEffect(() => {
  let mounted = true;

  async function loadServices() {
    try {
      const result =
        await getServices();

      if (mounted) {
        setServices(result);
        setServicesLoaded(true);
      }
    } catch (error) {
      console.error(
        "Hizmetler alınamadı:",
        error
      );

      if (mounted) {
        setServicesLoaded(false);
      }
    }
  }

  loadServices();

  return () => {
    mounted = false;
  };
}, []);

  /*
  |--------------------------------------------------------------------------
  | HERO IMAGES
  |--------------------------------------------------------------------------
  */

  const heroImages =
    useMemo(
      () =>
        [...heroGallery]
          .filter(
            (image) =>
              image.active !== false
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
      [heroGallery]
    );

  /*
  |--------------------------------------------------------------------------
  | HERO SLIDES
  |--------------------------------------------------------------------------
  |
  | Admin panelinde Hero resmi yoksa mevcut hero.jpg kullanılır.
  |
  */

  const heroSlides =
    heroImages.length > 0
      ? heroImages
      : [heroImage];

  /*
  |--------------------------------------------------------------------------
  | HERO INDEX RESET
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    setActiveHeroIndex(0);
  }, [heroSlides.length]);

  /*
  |--------------------------------------------------------------------------
  | HERO AUTO SLIDER
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (
      heroSlides.length <= 1
    ) {
      return;
    }

    const interval =
      window.setInterval(
        () => {
          setActiveHeroIndex(
            (current) =>
              current ===
              heroSlides.length -
                1
                ? 0
                : current + 1
          );
        },
        6000
      );

    return () => {
      window.clearInterval(
        interval
      );
    };
  }, [heroSlides.length]);

  /*
  |--------------------------------------------------------------------------
  | GENERAL IMAGES
  |--------------------------------------------------------------------------
  */

  const generalImages =
    useMemo(
      () =>
        [...generalGallery]
          .filter(
            (image) =>
              image.active !== false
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
      [generalGallery]
    );

  const introMainImage =
    generalImages[0] ||
    heroImage;

  const introSmallImage =
    generalImages[1] ||
    generalImages[0] ||
    heroImage;

  /*
  |--------------------------------------------------------------------------
  | BREAKFAST IMAGE
  |--------------------------------------------------------------------------
  */

  const kutahyaImages =
  useMemo(
    () =>
      [...kutahyaGallery]
        .filter(
          (image) =>
            image.active !== false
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
    [kutahyaGallery]
  );

const kutahyaBackgroundImage =
  kutahyaImages[0] ||
  heroImage;

  const breakfastImages =
    useMemo(
      () =>
        [...breakfastGallery]
          .filter(
            (image) =>
              image.active !== false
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
      [breakfastGallery]
    );

  const breakfastImage =
    breakfastImages[0] ||
    heroImage;

  /*
  |--------------------------------------------------------------------------
  | BACKEND'DEN ODALARI GETİR
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let mounted = true;

    async function loadRooms() {
      try {
        const result =
          await getRooms();

        if (mounted) {
          setApiRooms(
            result
          );

          setBackendRoomsLoaded(
            true
          );
        }
      } catch (error) {
        console.error(
          "Ana sayfa odaları alınamadı:",
          error
        );

        if (mounted) {
          setBackendRoomsLoaded(
            false
          );
        }
      }
    }

    loadRooms();

    return () => {
      mounted = false;
    };
  }, []);

  /*
  |--------------------------------------------------------------------------
  | BACKEND + LOCAL ROOM DATA
  |--------------------------------------------------------------------------
  */

  const mergedRooms =
    useMemo<Room[]>(
      () => {
        /*
         * Backend çalışmıyorsa local oda verilerini kullan.
         */

        if (
          !backendRoomsLoaded
        ) {
          return localRooms;
        }

        return apiRooms
          .map(
            (
              apiRoom
            ): Room | null => {
              const localRoom =
                localRooms.find(
                  (room) =>
                    room.slug ===
                    apiRoom.slug
                );

              if (
                !localRoom
              ) {
                return null;
              }

              /*
              |--------------------------------------------------------------------------
              | ADMIN ODA FOTOĞRAFLARI
              |--------------------------------------------------------------------------
              */

              const apiImages =
                [
                  ...(
                    apiRoom.images ||
                    []
                  ),
                ]
                  .sort(
                    (
                      first,
                      second
                    ) => {
                      if (
                        first.is_cover &&
                        !second.is_cover
                      ) {
                        return -1;
                      }

                      if (
                        !first.is_cover &&
                        second.is_cover
                      ) {
                        return 1;
                      }

                      return (
                        first.sort_order -
                        second.sort_order
                      );
                    }
                  )
                  .map(
                    (image) =>
                      getMediaUrl(
                        image.image_url
                      )
                  )
                  .filter(Boolean);

              /*
              |--------------------------------------------------------------------------
              | COVER
              |--------------------------------------------------------------------------
              */

              const backendCover =
                apiRoom.cover_image
                  ? getMediaUrl(
                      apiRoom.cover_image
                    )
                  : apiImages[0];

              const roomCover =
                backendCover ||
                localRoom.image;

              const roomImages =
                apiImages.length >
                0
                  ? apiImages
                  : localRoom.images;

              return {
                ...localRoom,

                id:
                  apiRoom.id,

                name:
                  apiRoom.name,

                description:
                  apiRoom.description ??
                  localRoom.description,

                capacity:
                  apiRoom.capacity,

                size:
                  apiRoom.size ??
                  localRoom.size,

                bed:
                  apiRoom.bed ??
                  localRoom.bed,

                basePrice:
                  Number(
                    apiRoom.base_price
                  ),

                image:
                  roomCover,

                images:
                  roomImages,
              };
            }
          )
          .filter(
            (
              room
            ): room is Room =>
              room !== null
          );
      },
      [
        apiRooms,
        backendRoomsLoaded,
      ]
    );

  /*
  |--------------------------------------------------------------------------
  | ANA SAYFADA GÖSTERİLEN ODALAR
  |--------------------------------------------------------------------------
  */

  const homeRooms =
    mergedRooms.filter(
      (room) =>
        [
          "standart-oda",
          "deluxe-oda",
          "aile-odasi",
        ].includes(
          room.slug
        )
    ).map(room => {
      const fallback = getLocalizedRoomContent(room.slug, language);
      const dynamic = cmsRooms[room.slug];
      return { ...room, name: dynamic?.name || fallback?.name || room.name,
        shortDescription: fallback?.shortDescription || room.shortDescription,
        description: dynamic?.description || fallback?.description || room.description,
        bed: dynamic?.bed || fallback?.bed || room.bed, features: fallback?.features || room.features };
    });

  /*
  |--------------------------------------------------------------------------
  | VISIBLE SERVICES
  |--------------------------------------------------------------------------
  |
  | Backend bağlantısı başarılıysa yalnızca API'den gelen aktif hizmetler
  | gösterilir. API'ye ulaşılamazsa mevcut sabit hizmetler yedek olarak
  | gösterilmeye devam eder.
  |
  */

  const visibleServices = (servicesLoaded ? services : fallbackServices).map(service => {
    const localized = cmsServices[service.service_key];
    return { ...service, title: localized?.title || siteCopy(service.title), description: localized?.description || siteCopy(service.description) };
  });

  return (
    <div className="min-h-screen bg-[#f6f3ed]">

      {/* ================================================================ */}
      {/* HERO */}
      {/* ================================================================ */}

      <section className="relative min-h-screen overflow-hidden">

        {/* HERO SLIDER BACKGROUND */}

        <div className="absolute inset-0">

          {heroSlides.map(
            (
              image,
              index
            ) => (
              <img
                key={`${image}-${index}`}
                src={image}
                alt={`Kütahya Şehir Otel ${
                  index + 1
                }`}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1800ms] ease-in-out ${
                  activeHeroIndex ===
                  index
                    ? "scale-100 opacity-100"
                    : "scale-[1.035] opacity-0"
                }`}
              />
            )
          )}

          <div className="absolute inset-0 bg-black/40" />

          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/10 to-black/70" />
        </div>

        {/* NAVBAR */}

        <Header
          variant="overlay"
        />

        {/* HERO CONTENT */}

        <div className="relative z-10 mx-auto flex min-h-screen max-w-[1500px] items-center px-6 pb-20 pt-[120px] lg:px-12">

          <div className="max-w-[900px]">

            <div className="mb-7 flex items-center gap-4">

              <div className="h-px w-12 bg-[#d9b97c]" />

              <span className="text-[11px] font-medium tracking-[0.3em] text-[#e5ca98]">
                {copy("hero_badge", texts.home.heroBadge)}
              </span>

            </div>

            <h1 className="font-display text-[55px] font-medium leading-[0.95] tracking-[-0.03em] text-white sm:text-[75px] lg:text-[100px]">

              {copy("hero_title", texts.home.heroTitle1)}

              <br />

              <span className="italic text-[#ead9bd]">
                {copy("hero_title_accent", texts.home.heroTitle2)}
              </span>

            </h1>

            <p className="mt-8 max-w-[600px] text-[15px] font-light leading-7 text-white/75">
              {copy("hero_description", texts.home.heroDescription)}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-7">

              <Link
                to="/odalar"
                className="flex h-[56px] items-center gap-8 bg-white px-7 text-[11px] font-semibold tracking-[0.15em] text-[#222] transition hover:bg-[#b6935b] hover:text-white"
              >
                {copy("hero_rooms_button", texts.home.exploreRooms)}

                <ArrowRight
                  size={17}
                />
              </Link>

              <Link
                to="/kutahya"
                className="flex items-center gap-2 text-white/70 transition hover:text-white"
              >
                <MapPin
                  size={16}
                />

                <span className="text-xs">
                  {copy("hero_kutahya_button", texts.home.discoverKutahya)}
                </span>
              </Link>

            </div>

          </div>

        </div>

        {/* HERO SLIDER INDICATORS */}

        {heroSlides.length >
          1 && (
          <div className="absolute bottom-9 left-6 z-20 flex items-center gap-3 lg:left-12">

            {heroSlides.map(
              (
                _,
                index
              ) => (
                <button
                  key={
                    index
                  }
                  type="button"
                  onClick={() =>
                    setActiveHeroIndex(
                      index
                    )
                  }
                  aria-label={`Hero görseli ${
                    index + 1
                  }`}
                  aria-current={
                    activeHeroIndex ===
                    index
                      ? "true"
                      : undefined
                  }
                  className="group flex h-6 items-center"
                >
                  <span
                    className={`block h-px transition-all duration-500 ${
                      activeHeroIndex ===
                      index
                        ? "w-12 bg-[#e0c08e]"
                        : "w-5 bg-white/40 group-hover:bg-white/80"
                    }`}
                  />
                </button>
              )
            )}

          </div>
        )}

        {/* HERO COUNTER */}

        {heroSlides.length >
          1 && (
          <div className="absolute bottom-10 right-6 z-20 hidden items-center gap-2 text-[9px] tracking-[0.2em] text-white/60 sm:flex lg:right-12">

            <span className="text-white">
              {String(
                activeHeroIndex +
                  1
              ).padStart(
                2,
                "0"
              )}
            </span>

            <span>
              /
            </span>

            <span>
              {String(
                heroSlides.length
              ).padStart(
                2,
                "0"
              )}
            </span>

          </div>
        )}

      </section>

      {/* ================================================================ */}
      {/* HOTEL INTRO */}
      {/* ================================================================ */}

      <section
        id="otelimiz"
        className="relative overflow-hidden bg-[#f5f1e9] py-24 lg:py-36"
      >

        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">

          <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-24">

            {/* LEFT */}

            <div className="relative">

              <div className="relative ml-auto h-[500px] w-[88%] overflow-hidden lg:h-[650px]">

                <img
                  src={
                    introMainImage
                  }
                  alt="Kütahya Şehir Otel"
                  className="h-full w-full object-cover transition duration-700 hover:scale-105"
                />

              </div>

              {/* SMALL IMAGE */}

              <div className="absolute -bottom-14 left-0 hidden h-[270px] w-[230px] overflow-hidden border-[12px] border-[#f5f1e9] lg:block">

                <img
                  src={
                    introSmallImage
                  }
                  alt="Kütahya Şehir Otel"
                  className="h-full w-full object-cover"
                />

              </div>

            </div>

            {/* RIGHT */}

            <div className="lg:pl-5">

              <div className="mb-6 flex items-center gap-4">

                <div className="h-px w-10 bg-[#b18d55]" />

                <span className="text-[10px] font-semibold tracking-[0.3em] text-[#9b7948]">
                  {copy("intro_badge", texts.home.introBadge)}
                </span>

              </div>

              <h2 className="font-display text-[48px] leading-[1.02] text-[#222] sm:text-[60px] lg:text-[72px]">

                {copy("intro_title", texts.home.introTitle)}

                <br />

                <span className="italic text-[#96784e]">
                  {copy("intro_title_accent", texts.home.introTitleAccent)}
                </span>

              </h2>

              <p className="mt-8 max-w-[560px] text-[15px] leading-8 text-[#6b6862]">
                {copy("intro_description_1", texts.home.introDescription1)}
              </p>

              <p className="mt-5 max-w-[560px] text-[15px] leading-8 text-[#6b6862]">
                {copy("intro_description_2", texts.home.introDescription2)}
              </p>

              <div className="mt-10 grid max-w-[560px] grid-cols-2 gap-7 border-y border-black/10 py-7">

                <div>

                  <div className="font-display text-4xl text-[#222]">
                    {
                      mergedRooms.length
                    }
                  </div>

                  <div className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-[#9b7948]">
                    {copy("intro_rooms_label", texts.home.roomOptions)}
                  </div>

                </div>

                <div>

                  <div className="font-display text-4xl text-[#222]">
                    {copy("intro_reception_value")}
                  </div>

                  <div className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-[#9b7948]">
                    {copy("intro_reception_label", texts.home.receptionService)}
                  </div>

                </div>

              </div>

              <a
                href="#otel-alanlari"
                className="group mt-9 flex w-fit items-center gap-8 text-[11px] font-semibold tracking-[0.16em] text-[#222]"
              >

                {copy("intro_button", texts.home.discoverHotel)}

                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-black/20 transition duration-300 group-hover:bg-[#222] group-hover:text-white">

                  <ArrowUpRight
                    size={17}
                  />

                </span>

              </a>

            </div>

          </div>

        </div>

      </section>

      {/* ================================================================ */}
      {/* ROOMS */}
      {/* ================================================================ */}

      <section className="bg-[#1d1e1b] py-24 text-white lg:py-32">

        <div className="mx-auto max-w-[1500px] px-6 lg:px-12">

          {/* HEADER */}

          <div className="mb-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">

            <div>

              <div className="mb-5 flex items-center gap-4">

                <div className="h-px w-10 bg-[#c5a36d]" />

                <span className="text-[10px] font-semibold tracking-[0.3em] text-[#c5a36d]">
                  {copy("rooms_badge", texts.home.roomsBadge)}
                </span>

              </div>

              <h2 className="font-display text-[50px] leading-none sm:text-[65px] lg:text-[78px]">
                {copy("rooms_title", texts.home.roomsTitle)}
              </h2>

              <p className="mt-6 max-w-[550px] text-sm leading-7 text-white/50">
                {copy("rooms_description", texts.home.roomsDescription)}
              </p>

            </div>

            <Link
              to="/odalar"
              className="group flex items-center gap-7 text-[10px] font-semibold tracking-[0.16em] text-white"
            >

              {copy("rooms_button", texts.home.allRooms)}

              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition group-hover:bg-white group-hover:text-black">

                <ArrowRight
                  size={16}
                />

              </span>

            </Link>

          </div>

          {/* ROOM GRID */}

          <div className="grid gap-7 lg:grid-cols-3">

            {homeRooms.map(
              (
                room
              ) => (
                <article
                  key={
                    room.id
                  }
                  className="group"
                >

                  {/* IMAGE */}

                  <Link
                    to={`/odalar/${room.slug}`}
                    className="block"
                  >

                    <div className="relative h-[450px] overflow-hidden">

                      <img
                        src={
                          room.image
                        }
                        alt={
                          room.name
                        }
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                      {room.featured && (
                        <div className="absolute left-6 top-6 bg-white/95 px-4 py-2 text-[9px] font-semibold tracking-[0.15em] text-black">
                          {copy("rooms_featured", texts.home.featuredRoom)}
                        </div>
                      )}

                    </div>

                  </Link>

                  {/* CONTENT */}

                  <div className="border border-white/10 border-t-0 p-7">

                    <div className="flex items-center justify-between gap-4">

                      <h3 className="font-display text-3xl">
                        {
                          room.name
                        }
                      </h3>

                      <Link
                        to={`/odalar/${room.slug}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 transition group-hover:bg-white group-hover:text-black"
                        aria-label={`${room.name} detaylarını görüntüle`}
                      >

                        <ArrowUpRight
                          size={16}
                        />

                      </Link>

                    </div>

                    {/* ROOM INFO */}

                    <div className="mt-6 flex flex-wrap gap-5 text-[11px] text-white/50">

                      <span className="flex items-center gap-2">

                        <Users
                          size={15}
                        />

                        {
                          room.capacity
                        }{" "}
                        {copy("rooms_person")}

                      </span>

                      <span className="flex items-center gap-2">

                        <Maximize2
                          size={15}
                        />

                        {
                          room.size
                        }{" "}
                        {copy("rooms_size_unit")}

                      </span>

                      <span className="flex items-center gap-2">

                        <BedDouble
                          size={15}
                        />

                        {
                          room.bed
                        }

                      </span>

                    </div>

                    {/* ICONS */}

                    <div className="mt-5 flex gap-3 border-t border-white/10 pt-5 text-white/40">

                      <Wifi
                        size={16}
                      />

                      <Coffee
                        size={16}
                      />

                    </div>

                  </div>

                </article>
              )
            )}

          </div>

        </div>

      </section>

      {/* ================================================================ */}
      {/* HOTEL SPACES */}
      {/* ================================================================ */}

      <div id="otel-alanlari">
        <HotelSpaces />
      </div>

      {/* ================================================================ */}
      {/* SERVICES */}
      {/* ================================================================ */}

      <section
        id="hizmetler"
        className="bg-[#f4f0e8] py-24 lg:py-32"
      >
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
            {/* LEFT */}

            <div>
              <div className="mb-5 flex items-center gap-4">
                <div className="h-px w-10 bg-[#ad8953]" />

                <span className="text-[10px] font-semibold tracking-[0.3em] text-[#9a7748]">
                  {copy("services_badge", texts.home.servicesBadge)}
                </span>
              </div>

              <h2 className="font-display text-[52px] leading-[1] text-[#222] sm:text-[65px]">
                {copy("services_title", texts.home.servicesTitle)}
                <br />

                <span className="italic text-[#9b7b50]">
                  {copy("services_title_accent", texts.home.servicesTitleAccent)}
                </span>
              </h2>

              <p className="mt-7 max-w-[430px] text-[14px] leading-7 text-[#6a6761]">
                {copy("services_description", texts.home.servicesDescription)}
              </p>
            </div>

            {/* RIGHT */}

            <div className="grid border-l border-t border-black/10 sm:grid-cols-2">
              {visibleServices.map(
                (service) => (
                  <article
                    key={service.id}
                    className="border-b border-r border-black/10 p-8 transition duration-300 hover:bg-white/50 lg:p-10"
                  >
                    <ServiceIcon
                      icon={
                        service.icon
                      }
                    />

                    <h3 className="font-display mt-8 text-3xl text-[#222]">
                      {
                        service.title
                      }
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-[#77736c]">
                      {
                        service.description
                      }
                    </p>
                  </article>
                )
              )}

              {servicesLoaded &&
                visibleServices.length ===
                  0 && (
                  <div className="col-span-full border-b border-r border-black/10 p-10">
                    <p className="text-sm text-[#77736c]">
                      {copy("services_empty", texts.home.noActiveServices)}
                    </p>
                  </div>
                )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================ */}
      {/* BREAKFAST */}
      {/* ================================================================ */}

      <section className="bg-[#ece6da]">

        <div className="grid min-h-[720px] lg:grid-cols-2">

          {/* IMAGE */}

          <div className="relative min-h-[500px] overflow-hidden">

            <img
              src={
                breakfastImage
              }
              alt={siteCopy("Kütahya Şehir Otel Kahvaltı")}
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-black/10" />

            <div className="absolute bottom-8 left-8 border border-white/30 bg-black/20 px-5 py-3 backdrop-blur-md">

              <span className="text-[10px] tracking-[0.2em] text-white">
                {copy("breakfast_every_morning")} {breakfastHours}
              </span>

            </div>

          </div>

          {/* CONTENT */}

          <div className="flex items-center px-7 py-20 sm:px-14 lg:px-20 xl:px-28">

            <div>

              <div className="mb-6 flex items-center gap-4">

                <span className="h-px w-10 bg-[#aa8753]" />

                <span className="text-[10px] font-semibold tracking-[0.3em] text-[#967548]">
                  {copy("breakfast_badge", texts.home.breakfastBadge)}
                </span>

              </div>

              <h2 className="font-display text-[52px] leading-[1] text-[#222] sm:text-[68px]">

                {copy("breakfast_title", texts.home.breakfastTitle)}

                <br />

                <span className="italic text-[#99784f]">
                  {copy("breakfast_title_accent", texts.home.breakfastTitleAccent)}
                </span>

              </h2>

              <p className="mt-8 max-w-[520px] text-[15px] leading-8 text-[#6c6861]">
                {copy("breakfast_description", texts.home.breakfastDescription)}
              </p>

              <div className="mt-10 flex flex-wrap gap-x-10 gap-y-5 border-y border-black/10 py-7">

                <div>

                  <div className="text-[10px] tracking-[0.18em] text-[#a17d4c]">
                    {copy("breakfast_hours_label")}
                  </div>

                  <div className="font-display mt-2 text-2xl">
                    {breakfastHours}
                  </div>

                </div>

                <div>

                  <div className="text-[10px] tracking-[0.18em] text-[#a17d4c]">
                    {copy("breakfast_service_label")}
                  </div>

                  <div className="font-display mt-2 text-2xl">
                    {copy("breakfast_service_value")}
                  </div>

                </div>

              </div>

              <a
                href="#otel-alanlari"
                className="group mt-9 flex w-fit items-center gap-8 text-[10px] font-semibold tracking-[0.16em]"
              >

                {copy("breakfast_button")}

                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-black/20 transition group-hover:bg-[#222] group-hover:text-white">

                  <ArrowUpRight
                    size={16}
                  />

                </span>

              </a>

            </div>

          </div>

        </div>

      </section>


      {/* ================================================================ */}
      {/* LOCATION */}
      {/* ================================================================ */}

      <section className="bg-[#ebe5da] px-6 py-20 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-[1400px]">
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-[#a17d4c]" />

                <span className="text-[9px] font-semibold tracking-[0.28em] text-[#9d7b4e]">
                  {copy("location_badge")}
                </span>
              </div>

              <h2 className="font-display mt-4 text-[44px] leading-none text-[#222] sm:text-[56px]">
                {copy("location_title")}
                <br />

                <span className="italic text-[#9d7b4e]">
                  {copy("location_title_accent")}
                </span>
              </h2>

              <p className="mt-5 max-w-[560px] text-[13px] leading-7 text-[#6f6b64]">
                {copy("location_description")}
              </p>
            </div>

            <a
              href={mapLink}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-5 text-[9px] font-semibold tracking-[0.16em] text-[#222]"
            >
              {copy("location_button_top")}

              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-black/15 transition group-hover:bg-[#222] group-hover:text-white">
                <ArrowUpRight
                  size={16}
                />
              </span>
            </a>
          </div>

          <div className="overflow-hidden rounded-[28px] border border-black/[0.08] bg-white shadow-[0_24px_70px_rgba(35,28,20,0.08)]">
            <div className="grid lg:grid-cols-[0.35fr_0.65fr]">
              <div className="flex flex-col justify-between bg-[#1d1e1b] p-7 text-white sm:p-9 lg:p-10">
                <div>
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#b4915c] text-white">
                    <MapPin
                      size={20}
                      strokeWidth={1.7}
                    />
                  </span>

                  <p className="mt-7 text-[9px] font-semibold tracking-[0.22em] text-[#c5a36d]">
                    {copy("location_card_badge")}
                  </p>

                  <h3 className="font-display mt-4 text-[34px] leading-[1.05] text-[#f7f3eb]">
                    {copy("location_card_title")}
                    <br />
                    {copy("location_card_title2")}
                  </h3>

                  <div className="mt-8 border-t border-white/10 pt-6">
                    <p className="text-[8px] font-semibold tracking-[0.18em] text-white/35">
                      {copy("location_address_label")}
                    </p>

                    <p className="mt-3 text-[13px] leading-7 text-white/75">
                      {locationAddress}
                      <br />
                      {locationCity}
                    </p>
                  </div>
                </div>

                <a
                  href={mapLink}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-9 flex h-14 items-center justify-between rounded-[14px] bg-[#b4915c] px-5 text-[9px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#c39d64]"
                >
                  {copy("location_button")}

                  <ArrowUpRight
                    size={15}
                    className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </div>

              <div className="relative min-h-[430px] bg-[#d8d1c6] lg:min-h-[520px]">
                <iframe
                  title={siteCopy("Kütahya Şehir Otel Konumu")}
                  src={mapEmbed}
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
        </div>
      </section>

      {/* ================================================================ */}
      {/* DISCOVER KUTAHYA */}
      {/* ================================================================ */}

      <section
        id="kutahya"
        className="relative min-h-[760px] overflow-hidden"
      >

       <img
  src={
    kutahyaBackgroundImage
  }
  alt={siteCopy("Kütahya")}
  className="absolute inset-0 h-full w-full object-cover"
/>

        <div className="absolute inset-0 bg-black/50" />

        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[760px] max-w-[1400px] items-center px-6 py-20 lg:px-12">

          <div className="max-w-[700px]">

            <div className="mb-6 flex items-center gap-4">

              <div className="h-px w-10 bg-[#d0ad75]" />

              <span className="text-[10px] font-semibold tracking-[0.32em] text-[#e1c79d]">
                {copy("kutahya_badge", texts.home.kutahyaBadge)}
              </span>

            </div>

            <h2 className="font-display text-[60px] leading-[0.95] text-white sm:text-[78px] lg:text-[90px]">

              {copy("kutahya_title", texts.home.kutahyaTitle)}

              <br />

              <span className="italic text-[#ead6b6]">
                {copy("kutahya_title_accent", texts.home.kutahyaTitleAccent)}
              </span>

            </h2>

            <p className="mt-8 max-w-[570px] text-[15px] leading-8 text-white/65">
              {copy("kutahya_description", texts.home.kutahyaDescription)}
            </p>

            <div className="mt-10 flex flex-wrap gap-4">

              <Link
                to="/kutahya"
                className="flex h-14 items-center gap-8 bg-white px-7 text-[10px] font-semibold tracking-[0.15em] text-[#222] transition hover:bg-[#b4915c] hover:text-white"
              >

                {copy("kutahya_button", texts.home.discoverKutahya)}

                <ArrowRight
                  size={17}
                />

              </Link>

              <a
                href={mapLink}
                target="_blank"
                rel="noreferrer"
                className="flex h-14 items-center gap-3 border border-white/30 px-6 text-[10px] font-semibold tracking-[0.15em] text-white backdrop-blur-sm transition hover:bg-white hover:text-[#222]"
              >

                <Map
                  size={17}
                />

                {copy("kutahya_map_button", texts.home.viewOnMap)}

              </a>

            </div>

          </div>

        </div>

      </section>

      {/* GOOGLE REVIEWS */}

      <GoogleReviews />

      {/* ================================================================ */}
      {/* RESERVATION CTA */}
      {/* ================================================================ */}

      <section className="bg-[#b18e59] px-6 py-20 lg:px-12 lg:py-24">

        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-10 lg:flex-row lg:items-center">

          <div>

            <span className="text-[9px] font-semibold tracking-[0.3em] text-white/60">
              {copy("reservation_badge")}
            </span>

            <h2 className="font-display mt-4 text-[45px] leading-none text-white sm:text-[60px]">

              {copy("reservation_title", texts.home.reservationTitle)}

              <span className="italic">
                {" "}
                {copy("reservation_title_accent", texts.home.reservationTitleAccent)}
              </span>

            </h2>

          </div>

          <Link
            to="/rezervasyon"
            className="group flex h-[64px] shrink-0 items-center justify-between gap-10 bg-[#1f201d] px-8 text-[10px] font-semibold tracking-[0.17em] text-white transition hover:bg-white hover:text-[#222]"
          >

            {copy("reservation_button", texts.home.bottomReservation)}

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />

          </Link>

        </div>

      </section>

      <Footer />

    </div>
  );
}

export default Home;