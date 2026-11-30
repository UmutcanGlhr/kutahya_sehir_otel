import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  X,
} from "lucide-react";

import {
  getHotelGallery,
  getMediaUrl,
  type PublicGalleryImage,
} from "../lib/api";

import {
  useLanguage,
} from "../context/LanguageContext";

import lobby1 from "../assets/hotel/lobi/lobi-1.jpg";
import lobby2 from "../assets/hotel/lobi/lobi-2.jpg";
import lobby3 from "../assets/hotel/lobi/lobi-3.jpg";
import lobby4 from "../assets/hotel/lobi/lobi-4.jpg";
import lobby5 from "../assets/hotel/lobi/lobi-5.jpg";
import lobby6 from "../assets/hotel/lobi/lobi-6.jpg";
import lobby7 from "../assets/hotel/lobi/lobi-7.jpg";
import lobby8 from "../assets/hotel/lobi/lobi-8.jpg";

import restaurant1 from "../assets/hotel/restoran/restoran-1.jpg";
import restaurant2 from "../assets/hotel/restoran/restoran-2.jpg";

import breakfast1 from "../assets/hotel/kahvalti/kahvalti-1.jpg";
import breakfast2 from "../assets/hotel/kahvalti/kahvalti-2.jpg";
import breakfast3 from "../assets/hotel/kahvalti/kahvalti-3.jpg";
import breakfast4 from "../assets/hotel/kahvalti/kahvalti-4.jpg";
import breakfast5 from "../assets/hotel/kahvalti/kahvalti-5.jpg";
import breakfast6 from "../assets/hotel/kahvalti/kahvalti-6.jpg";
import breakfast7 from "../assets/hotel/kahvalti/kahvalti-7.jpg";
import breakfast8 from "../assets/hotel/kahvalti/kahvalti-8.jpg";
import breakfast9 from "../assets/hotel/kahvalti/kahvalti-9.jpg";
import breakfast10 from "../assets/hotel/kahvalti/kahvalti-10.jpg";
import breakfast11 from "../assets/hotel/kahvalti/kahvalti-11.jpg";
import breakfast12 from "../assets/hotel/kahvalti/kahvalti-12.jpg";
import breakfast13 from "../assets/hotel/kahvalti/kahvalti-13.jpg";
import breakfast14 from "../assets/hotel/kahvalti/kahvalti-14.jpg";

type HotelSpace = {
  key:
    | "lobi"
    | "restoran"
    | "kahvalti";
  title: string;
  subtitle: string;
  cover: string;
  images: string[];
};

const localImages = {
  lobi: [
    lobby1,
    lobby2,
    lobby3,
    lobby4,
    lobby5,
    lobby6,
    lobby7,
    lobby8,
  ],

  restoran: [
    restaurant1,
    restaurant2,
  ],

  kahvalti: [
    breakfast1,
    breakfast2,
    breakfast3,
    breakfast4,
    breakfast5,
    breakfast6,
    breakfast7,
    breakfast8,
    breakfast9,
    breakfast10,
    breakfast11,
    breakfast12,
    breakfast13,
    breakfast14,
  ],
};

function galleryToUrls(
  images: PublicGalleryImage[]
) {
  return [...images]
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
    .filter(Boolean);
}

