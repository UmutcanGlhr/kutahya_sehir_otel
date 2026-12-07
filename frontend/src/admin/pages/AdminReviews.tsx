import { useState } from "react";
import { RefreshCw, Star } from "lucide-react";

import {
  getLivePlacesReviews,
  type PlacesLiveData,
} from "../../lib/api";

export default function AdminReviews() {
  const [data, setData] = useState<PlacesLiveData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");

    try {
      setData(await getLivePlacesReviews());
    } catch (e) {
      setData(null);
      setError(
        e instanceof Error ? e.message : "Bağlantı başarısız."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5 text-slate-900">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            Google Yorumları
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Google Places API bağlantısını yönetin.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void load()}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm text-white disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          {loading ? "Bağlanılıyor..." : "Bağlantıyı test et"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          [
            "Bağlantı durumu",
            data ? "Bağlı" : error ? "Hata" : "Test edilmedi"
          ],
          ["Google puanı", data?.rating ?? "—"],
          ["Toplam yorum", data?.userRatingCount ?? "—"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Google Places API (New)</h2>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          Yorumlar web sitesinde doğrudan Google üzerinden
          gösterilir. Veritabanına kaydedilmez.
          Google en fazla 5 yorum sağlar.
        </p>

        {data?.googleMapsUri && (
          <a
            href={data.googleMapsUri}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-sm font-medium underline"
          >
            Google işletme profilini aç
          </a>
        )}
      </section>

      {data?.reviews?.map((review, i) => (
        <section
          key={review.name || i}
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-center gap-3">

            {review.authorAttribution?.photoUri && (
              <img
                src={review.authorAttribution.photoUri}
                className="h-10 w-10 rounded-full"
                alt="Google profil fotoğrafı"
              />
            )}

            <div>
              <a
                href={review.authorAttribution?.uri || data.googleMapsUri}
                target="_blank"
                rel="noreferrer"
                className="font-semibold"
              >
                {review.authorAttribution?.displayName}
              </a>

              <p className="text-xs text-slate-500">
                {review.relativePublishTimeDescription}
              </p>
            </div>

            <div className="ml-auto flex items-center gap-1 text-amber-600">
              <Star size={16} className="fill-current" />
              {review.rating}
            </div>
          </div>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-6">
            {review.text?.text}
          </p>

          <a
            href={review.googleMapsUri || data.googleMapsUri}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-xs underline"
          >
            Orijinal yorumu görüntüle
          </a>

          <p translate="no" className="mt-3 text-xs text-slate-600">
            Google Maps
          </p>
        </section>
      ))}

      {data && (
        <p className="text-xs text-slate-500">
          Yorumlar Google tarafından ilgi düzeyine göre sıralanır.
        </p>
      )}
    </div>
  );
}
