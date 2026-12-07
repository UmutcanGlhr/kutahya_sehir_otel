import { translateSiteCopy } from "../i18n/siteCopy";
import { getLocalizedRoomContent } from "../i18n/roomTranslations";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useLocation,
} from "react-router-dom";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  getHotelInfo,
  getRoom,
  type ApiRoom,
  type HotelInfo,
} from "../lib/api";

type SeoContent = {
  title: string;
  description: string;
};

const seoText = {
  tr: {
    home: {
      title:
        "Kütahya Şehir Otel | Kütahya Merkez Otel",
      description:
        "Kütahya merkezde modern, konforlu ve özenli konaklama. Kütahya Şehir Otel odalarını inceleyin ve rezervasyon talebinizi oluşturun.",
    },
    rooms: {
      title:
        "Odalar | Kütahya Şehir Otel",
      description:
        "Kütahya Şehir Otel oda seçeneklerini, kapasite, yatak ve fiyat bilgilerini inceleyin.",
    },
    booking: {
      title:
        "Rezervasyon | Kütahya Şehir Otel",
      description:
        "Kütahya Şehir Otel için tarihlerinizi seçin, müsait odaları görüntüleyin ve rezervasyon talebinizi oluşturun.",
    },
    contact: {
      title:
        "İletişim | Kütahya Şehir Otel",
      description:
        "Kütahya Şehir Otel iletişim, telefon, e-posta, adres ve konum bilgilerine ulaşın.",
    },
    kutahya: {
      title:
        "Kütahya'yı Keşfedin | Kütahya Şehir Otel",
      description:
        "Kütahya Kalesi, Aizanoi, Frig Vadisi, çini kültürü ve şehrin önemli noktalarını keşfedin.",
    },
  },

  en: {
    home: {
      title:
        "Kütahya Şehir Hotel | Hotel in Central Kütahya",
      description:
        "Modern and comfortable accommodation in central Kütahya. Explore Kütahya Şehir Hotel rooms and send your reservation request.",
    },
    rooms: {
      title:
        "Rooms | Kütahya Şehir Hotel",
      description:
        "Explore room options, capacity, beds and rates at Kütahya Şehir Hotel.",
    },
    booking: {
      title:
        "Reservation | Kütahya Şehir Hotel",
      description:
        "Choose your dates, view available rooms and send your reservation request to Kütahya Şehir Hotel.",
    },
    contact: {
      title:
        "Contact | Kütahya Şehir Hotel",
      description:
        "Find the phone, email, address and location details of Kütahya Şehir Hotel.",
    },
    kutahya: {
      title:
        "Discover Kütahya | Kütahya Şehir Hotel",
      description:
        "Discover Kütahya Castle, Aizanoi, the Phrygian Valley, tile culture and the city's highlights.",
    },
  },

  fa: {
    home: {
      title:
        "هتل شهیر کوتاهیا | هتل در مرکز کوتاهیا",
      description:
        "اقامتی مدرن و راحت در مرکز کوتاهیا. اتاق‌های هتل شهیر کوتاهیا را بررسی کرده و درخواست رزرو خود را ارسال کنید.",
    },
    rooms: {
      title:
        "اتاق‌ها | هتل شهیر کوتاهیا",
      description:
        "گزینه‌های اتاق، ظرفیت، نوع تخت و قیمت‌های هتل شهیر کوتاهیا را بررسی کنید.",
    },
    booking: {
      title:
        "رزرو | هتل شهیر کوتاهیا",
      description:
        "تاریخ‌های خود را انتخاب کنید، اتاق‌های موجود را ببینید و درخواست رزرو ارسال کنید.",
    },
    contact: {
      title:
        "تماس | هتل شهیر کوتاهیا",
      description:
        "اطلاعات تلفن، ایمیل، آدرس و موقعیت هتل شهیر کوتاهیا را مشاهده کنید.",
    },
    kutahya: {
      title:
        "کوتاهیا را کشف کنید | هتل شهیر کوتاهیا",
      description:
        "قلعه کوتاهیا، آیزانوی، دره فریگیه، فرهنگ کاشی و دیدنی‌های شهر را کشف کنید.",
    },
  },

  ru: {
    home: {
      title:
        "Kütahya Şehir Hotel | Отель в центре Кютахьи",
      description:
        "Современное и комфортное размещение в центре Кютахьи. Посмотрите номера и отправьте запрос на бронирование.",
    },
    rooms: {
      title:
        "Номера | Kütahya Şehir Hotel",
      description:
        "Посмотрите номера, вместимость, типы кроватей и цены Kütahya Şehir Hotel.",
    },
    booking: {
      title:
        "Бронирование | Kütahya Şehir Hotel",
      description:
        "Выберите даты, проверьте доступные номера и отправьте запрос на бронирование.",
    },
    contact: {
      title:
        "Контакты | Kütahya Şehir Hotel",
      description:
        "Телефон, электронная почта, адрес и расположение Kütahya Şehir Hotel.",
    },
    kutahya: {
      title:
        "Откройте Кютахью | Kütahya Şehir Hotel",
      description:
        "Откройте крепость Кютахьи, Айзаной, Фригийскую долину, керамическую культуру и достопримечательности города.",
    },
  },

  fr: {
    home: {
      title:
        "Kütahya Şehir Hotel | Hôtel au centre de Kütahya",
      description:
        "Un hébergement moderne et confortable au centre de Kütahya. Découvrez les chambres et envoyez votre demande de réservation.",
    },
    rooms: {
      title:
        "Chambres | Kütahya Şehir Hotel",
      description:
        "Découvrez les chambres, capacités, types de lits et tarifs du Kütahya Şehir Hotel.",
    },
    booking: {
      title:
        "Réservation | Kütahya Şehir Hotel",
      description:
        "Choisissez vos dates, consultez les chambres disponibles et envoyez votre demande de réservation.",
    },
    contact: {
      title:
        "Contact | Kütahya Şehir Hotel",
      description:
        "Retrouvez le téléphone, l'e-mail, l'adresse et la localisation du Kütahya Şehir Hotel.",
    },
    kutahya: {
      title:
        "Découvrir Kütahya | Kütahya Şehir Hotel",
      description:
        "Découvrez le château de Kütahya, Aizanoi, la vallée phrygienne, la faïence et les sites majeurs de la ville.",
    },
  },
} as const;