function HotelSpaces() {
  const {
    texts,
    language,
  } = useLanguage();

  const [
    lobbyGallery,
    setLobbyGallery,
  ] = useState<
    PublicGalleryImage[]
  >([]);

  const [
    restaurantGallery,
    setRestaurantGallery,
  ] = useState<
    PublicGalleryImage[]
  >([]);

  const [
    breakfastGallery,
    setBreakfastGallery,
  ] = useState<
    PublicGalleryImage[]
  >([]);

  const [
    galleryOpen,
    setGalleryOpen,
  ] = useState(false);

  const [
    activeSpaceIndex,
    setActiveSpaceIndex,
  ] = useState(0);

  const [
    activeImageIndex,
    setActiveImageIndex,
  ] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function loadGallery() {
      try {
        const [
          lobby,
          restaurant,
          breakfast,
        ] = await Promise.all([
          getHotelGallery(
            "lobi"
          ),
          getHotelGallery(
            "restoran"
          ),
          getHotelGallery(
            "kahvalti"
          ),
        ]);

        if (!mounted) {
          return;
        }

        setLobbyGallery(
          lobby
        );

        setRestaurantGallery(
          restaurant
        );

        setBreakfastGallery(
          breakfast
        );
      } catch (error) {
        console.error(
          "Otel alanları galerisi alınamadı:",
          error
        );
      }
    }

    loadGallery();

    return () => {
      mounted = false;
    };
  }, []);

  const copy =
    useMemo(
      () => {
        if (
          language === "en"
        ) {
          return {
            lobbySubtitle:
              "A warm welcome from the very first moment",
            restaurantSubtitle:
              "Refined flavors in the heart of the city",
            breakfastSubtitle:
              "A carefully prepared start to the day",
            photo:
              "PHOTO",
            photos:
              "PHOTOS",
          };
        }

        if (
          language === "fa"
        ) {
          return {
            lobbySubtitle:
              "استقبالی گرم از همان لحظه نخست",
            restaurantSubtitle:
              "طعم‌های ویژه در قلب شهر",
            breakfastSubtitle:
              "آغازی دلپذیر با صبحانه‌ای که با دقت آماده شده است",
            photo:
              "عکس",
            photos:
              "عکس",
          };
        }

        if (
          language === "ru"
        ) {
          return {
            lobbySubtitle:
              "Тёплый приём с первых минут",
            restaurantSubtitle:
              "Изысканные вкусы в самом центре города",
            breakfastSubtitle:
              "Заботливо подготовленное начало дня",
            photo:
              "ФОТО",
            photos:
              "ФОТО",
          };
        }

        if (
          language === "fr"
        ) {
          return {
            lobbySubtitle:
              "Un accueil chaleureux dès les premiers instants",
            restaurantSubtitle:
              "Des saveurs raffinées au cœur de la ville",
            breakfastSubtitle:
              "Un début de journée préparé avec soin",
            photo:
              "PHOTO",
            photos:
              "PHOTOS",
          };
        }

        return {
          lobbySubtitle:
            "İlk andan itibaren sıcak bir karşılama",
          restaurantSubtitle:
            "Şehrin merkezinde seçkin lezzetler",
          breakfastSubtitle:
            "Güne özenle hazırlanmış bir başlangıç",
          photo:
            "FOTOĞRAF",
          photos:
            "FOTOĞRAF",
        };
      },
      [language]
    );

  const spaces =
    useMemo<HotelSpace[]>(
      () => {
        const remoteLobby =
          galleryToUrls(
            lobbyGallery
          );

        const remoteRestaurant =
          galleryToUrls(
            restaurantGallery
          );

        const remoteBreakfast =
          galleryToUrls(
            breakfastGallery
          );

        const lobbyImages =
          remoteLobby.length > 0
            ? remoteLobby
            : localImages.lobi;

        const restaurantImages =
          remoteRestaurant.length > 0
            ? remoteRestaurant
            : localImages.restoran;

        const breakfastImages =
          remoteBreakfast.length > 0
            ? remoteBreakfast
            : localImages.kahvalti;

        return [
          {
            key: "lobi",
            title:
              texts.hotelSpaces.lobby,
            subtitle:
              copy.lobbySubtitle,
            cover:
              lobbyImages[0],
            images:
              lobbyImages,
          },
          {
            key: "restoran",
            title:
              texts.hotelSpaces.restaurant,
            subtitle:
              copy.restaurantSubtitle,
            cover:
              restaurantImages[0],
            images:
              restaurantImages,
          },
          {
            key: "kahvalti",
            title:
              texts.hotelSpaces.breakfast,
            subtitle:
              copy.breakfastSubtitle,
            cover:
              breakfastImages[0],
            images:
              breakfastImages,
          },
        ];
      },
      [
        lobbyGallery,
        restaurantGallery,
        breakfastGallery,
        texts,
        copy,
      ]
    );

  const activeSpace =
    spaces[activeSpaceIndex] ||
    spaces[0];

  const activeImages =
    activeSpace?.images || [];

  function openGallery(
    spaceIndex: number
  ) {
    setActiveSpaceIndex(
      spaceIndex
    );
    setActiveImageIndex(
      0
    );
    setGalleryOpen(
      true
    );
  }

  function previousImage() {
    if (
      activeImages.length === 0
    ) {
      return;
    }

    setActiveImageIndex(
      (current) =>
        current === 0
          ? activeImages.length -
            1
          : current - 1
    );
  }

  function nextImage() {
    if (
      activeImages.length === 0
    ) {
      return;
    }

    setActiveImageIndex(
      (current) =>
        current ===
        activeImages.length - 1
          ? 0
          : current + 1
    );
  }

  useEffect(() => {
    function handleKeyDown(
      event: KeyboardEvent
    ) {
      if (!galleryOpen) {
        return;
      }

      if (
        event.key === "Escape"
      ) {
        setGalleryOpen(
          false
        );
      }

      if (
        event.key ===
        "ArrowLeft"
      ) {
        previousImage();
      }

      if (
        event.key ===
        "ArrowRight"
      ) {
        nextImage();
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [
    galleryOpen,
    activeImages.length,
  ]);

  useEffect(() => {
    document.body.style.overflow =
      galleryOpen
        ? "hidden"
        : "";

    return () => {
      document.body.style.overflow =
        "";
    };
  }, [galleryOpen]);

  function galleryLabel(
    count: number
  ) {
    return `${texts.hotelSpaces.viewGallery} · ${count} ${
      count === 1
        ? copy.photo
        : copy.photos
    }`;
  }

  return (
    <>
      <section className="bg-[#f4f0e8] px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
        <div className="mx-auto max-w-[1450px]">

          {/* HEADER */}
          <div className="mb-14 grid gap-8 lg:grid-cols-2 lg:items-end">
            <div>
              <div className="mb-6 flex items-center gap-4">
                <span className="h-px w-10 bg-[#a17d4c]" />

                <span className="text-[9px] font-semibold tracking-[0.3em] text-[#9d7b4e]">
                  {texts.hotelSpaces.badge}
                </span>
              </div>

              <h2 className="font-display max-w-[650px] text-[52px] leading-[0.98] text-[#222] sm:text-[68px] lg:text-[82px]">
                {texts.hotelSpaces.title}
                <br />

                <span className="italic text-[#9d7b4e]">
                  {texts.hotelSpaces.titleAccent}
                </span>
              </h2>
            </div>

            <div className="lg:pb-2">
              <p className="max-w-[480px] text-[14px] leading-7 text-[#77736b] lg:ml-auto">
                {texts.hotelSpaces.description}
              </p>
            </div>
          </div>

          {/* DESKTOP */}
          <div className="hidden h-[720px] grid-cols-[1.15fr_0.85fr] gap-3 lg:grid">

            <button
              type="button"
              onClick={() =>
                openGallery(0)
              }
              className="group relative overflow-hidden text-start"
            >
              <img
                src={spaces[0].cover}
                alt={spaces[0].title}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/10" />

              <div className="absolute bottom-0 left-0 right-0 p-9">
                <span className="text-[9px] font-semibold tracking-[0.25em] text-[#d5b37e]">
                  01
                </span>

                <h3 className="font-display mt-3 text-5xl text-white">
                  {spaces[0].title}
                </h3>

                <p className="mt-3 text-xs text-white/60">
                  {spaces[0].subtitle}
                </p>

                <span className="mt-5 inline-block text-[9px] tracking-[0.2em] text-white/70">
                  {galleryLabel(
                    spaces[0].images.length
                  )}
                </span>
              </div>

              <div className="absolute right-7 top-7 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/10 text-xl text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-black">
                +
              </div>
            </button>

            <div className="grid grid-rows-2 gap-3">
              {spaces
                .slice(1)
                .map(
                  (
                    space,
                    index
                  ) => {
                    const realIndex =
                      index + 1;

                    return (
                      <button
                        type="button"
                        key={space.key}
                        onClick={() =>
                          openGallery(
                            realIndex
                          )
                        }
                        className="group relative overflow-hidden text-start"
                      >
                        <img
                          src={space.cover}
                          alt={space.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />

                        <div className="absolute bottom-0 left-0 right-0 p-7">
                          <span className="text-[8px] font-semibold tracking-[0.24em] text-[#d5b37e]">
                            0
                            {realIndex + 1}
                          </span>

                          <h3 className="font-display mt-2 text-4xl text-white">
                            {space.title}
                          </h3>

                          <p className="mt-2 text-[11px] text-white/60">
                            {space.subtitle}
                          </p>

                          <span className="mt-4 inline-block text-[8px] tracking-[0.18em] text-white/70">
                            {galleryLabel(
                              space.images.length
                            )}
                          </span>
                        </div>

                        <div className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/10 text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-black">
                          +
                        </div>
                      </button>
                    );
                  }
                )}
            </div>
          </div>

          {/* MOBILE */}
          <div className="grid gap-4 lg:hidden">
            {spaces.map(
              (
                space,
                index
              ) => (
                <button
                  type="button"
                  key={space.key}
                  onClick={() =>
                    openGallery(
                      index
                    )
                  }
                  className="group relative aspect-[4/3] overflow-hidden text-start"
                >
                  <img
                    src={space.cover}
                    alt={space.title}
                    className="h-full w-full object-cover"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />

                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <span className="text-[8px] tracking-[0.22em] text-[#d5b37e]">
                      0
                      {index + 1}
                    </span>

                    <h3 className="font-display mt-2 text-4xl text-white">
                      {space.title}
                    </h3>

                    <p className="mt-2 text-[11px] text-white/60">
                      {space.subtitle}
                    </p>

                    <span className="mt-4 inline-block text-[8px] tracking-[0.18em] text-white/70">
                      {galleryLabel(
                        space.images.length
                      )}
                    </span>
                  </div>
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* FULLSCREEN GALLERY */}
      {galleryOpen &&
        activeSpace &&
        activeImages.length > 0 && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#090908]/98"
          onClick={() =>
            setGalleryOpen(
              false
            )
          }
        >
          <div className="absolute left-0 right-0 top-0 z-30 flex items-center justify-between px-6 py-6">
            <div>
              <div className="font-display text-2xl text-white">
                {activeSpace.title}
              </div>

              <div className="mt-1 text-[8px] tracking-[0.22em] text-[#c4a16b]">
                {texts.common.hotelName}
              </div>
            </div>

            <button
              type="button"
              aria-label={
                texts.common.close
              }
              onClick={(
                event
              ) => {
                event.stopPropagation();
                setGalleryOpen(
                  false
                );
              }}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
            >
              <X size={20} />
            </button>
          </div>

          <div className="absolute left-6 top-24 z-30 text-[10px] tracking-[0.18em] text-white/50">
            {String(
              activeImageIndex + 1
            ).padStart(
              2,
              "0"
            )}
            {" / "}
            {String(
              activeImages.length
            ).padStart(
              2,
              "0"
            )}
          </div>

          {activeImages.length > 1 && (
            <button
              type="button"
              aria-label={
                texts.common.previous
              }
              onClick={(
                event
              ) => {
                event.stopPropagation();
                previousImage();
              }}
              className="absolute left-3 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition hover:bg-white hover:text-black sm:left-8"
            >
              <ArrowLeft
                size={19}
              />
            </button>
          )}

          <div
            className="flex h-full w-full items-center justify-center px-16 pb-28 pt-24 sm:px-24"
            onClick={(
              event
            ) =>
              event.stopPropagation()
            }
          >
            <img
              src={
                activeImages[
                  activeImageIndex
                ]
              }
              alt={`${activeSpace.title} ${
                activeImageIndex + 1
              }`}
              className="max-h-[76vh] max-w-full object-contain"
            />
          </div>

          {activeImages.length > 1 && (
            <button
              type="button"
              aria-label={
                texts.common.next
              }
              onClick={(
                event
              ) => {
                event.stopPropagation();
                nextImage();
              }}
              className="absolute right-3 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition hover:bg-white hover:text-black sm:right-8"
            >
              <ArrowRight
                size={19}
              />
            </button>
          )}

          <div
            className="absolute bottom-5 left-1/2 z-30 flex max-w-[90vw] -translate-x-1/2 gap-2 overflow-x-auto"
            onClick={(
              event
            ) =>
              event.stopPropagation()
            }
          >
            {activeImages.map(
              (
                image,
                index
              ) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() =>
                    setActiveImageIndex(
                      index
                    )
                  }
                  className={`h-[58px] w-[82px] shrink-0 overflow-hidden border transition ${
                    activeImageIndex === index
                      ? "border-[#c4a16b]"
                      : "border-white/10 opacity-50 hover:opacity-100"
                  }`}
                >
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              )
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default HotelSpaces;
