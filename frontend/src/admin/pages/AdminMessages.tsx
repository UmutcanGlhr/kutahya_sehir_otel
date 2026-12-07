import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Mail,
  MailOpen,
  Inbox,
  Search,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Trash2,
  Reply,
  User,
} from "lucide-react";

import AdminDrawer from "../components/AdminDrawer";

import {
  getAdminMessages,
  updateAdminMessageStatus,
  deleteAdminMessage,
  type AdminContactMessage,
  type AdminMessageStatus,
} from "../../lib/api";

type Filter = "all" | AdminMessageStatus;

const filters: Filter[] = ["all", "new", "read"];

const labels: Record<Filter, string> = {
  all: "Tümü",
  new: "Yeni",
  read: "Okundu",
};

const button =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

function dateTime(value: string) {
  const d = new Date(value);

  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("tr-TR", {
        timeZone: "Europe/Istanbul",
      });
}

function errorText(e: unknown) {
  return e instanceof Error
    ? e.message
    : "İşlem başarısız oldu.";
}

export default function AdminMessages() {
  const [rows, setRows] = useState<AdminContactMessage[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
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
      const result = await getAdminMessages();
      setRows(result.messages);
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
  }, [filter, search, pageSize]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      new: rows.filter(r => r.status === "new").length,
      read: rows.filter(r => r.status === "read").length,
    }),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("tr-TR");

    return rows.filter(
      r =>
        (filter === "all" || r.status === filter) &&
        [
          r.full_name,
          r.email,
          r.phone,
          r.subject,
          r.message,
        ].some(v =>
          String(v ?? "")
            .toLocaleLowerCase("tr-TR")
            .includes(q)
        )
    );
  }, [rows, filter, search]);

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

  function openMessage(id: number) {
    setSelectedId(id);
    setError("");
    setSuccess("");
  }

  async function changeStatus(status: AdminMessageStatus) {
    if (
      !selected ||
      busy ||
      loading ||
      selected.status === status
    ) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await updateAdminMessageStatus(selected.id, status);

      setRows(old =>
        old.map(r =>
          r.id === selected.id ? { ...r, status } : r
        )
      );

      setSuccess(
        status === "read"
          ? "Mesaj okundu olarak işaretlendi."
          : "Mesaj yeni olarak işaretlendi."
      );

      await load();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (
      !selected ||
      busy ||
      loading ||
      !window.confirm("Bu mesaj kalıcı olarak silinsin mi?")
    ) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await deleteAdminMessage(selected.id);

      setRows(old =>
        old.filter(r => r.id !== selected.id)
      );

      setSelectedId(null);
      setSuccess("Mesaj silindi.");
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
      title: "Toplam mesaj",
      icon: Inbox,
      color: "bg-slate-100 text-slate-700",
    },
    {
      key: "new" as const,
      title: "Yeni mesajlar",
      icon: Mail,
      color: "bg-blue-50 text-blue-700",
    },
    {
      key: "read" as const,
      title: "Okunan mesajlar",
      icon: MailOpen,
      color: "bg-emerald-50 text-emerald-700",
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Mesajlar
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Misafirlerinizden gelen mesajları görüntüleyin ve yönetin.
          </p>
        </div>

        <button
          className={button}
          disabled={busy || loading}
          onClick={() => {
            setSuccess("");
            void load();
          }}
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Yenile
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <button
              key={stat.key}
              type="button"
              aria-pressed={filter === stat.key}
              disabled={busy}
              onClick={() => setFilter(stat.key)}
              className={`rounded-xl border bg-white p-4 text-left transition hover:shadow-sm ${
                filter === stat.key
                  ? "border-slate-500 ring-1 ring-slate-500"
                  : "border-slate-200"
              }`}
            >
              <div className={`inline-flex rounded-lg p-2.5 ${stat.color}`}>
                <Icon size={19} />
              </div>

              <div className="mt-3 text-3xl font-semibold">
                {loading && !rows.length ? "—" : counts[stat.key]}
              </div>

              <div className="mt-1 text-xs text-slate-500">
                {stat.title}
              </div>
            </button>
          );
        })}
      </div>

      {!selected && feedback}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">

          <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
            {filters.map(f => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                disabled={busy}
                className={`rounded-md px-4 py-2 text-xs font-medium ${
                  filter === f
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500"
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
              aria-label="Mesaj ara"
              placeholder="Gönderen, konu veya e-posta..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-slate-500"
            />
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {loading ? (
            <div className="p-12 text-center text-slate-500">
              Mesajlar yükleniyor...
            </div>
          ) : visibleRows.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              Mesaj bulunamadı.
            </div>
          ) : (
            visibleRows.map(r => (
              <button
                key={r.id}
                type="button"
                disabled={busy}
                onClick={() => openMessage(r.id)}
                className={`flex w-full items-start gap-4 p-4 text-left transition hover:bg-slate-50 sm:p-5 ${
                  r.status === "new" ? "bg-blue-50/40" : ""
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  r.status === "new"
                    ? "bg-blue-100 text-blue-700"
                    : "bg-slate-100 text-slate-500"
                }`}>
                  {r.status === "new" ? <Mail size={18} /> : <MailOpen size={18} />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {r.full_name}
                    </span>

                    {r.status === "new" && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                        Yeni
                      </span>
                    )}
                  </div>

                  <div className="mt-1 truncate font-medium">
                    {r.subject || "Konu belirtilmedi"}
                  </div>

                  <p className="mt-1 truncate text-xs text-slate-500">
                    {r.message}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {dateTime(r.created_at)}
                  </p>
                </div>

                <ChevronRight
                  size={18}
                  className="mt-3 shrink-0 text-slate-400"
                />
              </button>
            ))
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4">
          <span className="text-xs text-slate-500">
            {filtered.length} mesaj
          </span>

          <div className="flex items-center gap-2">
            <select
              aria-label="Sayfa başına mesaj"
              value={pageSize}
              onChange={e => setPageSize(Number(e.target.value))}
              className="rounded-lg border border-slate-200 px-2 py-2 text-xs"
            >
              <option value={10}>10 kayıt</option>
              <option value={25}>25 kayıt</option>
              <option value={50}>50 kayıt</option>
            </select>

            <button
              aria-label="Önceki sayfa"
              className={button}
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              <ChevronLeft size={16} />
            </button>

            <span className="text-xs">
              {currentPage} / {totalPages}
            </span>

            <button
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
          title="Mesaj detayı"
          subtitle={dateTime(selected.created_at)}
          busy={busy}
          onClose={() => setSelectedId(null)}
          footer={
            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
              >
                <Reply size={16} />
                Yanıtla
              </a>

              <button
                className={button}
                disabled={busy || loading}
                onClick={() =>
                  void changeStatus(
                    selected.status === "new" ? "read" : "new"
                  )
                }
              >
                {selected.status === "new"
                  ? "Okundu işaretle"
                  : "Okunmadı işaretle"}
              </button>

              <button
                aria-label="Mesajı sil"
                className="inline-flex items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50 disabled:opacity-40"
                disabled={busy || loading}
                onClick={() => void remove()}
              >
                <Trash2 size={17} />
              </button>
            </div>
          }
        >
          <div className="space-y-5">

            {feedback}

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100">
                  <User size={22} className="text-slate-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="break-words text-base font-semibold">
                    {selected.full_name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {labels[selected.status]}
                  </p>
                </div>
              </div>

              <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                <div>
                  <dt className="text-xs text-slate-500">E-posta</dt>
                  <dd className="mt-1 break-all font-medium">
                    {selected.email || "—"}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-slate-500">Telefon</dt>
                  <dd className="mt-1 font-medium">
                    {selected.phone || "—"}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-medium text-slate-400">
                MESAJ KONUSU
              </p>

              <h3 className="mt-2 break-words text-lg font-semibold text-slate-900">
                {selected.subject || "Konu belirtilmedi"}
              </h3>

              <div className="my-5 border-t border-slate-100" />

              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                {selected.message}
              </p>
            </section>
          </div>
        </AdminDrawer>
      )}
    </div>
  );
}