const localeMap = {
  tr: "tr_TR",
  en: "en_US",
  fa: "fa_IR",
  ru: "ru_RU",
  fr: "fr_FR",
} as const;

function cleanBaseUrl(
  value: string
) {
  return value.replace(
    /\/+$/,
    ""
  );
}

function absoluteUrl(
  baseUrl: string,
  value: string
) {
  if (
    /^https?:\/\//i.test(
      value
    )
  ) {
    return value;
  }

  return `${baseUrl}/${value.replace(
    /^\/+/,
    ""
  )}`;
}

function setMeta(
  selector: string,
  attributes: Record<
    string,
    string
  >
) {
  let element =
    document.head.querySelector(
      selector
    ) as
      | HTMLMetaElement
      | null;

  if (!element) {
    element =
      document.createElement(
        "meta"
      );

    document.head.appendChild(
      element
    );
  }

  Object.entries(
    attributes
  ).forEach(
    ([key, value]) => {
      element?.setAttribute(
        key,
        value
      );
    }
  );
}

function setLink(
  selector: string,
  attributes: Record<
    string,
    string
  >
) {
  let element =
    document.head.querySelector(
      selector
    ) as
      | HTMLLinkElement
      | null;

  if (!element) {
    element =
      document.createElement(
        "link"
      );

    document.head.appendChild(
      element
    );
  }

  Object.entries(
    attributes
  ).forEach(
    ([key, value]) => {
      element?.setAttribute(
        key,
        value
      );
    }
  );
}

function removeSchema() {
  document
    .getElementById(
      "kutahya-sehir-hotel-schema"
    )
    ?.remove();
}

function appendSchema(
  schema: unknown
) {
  removeSchema();

  const script =
    document.createElement(
      "script"
    );

  script.id =
    "kutahya-sehir-hotel-schema";

  script.type =
    "application/ld+json";

  script.textContent =
    JSON.stringify(
      schema
    );

  document.head.appendChild(
    script
  );
}

