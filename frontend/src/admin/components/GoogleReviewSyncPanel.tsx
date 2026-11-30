import { useEffect, useState } from "react";
import { RefreshCw, Star } from "lucide-react";
import {
  getGoogleReviewSyncStatus,
  syncGoogleReviews,
  type GoogleReviewSyncStatus,
} from "../../lib/api";

function GoogleReviewSyncPanel({
  onSynced,
}: {
  onSynced?: () => void;
}) {
  const [status, setStatus] =
    useState<GoogleReviewSyncStatus | null>(null);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadStatus() {
    try {
      setLoading(true);
      setError("");
      setStatus(await getGoogleReviewSyncStatus());
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Google bağlantı durumu alınamadı."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStatus();
  }, []);

  async function handleSync() {
    try {
      setSyncing(true);
      setError("");
      setMessage("");

      const result = await syncGoogleReviews();
      setMessage(result.message);

      await loadStatus();
      onSynced?.();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Google yorumları alınamadı."
      );
    } finally {
      setSyncing(false);
    }
  }

  return (
    <section className="mb-8 overflow-hidden border border-black/[0.07] bg-white">
      <div className="flex flex-col gap-5 bg-[#1d1e1b] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Star size={16} className="text-[#c5a36d]" />

            <span className="text-[8px] font-semibold tracking-[0.22em] text-[#c5a36d]">
              GOOGLE BUSINESS PROFILE
            </span>
          </div>

          <h2 className="font-display mt-3 text-[32px] leading-none">
            Gerçek Google yorumları
          </h2>

          <p className="mt-3 max-w-[650px] text-xs leading-6 text-white/45">
            Gerçek Google yorumlarını veritabanına aktarır.
            Yeni yorumlar varsayılan olarak pasif gelir; aşağıdaki listeden
            yayınlamak istediklerini aktif edebilirsin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleSync()}
          disabled={syncing || loading || !status?.configured}
          className="flex h-12 shrink-0 items-center justify-center gap-3 bg-[#b4915c] px-6 text-[8px] font-semibold tracking-[0.15em] text-white transition hover:bg-white hover:text-[#222] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RefreshCw
            size={14}
            className={syncing ? "animate-spin" : ""}
          />

          {syncing
            ? "SENKRONİZE EDİLİYOR"
            : "GOOGLE'DAN YORUMLARI ÇEK"}
        </button>
      </div>

      <div className="grid gap-5 p-6 sm:grid-cols-3">
        <div>
          <p className="text-[7px] font-semibold tracking-[0.16em] text-black/30">
            BAĞLANTI
          </p>

          <p className="mt-2 text-sm font-medium text-[#333]">
            {loading
              ? "Kontrol ediliyor..."
              : status?.configured
              ? "Hazır"
              : "Kurulum gerekli"}
          </p>
        </div>

        <div>
          <p className="text-[7px] font-semibold tracking-[0.16em] text-black/30">
            GOOGLE PUANI
          </p>

          <p className="font-display mt-2 text-[27px] text-[#9d7b4e]">
            {status?.averageRating
              ? status.averageRating.toFixed(1)
              : "—"}
          </p>
        </div>

        <div>
          <p className="text-[7px] font-semibold tracking-[0.16em] text-black/30">
            TOPLAM YORUM
          </p>

          <p className="font-display mt-2 text-[27px] text-[#222]">
            {status?.totalReviewCount ?? "—"}
          </p>
        </div>
      </div>

      {status?.lastSyncAt && (
        <div className="border-t border-black/[0.06] px-6 py-4 text-[10px] text-black/40">
          Son senkronizasyon:{" "}
          {new Intl.DateTimeFormat("tr-TR", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(status.lastSyncAt))}
        </div>
      )}

      {message && (
        <div className="border-t border-[#b4915c]/20 bg-[#f4eee4] px-6 py-4 text-xs text-[#675336]">
          {message}
        </div>
      )}

      {(error || status?.syncError) && (
        <div className="border-t border-red-100 bg-red-50 px-6 py-4 text-xs text-red-800">
          {error || status?.syncError}
        </div>
      )}
    </section>
  );
}

export default GoogleReviewSyncPanel;
