import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowUpRight,
  Star,
} from "lucide-react";

import {
  getPublicReviews,
  type PublicHotelReview,
  type ReviewSettings,
} from "../lib/api";

import {
  useLanguage,
} from "../context/LanguageContext";

function Stars({
  rating,
  size = 15,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <div className="flex gap-1 text-[#b88d50]">
      {Array.from({
        length: 5,
      }).map(
        (
          _,
          index
        ) => (
          <Star
            key={index}
            size={size}
            strokeWidth={1.5}
            fill={
              index <
              Math.round(
                rating
              )
                ? "currentColor"
                : "none"
            }
            className={
              index <
              Math.round(
                rating
              )
                ? "text-[#b88d50]"
                : "text-black/15"
            }
          />
        )
      )}
    </div>
  );
}

function formatReviewDate(
  value: string | null,
  language:
    | "tr"
    | "en"
    | "fa"
    | "ru"
    | "fr",
  fallback: string
) {
  if (!value) {
    return fallback;
  }

  const date =
    new Date(
      `${value}T12:00:00`
    );

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  const localeMap = {
    tr: "tr-TR",
    en: "en-GB",
    fa: "fa-IR",
    ru: "ru-RU",
    fr: "fr-FR",
  } as const;

  return new Intl.DateTimeFormat(
    localeMap[language],
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(date);
}

function GoogleReviews() {
  const {
    texts,
    language,
  } = useLanguage();

  const [
    settings,
    setSettings,
  ] =
    useState<ReviewSettings | null>(
      null
    );

  const [
    reviews,
    setReviews,
  ] =
    useState<
      PublicHotelReview[]
    >([]);

  const [
    activeIndex,
    setActiveIndex,
  ] =
    useState(0);

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const result =
          await getPublicReviews();

        if (mounted) {
          setSettings(
            result.settings
          );

          setReviews(
            result.reviews
          );

          setActiveIndex(
            0
          );
        }
      } catch (error) {
        console.error(
          "Yorumlar alınamadı:",
          error
        );
      } finally {
        if (mounted) {
          setLoading(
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

  const visibleReviews =
    useMemo(
      () =>
        reviews.slice(
          0,
          3
        ),
      [
        reviews,
      ]
    );

  const activeReview =
    visibleReviews[
      activeIndex
    ] ||
    visibleReviews[0];

  if (loading) {
    return (
      <section className="bg-[#f3eee5] py-24 lg:py-32">
        <div className="mx-auto flex min-h-[360px] max-w-[1400px] items-center justify-center px-6 lg:px-12">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-black/10 border-t-[#b4915c]" />

            <p className="mt-5 text-[9px] font-semibold tracking-[0.2em] text-black/35">
              {texts.reviews.loading}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (
    !settings ||
    (
      settings.googleRating <=
        0 &&
      reviews.length === 0
    )
  ) {
    return null;
  }

  return (
    <section className="relative overflow-hidden bg-[#f3eee5] py-24 lg:py-32">

      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full border border-[#b4915c]/10" />

      <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full border border-[#b4915c]/10" />

      <div className="relative mx-auto max-w-[1400px] px-6 lg:px-12">

        <div className="grid gap-14 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">

          <div>

            <div className="mb-6 flex items-center gap-4">

              <span className="h-px w-10 bg-[#b4915c]" />

              <span className="text-[9px] font-semibold tracking-[0.28em] text-[#a47f4d]">
                {texts.reviews.badge}
              </span>

            </div>

            <h2 className="font-display text-[56px] leading-[0.95] text-[#23231f] sm:text-[72px]">

              {texts.reviews.title}

              <br />

              <span className="italic text-[#a17d4c]">
                {texts.reviews.titleAccent}
              </span>

            </h2>

            <p className="mt-8 max-w-[470px] text-sm leading-8 text-[#77736b]">
              {texts.reviews.description}
            </p>

            <div className="mt-10 max-w-[430px] rounded-[28px] border border-black/[0.07] bg-white p-7 shadow-[0_20px_50px_rgba(45,37,28,0.06)] sm:p-8">

              <div className="flex items-start justify-between gap-5">

                <div>

                  <div className="text-[8px] font-semibold tracking-[0.2em] text-[#aa8551]">
                    {texts.reviews.googleScore}
                  </div>

                  <div className="font-display mt-7 flex items-end gap-3 text-[#222]">

                    <span className="text-[58px] leading-none">
                      {
                        settings.googleRating.toFixed(
                          1
                        )
                      }
                    </span>

                    <span className="mb-1 text-sm text-black/35">
                      / 5
                    </span>

                  </div>

                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f2eadf] font-display text-2xl text-[#b58b52]">
                  G
                </div>

              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4">

                <Stars
                  rating={
                    settings.googleRating
                  }
                  size={17}
                />

                <span className="text-xs text-[#77736b]">
                  {
                    settings.googleReviewCount.toLocaleString(
                      language === "tr"
                        ? "tr-TR"
                        : language === "en"
                          ? "en-GB"
                          : language === "fa"
                            ? "fa-IR"
                            : language === "ru"
                              ? "ru-RU"
                              : "fr-FR"
                    )
                  }{" "}
                  {settings.googleReviewCount === 1
                    ? texts.reviews.googleReview
                    : texts.reviews.googleReviews}
                </span>

              </div>

              {settings.googleMapsUrl && (
                <a
                  href={
                    settings.googleMapsUrl
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-8 flex items-center justify-between border-t border-black/[0.07] pt-6 text-[9px] font-semibold tracking-[0.12em] text-[#333]"
                >
                  {texts.reviews.allGoogleReviews}

                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 transition group-hover:bg-[#1d1e1b] group-hover:text-white">

                    <ArrowUpRight
                      size={15}
                    />

                  </span>

                </a>
              )}

            </div>

          </div>

          <div>

            {activeReview ? (
              <article className="relative overflow-hidden rounded-[42px] bg-[#1d1e1a] px-8 py-10 text-white sm:px-12 sm:py-12 lg:min-h-[575px]">

                <div className="pointer-events-none absolute -right-16 -top-20 h-44 w-44 rounded-full border border-white/[0.04]" />

                <div className="flex items-start justify-between gap-4">

                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] font-display text-4xl text-[#c29a60]">
                    ”
                  </div>

                  <span className="rounded-full border border-white/10 px-5 py-3 text-[8px] font-semibold tracking-[0.16em] text-[#c9a56d]">
                    {language === "tr"
                      ? activeReview.sourceLabel
                      : texts.reviews.googleReviewLabel}
                  </span>

                </div>

                <div className="mt-8">
                  <Stars
                    rating={
                      activeReview.rating
                    }
                    size={18}
                  />
                </div>

                <p className="font-display mt-9 max-w-[760px] text-[36px] leading-[1.35] text-white/90 sm:text-[44px]">
                  “
                  {
                    activeReview.reviewText
                  }
                  ”
                </p>

                <div className="mt-12 flex flex-col justify-between gap-6 border-t border-white/10 pt-7 sm:flex-row sm:items-center">

                  <div className="flex items-center gap-4">

                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302f2a] font-display text-xl text-[#d1ad75]">
                      {
                        activeReview.authorName
                          .trim()
                          .charAt(0)
                          .toUpperCase() ||
                        "G"
                      }
                    </div>

                    <div>

                      <div className="text-sm font-semibold text-white">
                        {
                          activeReview.authorName
                        }
                      </div>

                      <div className="mt-1 text-[9px] tracking-[0.08em] text-white/35">
                        {
                          formatReviewDate(
                            activeReview.reviewDate,
                            language,
                            texts.reviews.googleReview
                          )
                        }
                      </div>

                    </div>

                  </div>

                  {settings.googleMapsUrl && (
                    <a
                      href={
                        settings.googleMapsUrl
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 text-[8px] font-semibold tracking-[0.12em] text-white/40 transition hover:text-white"
                    >
                      {texts.reviews.viewOnGoogleMaps}

                      <ArrowUpRight
                        size={13}
                      />
                    </a>
                  )}

                </div>

              </article>
            ) : (
              <div className="flex min-h-[450px] items-center justify-center rounded-[42px] bg-[#1d1e1a] p-10 text-center text-sm text-white/50">
                {texts.reviews.noReviews}
              </div>
            )}

            {visibleReviews.length >
              1 && (
              <div className="mt-7 grid gap-4 sm:grid-cols-3">

                {visibleReviews.map(
                  (
                    review,
                    index
                  ) => {
                    const active =
                      index ===
                      activeIndex;

                    return (
                      <button
                        key={
                          review.id
                        }
                        type="button"
                        onClick={() =>
                          setActiveIndex(
                            index
                          )
                        }
                        className={`min-h-[150px] rounded-[22px] border p-5 text-left transition ${
                          active
                            ? "border-[#b4915c] bg-white"
                            : "border-black/[0.07] bg-white/55 hover:bg-white"
                        }`}
                      >

                        <Stars
                          rating={
                            review.rating
                          }
                          size={13}
                        />

                        <p className="mt-4 line-clamp-3 text-[12px] leading-5 text-[#5d5953]">
                          {
                            review.reviewText
                          }
                        </p>

                        <div className="mt-4 truncate text-[9px] text-[#8a857c]">
                          {
                            review.authorName
                          }
                        </div>

                      </button>
                    );
                  }
                )}

              </div>
            )}

          </div>

        </div>

      </div>

    </section>
  );
}

export default GoogleReviews;
