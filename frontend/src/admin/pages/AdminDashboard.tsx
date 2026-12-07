import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAdminDashboard,
  getAdminBookings,
  type AdminDashboardData,
  type AdminBooking,
} from "../../lib/api";

const bookingLabels: Record<string, string> = {
  pending: "Bekliyor",
  confirmed: "Onaylı",
  cancelled: "İptal",
};

function dateKey(value: string) {
  return String(value || "").slice(0, 10);
}

function todayInTurkey() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((part) => part.type === type)?.value || "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function formatDate(value: string) {
  const date = dateKey(value);
  const [year, month, day] = date.split("-");
  return year && month && day ? `${day}.${month}.${year}` : "—";
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function statusStyle(status: string) {
  if (status === "pending" || status === "new") return "bg-amber-50 text-amber-800";
  if (status === "confirmed") return "bg-emerald-50 text-emerald-800";
  if (status === "cancelled") return "bg-red-50 text-red-700";
  return "bg-slate-100 text-slate-600";
}

function Status({ status, label }: { status: string; label: string }) {
  return (
    <span className={`inline-flex rounded px-2 py-1 text-xs font-medium whitespace-nowrap ${statusStyle(status)}`}>
      {label}
    </span>
  );
}

function Summary({ label, value, to }: { label: string; value: number | string; to: string }) {
  return (
    <Link to={to} className="rounded-md border border-slate-200 bg-white p-4 hover:border-slate-400 focus-visible:outline-2 focus-visible:outline-slate-700">
      <div className="text-xs font-medium text-slate-600">{label}</div>
      <div className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{value}</div>
    </Link>
  );
}

const th = "px-3 py-3 text-left text-xs font-semibold text-slate-600 whitespace-nowrap";
const td = "px-3 py-3 text-sm text-slate-700";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [bookings, setBookings] = useState<AdminBooking[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    Promise.all([getAdminDashboard(), getAdminBookings("all")])
      .then(([summary, result]) => {
        if (!active) return;
        setDashboard(summary);
        setBookings(result.bookings);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Bilgiler alınamadı.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [refresh]);

  const today = todayInTurkey();
  const all = bookings ?? [];
  const pending = all.filter((b) => b.status === "pending");
  const confirmed = all.filter((b) => b.status === "confirmed");
  const cancelled = all.filter((b) => b.status === "cancelled");
  const arrivals = confirmed.filter((b) => dateKey(b.check_in) === today);
  const departures = confirmed.filter((b) => dateKey(b.check_out) === today);
  const upcoming = all.filter((b) => b.status !== "cancelled" && dateKey(b.check_in) > today);
  const latest = [...all].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 8);
  const messages = dashboard?.recentMessages ?? [];
  const bookingValue = (value: number) => bookings === null ? "—" : value;

  return (
    <div className="space-y-5 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Genel Bakış</h1>
          <p className="mt-1 text-sm text-slate-500">{formatDate(today)} · Rezervasyon ve iletişim özeti</p>
        </div>
        <button type="button" disabled={loading} onClick={() => setRefresh((n) => n + 1)} className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50">
          {loading ? "Yükleniyor…" : "Yenile"}
        </button>
      </div>

      {error && <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}{dashboard && bookings ? " — Son alınan bilgiler gösteriliyor." : ""}</div>}
      {loading && !dashboard && <p role="status" className="text-sm text-slate-600">Bilgiler yükleniyor…</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Summary label="Bekleyen rezervasyon" value={bookingValue(pending.length)} to="/admin/rezervasyonlar" />
        <Summary label="Onaylı rezervasyon" value={bookingValue(confirmed.length)} to="/admin/rezervasyonlar" />
        <Summary label="Bugünkü onaylı giriş" value={bookingValue(arrivals.length)} to="/admin/rezervasyonlar" />
        <Summary label="Bugünkü onaylı çıkış" value={bookingValue(departures.length)} to="/admin/rezervasyonlar" />
        <Summary label="Yaklaşan rezervasyon" value={bookingValue(upcoming.length)} to="/admin/rezervasyonlar" />
        <Summary label="İptal rezervasyon" value={bookingValue(cancelled.length)} to="/admin/rezervasyonlar" />
        <Summary label="Okunmamış mesaj" value={dashboard?.messages.new ?? "—"} to="/admin/mesajlar" />
        <Summary label="Aktif oda tipi" value={dashboard?.rooms.active ?? "—"} to="/admin/odalar" />
      </div>

      <section className="rounded-md border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold">Son rezervasyonlar</h2>
          <Link to="/admin/rezervasyonlar" className="text-xs font-medium text-blue-700 hover:underline">Tümünü görüntüle</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50"><tr>
              <th className={th}>Rezervasyon kodu</th><th className={th}>Misafir</th><th className={th}>Oda tipi</th><th className={th}>Giriş</th><th className={th}>Çıkış</th><th className={th}>Durum</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {latest.map((b) => <tr key={b.id} className="hover:bg-slate-50">
                <td className={`${td} font-medium whitespace-nowrap`}>{b.booking_code}</td>
                <td className={td}>{b.full_name}</td><td className={td}>{b.room_name || "—"}</td>
                <td className={`${td} whitespace-nowrap`}>{formatDate(b.check_in)}</td><td className={`${td} whitespace-nowrap`}>{formatDate(b.check_out)}</td>
                <td className={td}><Status status={b.status} label={bookingLabels[b.status] || b.status} /></td>
              </tr>)}
              {!latest.length && <tr><td colSpan={6} className="p-6 text-center text-sm text-slate-500">{bookings === null ? "Rezervasyon bilgileri henüz alınmadı." : "Rezervasyon bulunamadı."}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-md border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-semibold">Son mesajlar</h2>
          <Link to="/admin/mesajlar" className="text-xs font-medium text-blue-700 hover:underline">Tümünü görüntüle</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[570px] border-collapse">
            <thead className="border-b border-slate-200 bg-slate-50"><tr>
              <th className={th}>Ad soyad</th><th className={th}>Konu</th><th className={th}>Tarih</th><th className={th}>Durum</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">
              {messages.slice(0, 8).map((m) => <tr key={m.id} className="hover:bg-slate-50">
                <td className={`${td} font-medium`}>{m.full_name}</td><td className={td}>{m.subject}</td>
                <td className={`${td} whitespace-nowrap`}>{formatDateTime(m.created_at)}</td>
                <td className={td}><Status status={m.status} label={m.status === "new" ? "Yeni" : "Okundu"} /></td>
              </tr>)}
              {!messages.length && <tr><td colSpan={4} className="p-6 text-center text-sm text-slate-500">{dashboard === null ? "Mesaj bilgileri henüz alınmadı." : "Mesaj bulunamadı."}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
