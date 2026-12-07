import { useLanguage } from "../context/LanguageContext";
import { useSiteCopy } from "../i18n/siteCopy";
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Star,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Quote,
  Pause,
  Play,
} from "lucide-react";

import {
  getLivePlacesReviews,
  type PlacesLiveData,
} from "../lib/api";

const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Kütahya+Şehir+Otel&query_place_id=ChIJsZD0jrRJyRQRzTJbKy2zBc0";

function Stars({ rating }: { rating: number }) {
  return (
    <div
      className="flex shrink-0 items-center gap-1"
      aria-label={`${rating} / 5`}
    >
      {[1, 2, 3, 4, 5].map(n => (
        <Star
          key={n}
          size={18}
          strokeWidth={1.5}
          className={
            n <= Math.round(rating)
              ? "fill-[#b58e52] text-[#b58e52]"
              : "text-[#b58e52]/30"
          }
        />
      ))}
    </div>
  );
}

export function GoogleReviews() {
  const siteCopy = useSiteCopy();
  const { language } = useLanguage();

  const sectionRef = useRef<HTMLElement>(null);

  const [visible, setVisible] = useState(false);
  const [data, setData] = useState<PlacesLiveData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;

    if (!element) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;

    let active = true;

    setLoading(true);
    setError("");
    setData(null);
    setIndex(0);
    getLivePlacesReviews(language)
      .then(result => {
        if (active) setData(result);
      })
      .catch(e => {
        if (active) {
          setError(
            e instanceof Error
              ? e.message
              : "Google yorumları alınamadı."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [visible, language]);

  const reviews = data?.reviews ?? [];
  const review = reviews[index];
  const author = review?.authorAttribution;

  useEffect(() => {
    if (
      reviews.length < 2 ||
      paused ||
      hovered ||
      focused
    ) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const timer = window.setInterval(() => {
      setIndex(old => (old + 1) % reviews.length);
    }, 14000);

    return () => window.clearInterval(timer);

  }, [reviews.length, paused, hovered, focused]);

  function move(direction: number) {
    if (!reviews.length) return;

    setIndex(old =>
      (old + direction + reviews.length) % reviews.length
    );
  }

  const googleUrl = data?.googleMapsUri || mapsUrl;

  const translated =
    review?.text?.languageCode &&
    review?.originalText?.languageCode &&
    review.text.languageCode !==
      review.originalText.languageCode;

  return (
    <section
      ref={sectionRef}
      id="yorumlar"
      className="relative overflow-hidden bg-[#f2ede4] py-20 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-16">

        <div>
          <div className="mb-7 flex items-center gap-4">
            <span className="h-px w-10 bg-[#b58e52]" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a7834a]">{siteCopy("Misafir deneyimleri")}</span>
          </div>

          <h2 className="font-serif text-5xl leading-tight text-[#22231f] lg:text-6xl">{siteCopy("Misafirlerimiz")}<span className="block italic text-[#a7834a]">{siteCopy("ne diyor?")}</span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-8 text-[#75736d]">{siteCopy("Kütahya Şehir Otel misafirlerinin Google Maps üzerinden paylaştığı konaklama deneyimlerini keşfedin.")}</p>

          <div className="mt-10 rounded-[28px] border border-white bg-white p-8 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[#a7834a]">{siteCopy("Google puanı")}</span>

              <span
                translate="no"
                className="whitespace-nowrap text-sm font-normal text-[#5e5e5e]"
              >
                Google Maps
              </span>
            </div>

            <div className="my-5 flex items-end gap-2">
              <span className="font-serif text-5xl text-[#22231f]">
                {data?.rating != null
                  ? data.rating.toLocaleString(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
                  : "—"}
              </span>

              <span className="pb-2 text-sm text-neutral-400">
                / 5
              </span>
            </div>

            {data?.rating != null && (
              <Stars rating={data.rating} />
            )}

            <p className="mt-3 text-sm text-neutral-500">
              {data?.userRatingCount != null
                ? `${data.userRatingCount.toLocaleString(language)} ${siteCopy("Google yorumu")}`
                : siteCopy("Google yorumları")}
            </p>

            <a
              href={googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#896735] hover:underline"
            >{siteCopy("Tüm yorumları görüntüle")}<ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        <div
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setFocused(true)}
          onBlurCapture={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setFocused(false);
            }
          }}
          className="flex h-[620px] min-h-0 flex-col overflow-hidden rounded-[36px] bg-[#1d1e19] p-6 text-white sm:h-[640px] sm:p-9 lg:h-[620px] lg:p-10"
        >
          <div className="flex shrink-0 items-center justify-between gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5">
              <Quote size={22} className="text-[#b58e52]" />
            </div>

            <span
              translate="no"
              className="whitespace-nowrap rounded-full border border-white/10 px-4 py-2 text-sm font-normal text-white"
            >
              Google Maps
            </span>
          </div>

          <div className="flex min-h-0 flex-1 flex-col py-5">

            {loading ? (
              <p className="text-sm text-white/60">{siteCopy("Google yorumları yükleniyor...")}</p>
            ) : error ? (
              <div>
                <p className="font-serif text-2xl">{siteCopy("Misafirlerimizin deneyimlerini keşfedin.")}</p>
                <p className="mt-4 text-sm text-white/60">{siteCopy("Yorumlar şu anda yüklenemiyor.")}</p>
                <a
                  href={googleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-sm text-[#d2ad73]"
                >{siteCopy("Google Maps üzerinden görüntüle")}<ArrowUpRight size={15} />
                </a>
              </div>
            ) : review ? (
              <div key={review.name || index} className="flex min-h-0 flex-1 flex-col">
                <Stars rating={review.rating ?? 0} />

                <blockquote tabIndex={0}
                  aria-label={siteCopy("Yorum metni")}
                  className="mt-5 min-h-0 flex-1 overflow-y-auto overscroll-contain whitespace-pre-wrap break-words pr-3 font-serif text-lg leading-relaxed text-[#f2ede4] sm:text-xl lg:text-2xl">
                  {review.text?.text
                    ? `“${review.text.text}”`
                    : siteCopy("Bu kullanıcı yalnızca yıldız puanı vermiştir.")}
                </blockquote>

                {translated && (
                  <p className="mt-3 shrink-0 text-xs text-white/60">{siteCopy("Google tarafından çevrilmiştir.")}</p>
                )}

                <div className="mt-5 flex shrink-0 items-center gap-4 border-t border-white/10 pt-4">
                  {author?.photoUri ? (
                    <img
                      src={author.photoUri}
                      alt={author.displayName || siteCopy("Yorum sahibi")}
                      className="h-12 w-12 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 font-serif text-xl text-[#b58e52]">
                      {author?.displayName?.[0] || "G"}
                    </div>
                  )}

                  <div>
                    <a
                      href={author?.uri || googleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium hover:underline"
                    >
                      {author?.displayName || siteCopy("Google kullanıcısı")}
                    </a>

                    <p className="mt-1 text-xs text-white/60">
                      {review.relativePublishTimeDescription}
                    </p>
                  </div>
                </div>

                <a
                  href={review.googleMapsUri || googleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex shrink-0 items-center gap-2 text-xs text-[#d2ad73] hover:underline"
                >{siteCopy("Orijinal yorumu görüntüle")}<ArrowUpRight size={13} />
                </a>
              </div>
            ) : (
              <p className="text-white/60">{siteCopy("Görüntülenecek Google yorumu bulunamadı.")}</p>
            )}
          </div>

          {reviews.length > 1 && (
            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/10 pt-4">

              <button
                type="button"
                aria-label={siteCopy("Önceki yorum")}
                onClick={() => move(-1)}
                className="rounded-full border border-white/15 p-3 text-[#d2ad73] transition hover:bg-white/10"
              >
                <ArrowLeft size={18} />
              </button>

              <div className="flex items-center gap-3">
                {reviews.map((item, i) => (
                  <button
                    type="button"
                    key={item.name || i}
                    onClick={() => setIndex(i)}
                    aria-label={`${siteCopy("Yorum")} ${i + 1}`}
                    aria-current={index === i ? "true" : undefined}
                    className={`h-2 rounded-full transition-all ${
                      index === i
                        ? "w-7 bg-[#b58e52]"
                        : "w-2 bg-white/25"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                aria-label={siteCopy("Sonraki yorum")}
                onClick={() => move(1)}
                className="rounded-full border border-white/15 p-3 text-[#d2ad73] transition hover:bg-white/10"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          )}

          {reviews.length > 0 && (
            <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-white/60">{siteCopy("Google sıralaması: İlgi düzeyi")}</p>

              {reviews.length > 1 && (
                <button
                  type="button"
                  aria-label={paused ? siteCopy("Otomatik geçişi başlat") : siteCopy("Otomatik geçişi durdur")}
                  onClick={() => setPaused(old => !old)}
                  className="text-[#d2ad73]"
                >
                  {paused ? <Play size={17} /> : <Pause size={17} />}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="empty:hidden text-xs leading-6 text-neutral-600 lg:col-span-2">
          

          

          

          {data?.attributions?.map((item, i) => (
            <span key={i} className="ml-3">
              {item.providerUri ? (
                <a href={item.providerUri} target="_blank" rel="noopener noreferrer">
                  {item.provider}
                </a>
              ) : item.provider}
            </span>
          ))}
        </div>

      </div>
    </section>
  );
}

export default GoogleReviews;
