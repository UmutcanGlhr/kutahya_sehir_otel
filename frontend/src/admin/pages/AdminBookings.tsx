import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  User,
  Phone,
  Mail,
  BedDouble,
  ArrowUpRight,
} from "lucide-react";

import AdminDrawer from "../components/AdminDrawer";

import {
  getAdminBookings,
  updateAdminBookingStatus,
  type AdminBooking,
  type AdminBookingStatus,
} from "../../lib/api";

type Filter = "all" | AdminBookingStatus;

const labels: Record<Filter, string> = {
  all: "Tümü",
  pending: "Onay bekliyor",
  confirmed: "Onaylı",
  cancelled: "İptal",
};

const filters: Filter[] = [
  "all",
  "pending",
  "confirmed",
  "cancelled",
];

const button =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

const field =
  "rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-500";

function statusClass(status: AdminBookingStatus) {
  return status === "confirmed"
    ? "bg-emerald-50 text-emerald-700"
    : status === "cancelled"
    ? "bg-red-50 text-red-700"
    : "bg-amber-50 text-amber-700";
}

function date(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(
    String(value ?? "")
  );

  return m ? `${m[3]}.${m[2]}.${m[1]}` : "—";
}

function dateTime(value: string) {
  const d = new Date(value);

  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("tr-TR", {
        timeZone: "Europe/Istanbul",
      });
}

function money(value: string | number) {
  const n = Number(value);

  return Number.isFinite(n)
    ? n.toLocaleString("tr-TR", {
        style: "currency",
        currency: "TRY",
      })
    : "—";
}

function errorText(e: unknown) {
  return e instanceof Error
    ? e.message
    : "İşlem başarısız oldu.";
}

function StatusBadge({
  status,
}: {
  status: AdminBookingStatus;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium ${statusClass(status)}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {labels[status]}
    </span>
  );
}

