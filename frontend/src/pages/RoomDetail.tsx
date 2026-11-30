import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  Maximize2,
  Users,
  X,
} from "lucide-react";

import {
  Link,
  Navigate,
  useParams,
} from "react-router-dom";

import Header from "../components/Header";
import Footer from "../components/Footer";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  getMediaUrl,
  getRoom,
  type ApiRoom,
} from "../lib/api";

import {
  rooms as localRooms,
  type Room,
} from "../data/rooms";

import {
  getLocalizedRoomContent,
} from "../i18n/roomTranslations";

function RoomDetail() {
  const {
    slug,
  } = useParams();

  const {
    texts,
    language,
    cmsRooms,
  } = useLanguage();

  const [
    apiRoom,
    setApiRoom,
  ] =
    useState<ApiRoom | null>(
      null
    );

  const [
    backendChecked,
    setBackendChecked,
  ] =
    useState(false);

  const [
    activeImageIndex,
    setActiveImageIndex,
  ] =
    useState(0);

  const [
    lightboxOpen,
    setLightboxOpen,
  ] =
    useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!slug) {
        setBackendChecked(
          true
        );
        return;
      }

      try {
        const result =
          await getRoom(slug);

        if (mounted) {
          setApiRoom(
            result
          );
        }
      } catch (error) {
        console.error(
          "Oda detayı alınamadı:",
          error
        );
      } finally {
        if (mounted) {
          setBackendChecked(
            true
          );
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [slug]);

  const room =
    useMemo<Room | null>(
      () => {
        if (!slug) {
          return null;
        }

        const localRoom =
          localRooms.find(
            (item) =>
              item.slug ===
              slug
          );

        if (
          !localRoom
        ) {
          return null;
        }

        if (
          !apiRoom ||
          apiRoom.slug !==
            slug
        ) {
          return localRoom;
        }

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

        const cover =
          apiRoom.cover_image
            ? getMediaUrl(
                apiRoom.cover_image
              )
            : apiImages[0];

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
            cover ||
            localRoom.image,
          images:
            apiImages.length
              ? apiImages
              : localRoom.images,
        };
      },
      [
        slug,
        apiRoom,
      ]
    );

  const localizedRoom =
    useMemo(
      () => {
        if (!room) {
          return null;
        }

        const dynamic =
          cmsRooms[
            room.slug
          ];

        const fallback =
          getLocalizedRoomContent(
            room.slug,
            language
          );

        return {
          ...room,

          name:
            dynamic?.name ||
            fallback?.name ||
            room.name,

          shortDescription:
            fallback?.shortDescription ||
            room.shortDescription,

          description:
            dynamic?.description ||
            fallback?.description ||
            room.description,

          bed:
            dynamic?.bed ||
            fallback?.bed ||
            room.bed,

          features:
            fallback?.features ||
            room.features,
        };
      },
      [
        room,
        language,
        cmsRooms,
      ]
    );

  const roomImages =
    localizedRoom?.images
      ?.length
      ? localizedRoom.images
      : localizedRoom
      ? [
          localizedRoom.image,
        ]
      : [];

  const activeImage =
    roomImages[
      activeImageIndex
    ] ||
    localizedRoom?.image;

  useEffect(() => {
    setActiveImageIndex(0);
    setLightboxOpen(
      false
    );
  }, [slug]);

  useEffect(() => {
    function handleKeyDown(
      event: KeyboardEvent
    ) {
      if (
        !lightboxOpen ||
        roomImages.length ===
          0
      ) {
        return;
      }

      if (
        event.key ===
        "Escape"
      ) {
        setLightboxOpen(
          false
        );
      }

      if (
        event.key ===
        "ArrowRight"
      ) {
        setActiveImageIndex(
          (current) =>
            current ===
            roomImages.length -
              1
              ? 0
              : current + 1
        );
      }

      if (
        event.key ===
        "ArrowLeft"
      ) {
        setActiveImageIndex(
          (current) =>
            current === 0
              ? roomImages.length -
                1
              : current - 1
        );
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
    lightboxOpen,
    roomImages.length,
  ]);

  useEffect(() => {
    document.body.style.overflow =
      lightboxOpen
        ? "hidden"
        : "";

    return () => {
      document.body.style.overflow =
        "";
    };
  }, [lightboxOpen]);

  if (
    backendChecked &&
    !localizedRoom
  ) {
    return (
      <Navigate
        to="/odalar"
        replace
      />
    );
  }

  if (
    !localizedRoom ||
    !activeImage
  ) {
    return (
      <div className="min-h-screen bg-[#f4f0e8]">
        <Header />

        <div className="flex min-h-[60vh] items-center justify-center text-sm text-black/40">
          {
            texts.common.loading
          }
        </div>

        <Footer />
      </div>
    );
  }

  function previousImage() {
    setActiveImageIndex(
      (current) =>
        current === 0
          ? roomImages.length -
            1
          : current - 1
    );
  }

  function nextImage() {
    setActiveImageIndex(
      (current) =>
        current ===
        roomImages.length -
          1
          ? 0
          : current + 1
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f0e8]">
      <Header />

      <main>
        <section className="relative bg-[#1b1c19]">

          <div className="relative h-[72vh] min-h-[620px] overflow-hidden">

            <img
              src={
                activeImage
              }
              alt={
                localizedRoom.name
              }
              className="absolute inset-0 h-full w-full object-cover transition-all duration-700"
            />

            <div className="absolute inset-0 bg-black/25" />

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/20" />

            <div className="relative mx-auto flex h-full max-w-[1500px] flex-col justify-between px-6 py-10 lg:px-12">

              <Link
                to="/odalar"
                className="mt-3 inline-flex w-fit items-center gap-3 text-[9px] font-semibold tracking-[0.18em] text-white/75 transition hover:text-white"
              >
                <ArrowLeft
                  size={15}
                />

                {
                  texts.roomDetail.backToRooms
                }
              </Link>

              <div className="pb-8 lg:pb-12">

                <span className="text-[9px] font-semibold tracking-[0.3em] text-[#e2c596]">
                  {
                    texts.common.hotelName
                  }
                </span>

                <h1 className="font-display mt-5 text-[65px] leading-none text-white sm:text-[85px] lg:text-[110px]">
                  {
                    localizedRoom.name
                  }
                </h1>

                <div className="mt-7 flex items-center gap-4">
                  <span className="h-px w-10 bg-[#d1ad73]" />

                  <span className="text-[9px] tracking-[0.2em] text-white/55">
                    {
                      activeImageIndex +
                      1
                    }{" "}
                    /{" "}
                    {
                      roomImages.length
                    }
                  </span>
                </div>

              </div>
            </div>
          </div>

          {roomImages.length >
            1 && (
            <div className="bg-[#f4f0e8] px-6 py-8 lg:px-12">

              <div className="mx-auto max-w-[1400px]">

                <div className="mb-5 flex items-center justify-between">

                  <div>
                    <span className="text-[8px] font-semibold tracking-[0.25em] text-[#9d7847]">
                      {
                        texts.roomDetail.gallery
                      }
                    </span>

                    <p className="mt-2 text-[12px] text-[#77736b]">
                      {
                        texts.common.viewDetails
                      }
                    </p>
                  </div>

                  <span className="font-display text-2xl text-[#222]">
                    {String(
                      activeImageIndex +
                        1
                    ).padStart(
                      2,
                      "0"
                    )}{" "}
                    /{" "}
                    {String(
                      roomImages.length
                    ).padStart(
                      2,
                      "0"
                    )}
                  </span>

                </div>

                <div className="flex gap-3 overflow-x-auto pb-2">
                  {roomImages.map(
                    (
                      image,
                      index
                    ) => (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        onClick={() => {
                          setActiveImageIndex(
                            index
                          );
                          setLightboxOpen(
                            true
                          );
                        }}
                        className={`relative h-[115px] min-w-[165px] overflow-hidden border-2 transition ${
                          activeImageIndex ===
                          index
                            ? "border-[#b4915c]"
                            : "border-transparent opacity-65 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={
                            image
                          }
                          alt={`${localizedRoom.name} ${
                            index + 1
                          }`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    )
                  )}
                </div>

              </div>
            </div>
          )}

        </section>

        <section className="mx-auto max-w-[1400px] px-6 py-20 lg:px-12 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.52fr] lg:gap-20">

            <div>
              <p className="max-w-[760px] text-[16px] leading-8 text-[#68645d]">
                {
                  localizedRoom.description
                }
              </p>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">

                <DetailCard
                  icon={
                    <Users
                      size={20}
                    />
                  }
                  label={
                    texts.roomDetail.capacity
                  }
                  value={`${localizedRoom.capacity} ${texts.common.people}`}
                />

                <DetailCard
                  icon={
                    <Maximize2
                      size={20}
                    />
                  }
                  label={
                    texts.roomDetail.roomSize
                  }
                  value={`${localizedRoom.size} m²`}
                />

                <DetailCard
                  icon={
                    <BedDouble
                      size={20}
                    />
                  }
                  label={
                    texts.roomDetail.bedType
                  }
                  value={
                    localizedRoom.bed
                  }
                />

              </div>

              <div className="mt-12 border-t border-black/[0.08] pt-10">

                <h2 className="font-display text-[42px] text-[#222]">
                  {
                    texts.roomDetail.features
                  }
                </h2>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">

                  {localizedRoom.features.map(
                    (feature) => (
                      <div
                        key={
                          feature
                        }
                        className="flex items-center gap-3 text-sm text-[#66625c]"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#eee5d7] text-[#9d7b4e]">
                          <Check
                            size={13}
                          />
                        </span>

                        {
                          feature
                        }
                      </div>
                    )
                  )}

                </div>
              </div>
            </div>

            <aside className="h-fit bg-[#1b1c19] p-8 text-white lg:sticky lg:top-28">

              <p className="text-[8px] font-semibold tracking-[0.2em] text-[#c5a36d]">
                {
                  texts.roomDetail.priceFrom
                }
              </p>

              <div className="font-display mt-3 flex items-end gap-3">
                <span className="text-[52px] leading-none text-[#d8bd92]">
                  {Number(
                    localizedRoom.basePrice
                  ).toLocaleString(
                    "tr-TR"
                  )}{" "}
                  ₺
                </span>
              </div>

              <p className="mt-2 text-[10px] text-white/35">
                {
                  texts.roomDetail.perNight
                }
              </p>

              <Link
                to={`/rezervasyon?room=${encodeURIComponent(
                  localizedRoom.slug
                )}`}
                className="mt-8 flex h-15 items-center justify-between bg-[#b4915c] px-6 text-[9px] font-semibold tracking-[0.16em] text-white transition hover:bg-white hover:text-[#222]"
              >
                {
                  texts.roomDetail.reserveRoom
                }

                <ArrowRight
                  size={16}
                />
              </Link>

            </aside>
          </div>
        </section>
      </main>

      <Footer />

      {lightboxOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-5">

          <button
            type="button"
            onClick={() =>
              setLightboxOpen(
                false
              )
            }
            aria-label={
              texts.common.close
            }
            className="absolute right-6 top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white"
          >
            <X
              size={18}
            />
          </button>

          {roomImages.length >
            1 && (
            <>
              <button
                type="button"
                onClick={
                  previousImage
                }
                aria-label={
                  texts.common.previous
                }
                className="absolute left-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-white"
              >
                <ArrowLeft
                  size={19}
                />
              </button>

              <button
                type="button"
                onClick={
                  nextImage
                }
                aria-label={
                  texts.common.next
                }
                className="absolute right-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 text-white"
              >
                <ArrowRight
                  size={19}
                />
              </button>
            </>
          )}

          <img
            src={
              activeImage
            }
            alt={
              localizedRoom.name
            }
            className="max-h-[88vh] max-w-[88vw] object-contain"
          />

        </div>
      )}
    </div>
  );
}

function DetailCard({
  icon,
  label,
  value,
}: {
  icon:
    React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="border border-black/[0.08] bg-white p-5">
      <div className="text-[#9d7b4e]">
        {icon}
      </div>

      <div className="mt-5 text-[8px] font-semibold tracking-[0.16em] text-black/35">
        {label}
      </div>

      <div className="font-display mt-2 text-2xl text-[#222]">
        {value}
      </div>
    </div>
  );
}

export default RoomDetail;
