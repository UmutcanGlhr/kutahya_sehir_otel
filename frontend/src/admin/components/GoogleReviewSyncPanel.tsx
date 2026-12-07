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
      setStatus(null);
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

  const lastSync = status?.lastSyncAt ? new Date(status.lastSyncAt) : null;
  const buttonClass = "inline-flex h-9 items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <section className="overflow-hidden rounded-md border border-slate-200 bg-white text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold"><Star size={17} /> Google yorumları</h2>
          <p className="mt-1 text-sm text-slate-500">Google'dan gelen yorumları veritabanına aktarın.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={loading || syncing} onClick={() => void loadStatus()} className={buttonClass}>Bağlantıyı yenile</button>
          <button type="button" disabled={syncing || loading || !status?.configured} onClick={() => void handleSync()} className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-slate-900 px-3 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50">
            <RefreshCw size={15} />{syncing ? "Senkronize ediliyor..." : "Yorumları çek"}
          </button>
        </div>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-3">
        <div className="rounded-md border border-slate-200 p-3">
          <p className="text-sm text-slate-500">Bağlantı ayarları</p>
          <p className="mt-2 text-sm font-semibold">{loading ? "Kontrol ediliyor..." : error ? "Kontrol başarısız" : status?.configured ? "Yapılandırılmış" : "Kurulum gerekli"}</p>
        </div>
        <div className="rounded-md border border-slate-200 p-3">
          <p className="text-sm text-slate-500">Google puanı</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{status?.averageRating != null ? Number(status.averageRating).toFixed(1) : "—"}</p>
        </div>
        <div className="rounded-md border border-slate-200 p-3">
          <p className="text-sm text-slate-500">Toplam yorum</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{status?.totalReviewCount ?? "—"}</p>
        </div>
      </div>
      <div className="border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
        Son senkronizasyon: {lastSync && !Number.isNaN(lastSync.getTime()) ? lastSync.toLocaleString("tr-TR") : "—"}
      </div>
      {message && <div role="status" className="border-t border-green-200 bg-green-50 p-3 text-sm text-green-800">{message}</div>}
      {(error || status?.syncError) && <div role="alert" className="border-t border-red-200 bg-red-50 p-3 text-sm text-red-700">{error || status?.syncError}</div>}
    </section>
  );
}

export default GoogleReviewSyncPanel;