function SeoManager() {
  const location =
    useLocation();

  const {
    language,
    texts,
    cmsRooms,
  } = useLanguage();

  const [
    hotel,
    setHotel,
  ] =
    useState<HotelInfo | null>(
      null
    );

  const [
    room,
    setRoom,
  ] =
    useState<ApiRoom | null>(
      null
    );

  const configuredUrl =
    import.meta.env
      .VITE_SITE_URL as
      | string
      | undefined;

  const configuredOgImage =
    import.meta.env
      .VITE_OG_IMAGE as
      | string
      | undefined;

  const baseUrl =
    useMemo(
      () =>
        cleanBaseUrl(
          configuredUrl?.trim() ||
            window.location.origin
        ),
      [
        configuredUrl,
      ]
    );

  const pathname =
    location.pathname;

  const roomSlug =
    pathname.startsWith(
      "/odalar/"
    )
      ? decodeURIComponent(
          pathname
            .replace(
              "/odalar/",
              ""
            )
            .split("/")[0]
        )
      : null;

  const isAdmin =
    pathname === "/admin" ||
    pathname.startsWith(
      "/admin/"
    );

  useEffect(() => {
    let mounted = true;

    if (isAdmin) {
      setHotel(null);
      setRoom(null);
      return;
    }

    getHotelInfo()
      .then(
        (result) => {
          if (mounted) {
            setHotel(result);
          }
        }
      )
      .catch(() => {
        if (mounted) {
          setHotel(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    let mounted = true;

    if (!roomSlug) {
      setRoom(null);
      return;
    }

    getRoom(roomSlug)
      .then(
        (result) => {
          if (mounted) {
            setRoom(result);
          }
        }
      )
      .catch(() => {
        if (mounted) {
          setRoom(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, [roomSlug]);

  useEffect(() => {
    const current =
      seoText[language];

    if (isAdmin) {
      document.title =
        "Yönetim Paneli | Kütahya Şehir Otel";

      setMeta(
        'meta[name="robots"]',
        {
          name: "robots",
          content:
            "noindex,nofollow,noarchive",
        }
      );

      removeSchema();

      return;
    }

    let content:
      SeoContent =
        current.home;

    if (
      pathname === "/odalar"
    ) {
      content =
        current.rooms;
    } else if (
      roomSlug
    ) {
      const roomName =
        cmsRooms[roomSlug]?.name || getLocalizedRoomContent(roomSlug, language)?.name || room?.name ||
        texts.common.room;

      content = {
        title:
          `${roomName} | ${texts.common.hotelName}`,
        description:
          cmsRooms[roomSlug]?.description || getLocalizedRoomContent(roomSlug, language)?.description || room?.description ||
          current.rooms
            .description,
      };
    } else if (
      pathname ===
      "/rezervasyon"
    ) {
      content =
        current.booking;
    } else if (
      pathname === "/iletisim"
    ) {
      content =
        current.contact;
    } else if (
      pathname === "/kutahya"
    ) {
      content =
        current.kutahya;
    }

    const legalPages: Record<string, [string, string]> = {
      "/kvkk": ["KVKK Aydınlatma Metni", "Kütahya Şehir Otel tarafından kişisel verilerin hangi amaçlarla ve hangi hukuki sebeplerle işlendiğine ilişkin bilgilendirme."],
      "/gizlilik": ["Gizlilik Politikası", "Kütahya Şehir Otel gizlilik bilgileri."],
      "/cerez-politikasi": ["Çerez Politikası", "Kütahya Şehir Otel çerez politikası."],
      "/rezervasyon-kosullari": ["Rezervasyon, İptal ve İade Koşulları", "Kütahya Şehir Otel internet sitesi üzerinden oluşturulan rezervasyon taleplerine ilişkin temel koşullar."]
    };
    const legal = legalPages[pathname];
    if (legal) content = { title: `${translateSiteCopy(legal[0], language)} | ${texts.common.hotelName}`, description: translateSiteCopy(legal[1], language) };

    const canonicalPath =
      pathname === "/"
        ? "/"
        : pathname.replace(
            /\/+$/,
            ""
          );

    const canonical =
      `${baseUrl}${canonicalPath}`;

    const ogImage =
      absoluteUrl(
        baseUrl,
        configuredOgImage?.trim() ||
          "/og-image.jpg"
      );

    document.title =
      content.title;

    setMeta(
      'meta[name="description"]',
      {
        name:
          "description",
        content:
          content.description,
      }
    );

    setMeta(
      'meta[name="robots"]',
      {
        name: "robots",
        content:
          "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
      }
    );

    setLink(
      'link[rel="canonical"]',
      {
        rel: "canonical",
        href: canonical,
      }
    );

    setMeta(
      'meta[property="og:type"]',
      {
        property:
          "og:type",
        content:
          roomSlug
            ? "product"
            : "website",
      }
    );

    setMeta(
      'meta[property="og:site_name"]',
      {
        property:
          "og:site_name",
        content:
          texts.common
            .hotelName,
      }
    );

    setMeta(
      'meta[property="og:title"]',
      {
        property:
          "og:title",
        content:
          content.title,
      }
    );

    setMeta(
      'meta[property="og:description"]',
      {
        property:
          "og:description",
        content:
          content.description,
      }
    );

    setMeta(
      'meta[property="og:url"]',
      {
        property:
          "og:url",
        content:
          canonical,
      }
    );

    setMeta(
      'meta[property="og:image"]',
      {
        property:
          "og:image",
        content:
          ogImage,
      }
    );

    setMeta(
      'meta[property="og:image:alt"]',
      {
        property:
          "og:image:alt",
        content:
          texts.common
            .hotelName,
      }
    );

    setMeta(
      'meta[property="og:locale"]',
      {
        property:
          "og:locale",
        content:
          localeMap[
            language
          ],
      }
    );

    setMeta(
      'meta[name="twitter:card"]',
      {
        name:
          "twitter:card",
        content:
          "summary_large_image",
      }
    );

    setMeta(
      'meta[name="twitter:title"]',
      {
        name:
          "twitter:title",
        content:
          content.title,
      }
    );

    setMeta(
      'meta[name="twitter:description"]',
      {
        name:
          "twitter:description",
        content:
          content.description,
      }
    );

    setMeta(
      'meta[name="twitter:image"]',
      {
        name:
          "twitter:image",
        content:
          ogImage,
      }
    );

    const hotelName =
      hotel?.hotel_name ||
      texts.common.hotelName;

    const address =
      hotel?.address ||
      hotel?.city ||
      hotel?.country
        ? {
            "@type":
              "PostalAddress",
            ...(hotel?.address
              ? {
                  streetAddress:
                    hotel.address,
                }
              : {}),
            ...(hotel?.city
              ? {
                  addressLocality:
                    hotel.city,
                }
              : {}),
            ...(hotel?.country
              ? {
                  addressCountry:
                    hotel.country,
                }
              : {}),
          }
        : undefined;

    const hotelSchema = {
      "@type": "Hotel",
      "@id":
        `${baseUrl}/#hotel`,
      name: hotelName,
      url: baseUrl,
      description:
        seoText[language]
          .home.description,
      image: ogImage,
      ...(hotel?.phone
        ? {
            telephone:
              hotel.phone,
          }
        : {}),
      ...(hotel?.email
        ? {
            email:
              hotel.email,
          }
        : {}),
      ...(address
        ? {
            address,
          }
        : {}),
      ...(hotel?.maps_url
        ? {
            hasMap:
              hotel.maps_url,
          }
        : {}),
      ...(hotel?.instagram
        ? {
            sameAs: [
              hotel.instagram,
            ],
          }
        : {}),
    };

    const webSiteSchema = {
      "@type": "WebSite",
      "@id":
        `${baseUrl}/#website`,
      url: baseUrl,
      name: hotelName,
      inLanguage:
        language,
    };

    const webPageSchema = {
      "@type": "WebPage",
      "@id":
        `${canonical}#webpage`,
      url: canonical,
      name:
        content.title,
      description:
        content.description,
      inLanguage:
        language,
      isPartOf: {
        "@id":
          `${baseUrl}/#website`,
      },
      about: {
        "@id":
          `${baseUrl}/#hotel`,
      },
      primaryImageOfPage:
        ogImage,
    };

    const graph:
      Record<
        string,
        unknown
      >[] = [
      webSiteSchema,
      hotelSchema,
      webPageSchema,
    ];

    if (
      roomSlug &&
      room
    ) {
      graph.push({
        "@type": [
          "HotelRoom",
          "Product",
        ],
        "@id":
          `${canonical}#room`,
        name:
          room.name,
        description:
          room.description ||
          content.description,
        url: canonical,
        ...(room.bed
          ? {
              bed:
                room.bed,
            }
          : {}),
        occupancy: {
          "@type":
            "QuantitativeValue",
          maxValue:
            room.capacity,
          unitCode:
            "C62",
        },
        containedInPlace: {
          "@id":
            `${baseUrl}/#hotel`,
        },
        offers: {
          "@type": "Offer",
          url:
            `${baseUrl}/rezervasyon?room=${encodeURIComponent(
              room.slug
            )}`,
          priceCurrency:
            "TRY",
          price:
            Number(
              room.base_price
            ),
          businessFunction:
            "https://purl.org/goodrelations/v1#LeaseOut",
          availability:
            "https://schema.org/InStock",
        },
      });
    }

    appendSchema({
      "@context":
        "https://schema.org",
      "@graph": graph,
    });
  }, [
    baseUrl,
    configuredOgImage,
    hotel,
    isAdmin,
    language,
    pathname,
    room,
    roomSlug,
    cmsRooms,
    texts.common.hotelName,
    texts.common.room,
  ]);

  return null;
}

export default SeoManager;
