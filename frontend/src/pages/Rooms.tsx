import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowUpRight,
  BedDouble,
  Maximize2,
  Users,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import Header from "../components/Header";
import Footer from "../components/Footer";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  getMediaUrl,
  getRooms,
  type ApiRoom,
} from "../lib/api";

import {
  rooms as localRooms,
  type Room,
} from "../data/rooms";

import {
  getLocalizedRoomContent,
} from "../i18n/roomTranslations";

function Rooms() {
  const {
    texts,
    language,
    cmsRooms,
  } = useLanguage();

  const [
    apiRooms,
    setApiRooms,
  ] =
    useState<ApiRoom[]>([]);

  const [
    backendLoaded,
    setBackendLoaded,
  ] =
    useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const result =
          await getRooms();

        if (mounted) {
          setApiRooms(
            result
          );
          setBackendLoaded(
            true
          );
        }
      } catch (error) {
        console.error(
          "Odalar alınamadı:",
          error
        );

        if (mounted) {
          setBackendLoaded(
            false
          );
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  const mergedRooms =
    useMemo<Room[]>(() => {
      if (
        !backendLoaded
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

            if (!localRoom) {
              return null;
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
          }
        )
        .filter(
          (
            room
          ): room is Room =>
            room !== null
        );
    }, [
      apiRooms,
      backendLoaded,
    ]);

  const localizedRooms =
    mergedRooms.map(
      (room) => {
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
      }
    );

  return (
    <div className="min-h-screen bg-[#f4f0e8]">
      <Header />

      <main>
        <section className="bg-[#1b1c19] px-6 py-20 text-white lg:px-12 lg:py-28">
          <div className="mx-auto max-w-[1400px]">
            <div className="flex items-center gap-4">
              <span className="h-px w-10 bg-[#c5a36d]" />

              <span className="text-[9px] font-semibold tracking-[0.3em] text-[#c5a36d]">
                {
                  texts.roomsPage.badge
                }
              </span>
            </div>

            <h1 className="font-display mt-6 max-w-[950px] text-[58px] leading-[0.95] sm:text-[80px] lg:text-[96px]">
              {
                texts.roomsPage.title
              }

              <br />

              <span className="italic text-[#d8bd92]">
                {
                  texts.roomsPage.titleAccent
                }
              </span>
            </h1>

            <p className="mt-8 max-w-[650px] text-sm leading-7 text-white/45">
              {
                texts.roomsPage.description
              }
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-6 py-16 lg:px-12 lg:py-24">
          {localizedRooms.length ===
          0 ? (
            <div className="border border-black/[0.08] bg-white p-12 text-center text-sm text-black/45">
              {
                texts.roomsPage.noRooms
              }
            </div>
          ) : (
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
              {localizedRooms.map(
                (room) => (
                  <article
                    key={
                      room.slug
                    }
                    className="group"
                  >
                    <Link
                      to={`/odalar/${room.slug}`}
                      className="block"
                    >
                      <div className="relative h-[420px] overflow-hidden bg-[#ddd5c9] sm:h-[520px]">
                        <img
                          src={
                            room.image
                          }
                          alt={
                            room.name
                          }
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                        <div className="absolute bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#222] transition group-hover:bg-[#b4915c] group-hover:text-white">
                          <ArrowUpRight
                            size={17}
                          />
                        </div>
                      </div>
                    </Link>

                    <div className="border-x border-b border-black/[0.08] bg-white p-6 sm:p-7">
                      <div className="flex items-start justify-between gap-5">
                        <div>
                          <h2 className="font-display text-[36px] leading-none text-[#222]">
                            {
                              room.name
                            }
                          </h2>

                          <p className="mt-4 max-w-[510px] text-[13px] leading-6 text-[#77736b]">
                            {
                              room.shortDescription
                            }
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-[8px] tracking-[0.15em] text-black/30">
                            {
                              texts.roomsPage.startingPrice
                            }
                          </p>

                          <p className="font-display mt-1 text-[28px] text-[#9d7b4e]">
                            {Number(
                              room.basePrice
                            ).toLocaleString(
                              "tr-TR"
                            )}{" "}
                            ₺
                          </p>

                          <p className="text-[9px] text-black/30">
                            {
                              texts.roomsPage.perNight
                            }
                          </p>
                        </div>
                      </div>

                      <div className="mt-7 flex flex-wrap gap-5 border-t border-black/[0.07] pt-5 text-[10px] text-black/45">
                        <span className="flex items-center gap-2">
                          <Users
                            size={14}
                          />
                          {
                            room.capacity
                          }{" "}
                          {
                            texts.common.people
                          }
                        </span>

                        <span className="flex items-center gap-2">
                          <Maximize2
                            size={14}
                          />
                          {
                            room.size
                          }{" "}
                          m²
                        </span>

                        <span className="flex items-center gap-2">
                          <BedDouble
                            size={14}
                          />
                          {
                            room.bed
                          }
                        </span>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                          to={`/odalar/${room.slug}`}
                          className="flex h-12 items-center justify-center bg-[#1b1c19] px-6 text-[8px] font-semibold tracking-[0.15em] text-white transition hover:bg-[#b4915c]"
                        >
                          {
                            texts.roomsPage.details
                          }
                        </Link>

                        <Link
                          to={`/rezervasyon?room=${encodeURIComponent(
                            room.slug
                          )}`}
                          className="flex h-12 items-center justify-center border border-black/10 px-6 text-[8px] font-semibold tracking-[0.15em] text-[#222] transition hover:border-[#b4915c] hover:text-[#9d7b4e]"
                        >
                          {
                            texts.roomsPage.bookNow
                          }
                        </Link>
                      </div>
                    </div>
                  </article>
                )
              )}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Rooms;