export default function AdminBookings() {
  const [rows, setRows] = useState<AdminBooking[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [room, setRoom] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAdminBookings("all");
      setRows(result.bookings);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [filter, search, room, startDate, endDate, pageSize]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      pending: rows.filter(r => r.status === "pending").length,
      confirmed: rows.filter(r => r.status === "confirmed").length,
      cancelled: rows.filter(r => r.status === "cancelled").length,
    }),
    [rows]
  );

  const roomNames = useMemo(
    () =>
      Array.from(
        new Set(rows.map(r => r.room_name).filter((name): name is string => typeof name === "string" && name.trim().length > 0))
      ).sort(),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr-TR");

    return rows.filter(r => {
      const matchesStatus =
        filter === "all" || r.status === filter;

      const matchesRoom =
        !room || r.room_name === room;

      const checkIn = String(r.check_in ?? "").slice(0, 10);

      const matchesDate =
        (!startDate || checkIn >= startDate) &&
        (!endDate || checkIn <= endDate);

      const matchesSearch = [
        r.booking_code,
        r.full_name,
        r.room_name,
        r.phone,
        r.email,
        date(r.check_in),
        date(r.check_out),
      ].some(v =>
        String(v ?? "")
          .toLocaleLowerCase("tr-TR")
          .includes(q)
      );

      return (
        matchesStatus &&
        matchesRoom &&
        matchesDate &&
        matchesSearch
      );
    });
  }, [rows, filter, search, room, startDate, endDate]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleRows = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selected = rows.find(r => r.id === selectedId);

  function openDetails(id: number) {
    setSelectedId(id);
    setError("");
    setSuccess("");
  }

  function clearFilters() {
    setFilter("all");
    setSearch("");
    setRoom("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  }

  async function changeStatus(status: AdminBookingStatus) {
    if (
      !selected ||
      busy ||
      loading ||
      selected.status === status
    ) return;

    if (
      !window.confirm(
        `${selected.booking_code} kodlu rezervasyonun durumu "${labels[status]}" olarak değiştirilsin mi?`
      )
    ) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const updated = await updateAdminBookingStatus(
        selected.id,
        status
      );

      setRows(old =>
        old.map(r =>
          r.id === selected.id
            ? { ...r, ...updated, status: updated.status }
            : r
        )
      );

      setSuccess("Rezervasyon durumu güncellendi.");
      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const stats = [
    {
      key: "all" as const,
      title: "Toplam rezervasyon",
      icon: CalendarDays,
      color: "bg-slate-100 text-slate-700",
    },
    {
      key: "pending" as const,
      title: "Onay bekleyen",
      icon: Clock,
      color: "bg-amber-50 text-amber-700",
    },
    {
      key: "confirmed" as const,
      title: "Onaylanan",
      icon: CheckCircle,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      key: "cancelled" as const,
      title: "İptal edilen",
      icon: XCircle,
      color: "bg-red-50 text-red-700",
    },
  ];

  const feedback = (
    <>
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {success}
        </div>
      )}
    </>
  );

  return (
    <div className="space-y-6 text-sm text-slate-800">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Rezervasyonlar
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Konaklama taleplerini ve misafir rezervasyonlarını yönetin.
          </p>
        </div>

        <button
          className={button}
          disabled={loading || busy}
          onClick={() => {
            setSuccess("");
            void load();
          }}
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Yenile
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <button
              type="button"
              key={stat.key}
              aria-pressed={filter === stat.key}
              disabled={busy}
              onClick={() => setFilter(stat.key)}
              className={`rounded-xl border bg-white p-4 text-left transition hover:shadow-sm ${
                filter === stat.key
                  ? "border-slate-500 ring-1 ring-slate-500"
                  : "border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className={`rounded-lg p-2.5 ${stat.color}`}>
                  <Icon size={19} />
                </div>
                <ArrowUpRight size={15} className="text-slate-400" />
              </div>

              <div className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
                {loading && !rows.length ? "—" : counts[stat.key]}
              </div>

              <div className="mt-1 text-xs font-medium text-slate-500">
                {stat.title}
              </div>
            </button>
          );
        })}
      </div>

      {!selected && feedback}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

        <div className="space-y-4 border-b border-slate-200 p-4">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              {filters.map(f => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  disabled={busy}
                  onClick={() => setFilter(f)}
                  className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                    filter === f
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {labels[f]}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                size={17}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                type="search"
                aria-label="Rezervasyon ara"
                placeholder="Misafir, kod veya telefon..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className={`${field} w-full pl-9`}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-500">
                Oda tipi
              </span>
              <select
                className={field}
                value={room}
                onChange={e => setRoom(e.target.value)}
              >
                <option value="">Tüm odalar</option>
                {roomNames.map(name => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-500">
                Giriş tarihi başlangıç
              </span>
              <input
                className={field}
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-slate-500">
                Giriş tarihi bitiş
              </span>
              <input
                className={field}
                type="date"
                min={startDate || undefined}
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
              />
            </label>

            <button
              type="button"
              className={button}
              onClick={clearFilters}
            >
              Filtreleri temizle
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-4 py-3">Misafir / Rezervasyon</th>
                <th className="px-4 py-3">Oda tipi</th>
                <th className="px-4 py-3">Konaklama</th>
                <th className="px-4 py-3">Toplam tutar</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3 text-right">İşlem</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500">
                    Rezervasyonlar yükleniyor...
                  </td>
                </tr>
              ) : visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500">
                    Rezervasyon bulunamadı.
                  </td>
                </tr>
              ) : (
                visibleRows.map(r => (
                  <tr
                    key={r.id}
                    onClick={() => {
                      if (!busy) openDetails(r.id);
                    }}
                    className="cursor-pointer transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                          <User size={17} />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800">
                            {r.full_name}
                          </div>
                          <div className="mt-1 text-xs text-slate-400">
                            {r.booking_code}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 font-medium">
                      {r.room_name || "—"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <div className="font-medium">
                        {date(r.check_in)}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {date(r.check_out)} · {r.nights} gece
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums">
                      {money(r.total_price)}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={r.status} />
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        disabled={busy}
                        className={button}
                        onClick={e => {
                          e.stopPropagation();
                          openDetails(r.id);
                        }}
                      >
                        Detay
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4">
          <span className="text-xs text-slate-500">
            {filtered.length
              ? `${filtered.length} kayıttan ${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filtered.length)} arası`
              : "0 kayıt"}
          </span>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sayfa başına kayıt"
              className="rounded-lg border border-slate-200 px-2 py-2 text-xs"
              value={pageSize}
              onChange={e => setPageSize(Number(e.target.value))}
            >
              <option value={10}>10 kayıt</option>
              <option value={25}>25 kayıt</option>
              <option value={50}>50 kayıt</option>
            </select>

            <button
              type="button"
              aria-label="Önceki sayfa"
              className={button}
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              <ChevronLeft size={16} />
            </button>

            <span className="px-2 text-xs font-medium">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Sonraki sayfa"
              className={button}
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {selected && (
        <AdminDrawer
          title="Rezervasyon detayı"
          subtitle={selected.booking_code}
          busy={busy}
          onClose={() => setSelectedId(null)}
          footer={
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Rezervasyon durumu
                </span>
                <StatusBadge status={selected.status} />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  className={button}
                  disabled={busy || loading || selected.status === "pending"}
                  onClick={() => void changeStatus("pending")}
                >
                  Beklemeye al
                </button>

                <button
                  className="rounded-lg bg-slate-900 px-3 py-2.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-40"
                  disabled={busy || loading || selected.status === "confirmed"}
                  onClick={() => void changeStatus("confirmed")}
                >
                  Onayla
                </button>

                <button
                  className="rounded-lg border border-red-200 px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-40"
                  disabled={busy || loading || selected.status === "cancelled"}
                  onClick={() => void changeStatus("cancelled")}
                >
                  İptal et
                </button>
              </div>
            </div>
          }
        >
          <div className="space-y-5">

            {feedback}

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                  <User size={23} />
                </div>

                <div className="min-w-0">
                  <h3 className="break-words text-lg font-semibold text-slate-900">
                    {selected.full_name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {selected.adults} yetişkin · {selected.children} çocuk
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-3">
                  <Phone size={16} className="shrink-0 text-slate-400" />
                  <a
                    href={`tel:${selected.phone}`}
                    className="text-sm font-medium hover:underline"
                  >
                    {selected.phone || "—"}
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <Mail size={16} className="shrink-0 text-slate-400" />
                  <a
                    href={`mailto:${encodeURIComponent(selected.email)}`}
                    className="break-all text-sm font-medium hover:underline"
                  >
                    {selected.email || "—"}
                  </a>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="mb-4 flex items-center gap-2 font-semibold">
                <BedDouble size={18} />
                Konaklama bilgileri
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {[
                  ["Oda tipi", selected.room_name],
                  ["Konaklama", `${selected.nights} gece`],
                  ["Giriş tarihi", date(selected.check_in)],
                  ["Çıkış tarihi", date(selected.check_out)],
                  ["Yetişkin", selected.adults],
                  ["Çocuk", selected.children],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg bg-slate-50 p-3"
                  >
                    <div className="text-xs text-slate-500">
                      {label}
                    </div>
                    <div className="mt-1 font-semibold">
                      {value ?? "—"}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl bg-slate-900 p-5 text-white">
              <div className="text-xs text-slate-300">
                Toplam rezervasyon tutarı
              </div>
              <div className="mt-2 text-3xl font-semibold tracking-tight">
                {money(selected.total_price)}
              </div>
              <div className="mt-2 text-xs text-slate-400">
                {selected.nights} gecelik konaklama
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-semibold">Özel talep / Not</h3>
              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                {selected.special_request?.trim() || "Özel talep bulunmuyor."}
              </p>
            </section>

            <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-semibold">Kayıt bilgileri</h3>

              <div className="flex flex-wrap justify-between gap-2 text-xs">
                <span className="text-slate-500">Oluşturulma</span>
                <span>{dateTime(selected.created_at)}</span>
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-xs">
                <span className="text-slate-500">Son güncelleme</span>
                <span>{dateTime(selected.updated_at)}</span>
              </div>
            </section>

          </div>
        </AdminDrawer>
      )}
    </div>
  );
}
