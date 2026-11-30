import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Check,
  Inbox,
  Mail,
  MailOpen,
  Phone,
  Search,
  Trash2,
  User,
} from "lucide-react";

import {
  deleteAdminMessage,
  getAdminMessages,
  updateAdminMessageStatus,
  type AdminContactMessage,
  type AdminMessageCounts,
  type AdminMessageStatus,
} from "../../lib/api";

type FilterType =
  | "all"
  | "new"
  | "read";

const emptyCounts: AdminMessageCounts =
  {
    total: 0,
    new: 0,
    read: 0,
  };

function AdminMessages() {
  const [
    messages,
    setMessages,
  ] = useState<
    AdminContactMessage[]
  >([]);

  const [
    counts,
    setCounts,
  ] =
    useState<AdminMessageCounts>(
      emptyCounts
    );

  const [
    selectedMessage,
    setSelectedMessage,
  ] =
    useState<AdminContactMessage | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    actionLoading,
    setActionLoading,
  ] = useState(false);

  const [
    filter,
    setFilter,
  ] =
    useState<FilterType>(
      "all"
    );

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  /*
  |--------------------------------------------------------------------------
  | LOAD
  |--------------------------------------------------------------------------
  */

  async function loadMessages() {
    try {
      setLoading(true);
      setError("");

      const result =
        await getAdminMessages();

      setMessages(
        result.messages
      );

      setCounts(
        result.counts
      );

      setSelectedMessage(
        (current) => {
          if (!current) {
            return (
              result
                .messages[0] ||
              null
            );
          }

          return (
            result.messages.find(
              (item) =>
                item.id ===
                current.id
            ) ||
            result
              .messages[0] ||
            null
          );
        }
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Mesajlar yüklenemedi."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMessages();
  }, []);

  /*
  |--------------------------------------------------------------------------
  | FILTER
  |--------------------------------------------------------------------------
  */

  const filteredMessages =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLocaleLowerCase(
            "tr-TR"
          );

      return messages.filter(
        (message) => {
          const matchesFilter =
            filter ===
              "all" ||
            message.status ===
              filter;

          if (!matchesFilter) {
            return false;
          }

          if (!query) {
            return true;
          }

          const searchable =
            [
              message.full_name,
              message.email,
              message.phone ||
                "",
              message.subject,
              message.message,
            ]
              .join(" ")
              .toLocaleLowerCase(
                "tr-TR"
              );

          return searchable.includes(
            query
          );
        }
      );
    }, [
      messages,
      filter,
      search,
    ]);

  /*
  |--------------------------------------------------------------------------
  | COUNTS
  |--------------------------------------------------------------------------
  */

  function recalculateCounts(
    items: AdminContactMessage[]
  ) {
    const newCount =
      items.filter(
        (item) =>
          item.status ===
          "new"
      ).length;

    setCounts({
      total:
        items.length,
      new: newCount,
      read:
        items.length -
        newCount,
    });
  }

  /*
  |--------------------------------------------------------------------------
  | SELECT
  |--------------------------------------------------------------------------
  */

  async function selectMessage(
    message: AdminContactMessage
  ) {
    setError("");
    setSuccess("");

    setSelectedMessage(
      message
    );

    /*
     * Mesaj ilk kez açılıyorsa
     * otomatik okundu yap.
     */
    if (
      message.status ===
      "new"
    ) {
      try {
        const updated =
          await updateAdminMessageStatus(
            message.id,
            "read"
          );

        setMessages(
          (current) => {
            const next =
              current.map(
                (item) =>
                  item.id ===
                  updated.id
                    ? updated
                    : item
              );

            recalculateCounts(
              next
            );

            return next;
          }
        );

        setSelectedMessage(
          updated
        );
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Mesaj durumu değiştirilemedi."
        );
      }
    }
  }

  /*
  |--------------------------------------------------------------------------
  | STATUS
  |--------------------------------------------------------------------------
  */

  async function changeStatus(
    status:
      AdminMessageStatus
  ) {
    if (
      !selectedMessage ||
      actionLoading
    ) {
      return;
    }

    try {
      setActionLoading(
        true
      );

      setError("");
      setSuccess("");

      const updated =
        await updateAdminMessageStatus(
          selectedMessage.id,
          status
        );

      setMessages(
        (current) => {
          const next =
            current.map(
              (item) =>
                item.id ===
                updated.id
                  ? updated
                  : item
            );

          recalculateCounts(
            next
          );

          return next;
        }
      );

      setSelectedMessage(
        updated
      );

      setSuccess(
        status === "read"
          ? "Mesaj okundu olarak işaretlendi."
          : "Mesaj yeni olarak işaretlendi."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Mesaj durumu değiştirilemedi."
      );
    } finally {
      setActionLoading(
        false
      );
    }
  }

  /*
  |--------------------------------------------------------------------------
  | DELETE
  |--------------------------------------------------------------------------
  */

  async function handleDelete() {
    if (
      !selectedMessage ||
      actionLoading
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        `"${selectedMessage.subject}" başlıklı mesajı silmek istediğinize emin misiniz?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(
        true
      );

      setError("");
      setSuccess("");

      const deletedId =
        selectedMessage.id;

      const message =
        await deleteAdminMessage(
          deletedId
        );

      const next =
        messages.filter(
          (item) =>
            item.id !==
            deletedId
        );

      setMessages(next);

      recalculateCounts(
        next
      );

      setSelectedMessage(
        next[0] || null
      );

      setSuccess(
        message
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Mesaj silinemedi."
      );
    } finally {
      setActionLoading(
        false
      );
    }
  }

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-black/10 border-t-[#b4915c]" />

          <p className="mt-5 text-[9px] font-semibold tracking-[0.2em] text-black/35">
            MESAJLAR
            YÜKLENİYOR
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}
      <div className="mb-9 flex flex-col justify-between gap-7 xl:flex-row xl:items-end">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[#a17d4c]" />

            <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
              İLETİŞİM
              MERKEZİ
            </span>
          </div>

          <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">
            Gelen
            <span className="italic text-[#9d7b4e]">
              {" "}
              mesajlar.
            </span>
          </h1>

          <p className="mt-5 max-w-[650px] text-sm leading-7 text-[#77736b]">
            Web sitesinin
            iletişim formundan
            gelen misafir
            mesajlarını buradan
            yönetin.
          </p>
        </div>

        {/* COUNTS */}
        <div className="grid grid-cols-3 overflow-hidden border border-black/[0.07] bg-white">
          <Counter
            label="TOPLAM"
            value={
              counts.total
            }
          />

          <Counter
            label="YENİ"
            value={
              counts.new
            }
            accent
          />

          <Counter
            label="OKUNDU"
            value={
              counts.read
            }
          />
        </div>
      </div>

      {/* STATUS */}
      {error && (
        <div className="mb-5 border-l-2 border-red-700 bg-red-50 px-5 py-4">
          <p className="text-xs text-red-800">
            {error}
          </p>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center gap-3 border-l-2 border-green-700 bg-green-50 px-5 py-4">
          <Check
            size={16}
            className="text-green-700"
          />

          <p className="text-xs text-green-800">
            {success}
          </p>
        </div>
      )}

      {/* TOOLBAR */}
      <div className="mb-5 flex flex-col gap-4 border border-black/[0.07] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <FilterButton
            active={
              filter ===
              "all"
            }
            onClick={() =>
              setFilter(
                "all"
              )
            }
          >
            TÜMÜ
          </FilterButton>

          <FilterButton
            active={
              filter ===
              "new"
            }
            onClick={() =>
              setFilter(
                "new"
              )
            }
          >
            YENİ
          </FilterButton>

          <FilterButton
            active={
              filter ===
              "read"
            }
            onClick={() =>
              setFilter(
                "read"
              )
            }
          >
            OKUNDU
          </FilterButton>
        </div>

        <div className="relative w-full lg:w-[320px]">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30"
          />

          <input
            type="search"
            value={search}
            onChange={(
              event
            ) =>
              setSearch(
                event.target
                  .value
              )
            }
            placeholder="Mesajlarda ara..."
            className="h-12 w-full border border-black/10 bg-[#f7f4ee] pl-11 pr-4 text-xs text-[#222] outline-none transition focus:border-[#b4915c]"
          />
        </div>
      </div>

      {/* MAIN */}
      <div className="grid min-h-[650px] overflow-hidden border border-black/[0.07] bg-white xl:grid-cols-[390px_1fr]">

        {/* LIST */}
        <aside className="border-b border-black/[0.07] xl:border-b-0 xl:border-r">
          <div className="border-b border-black/[0.07] px-5 py-4">
            <p className="text-[8px] font-semibold tracking-[0.2em] text-black/35">
              {
                filteredMessages.length
              }{" "}
              MESAJ
            </p>
          </div>

          <div className="max-h-[650px] overflow-y-auto">
            {filteredMessages.length >
            0 ? (
              filteredMessages.map(
                (
                  message
                ) => (
                  <MessageListItem
                    key={
                      message.id
                    }
                    message={
                      message
                    }
                    selected={
                      selectedMessage
                        ?.id ===
                      message.id
                    }
                    onClick={() =>
                      selectMessage(
                        message
                      )
                    }
                  />
                )
              )
            ) : (
              <div className="px-8 py-20 text-center">
                <Inbox
                  size={30}
                  className="mx-auto text-black/20"
                />

                <p className="font-display mt-5 text-2xl text-[#333]">
                  Mesaj
                  bulunamadı.
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* DETAIL */}
        <main>
          {selectedMessage ? (
            <MessageDetail
              message={
                selectedMessage
              }
              loading={
                actionLoading
              }
              onStatus={
                changeStatus
              }
              onDelete={
                handleDelete
              }
            />
          ) : (
            <div className="flex min-h-[650px] items-center justify-center p-8 text-center">
              <div>
                <Mail
                  size={34}
                  className="mx-auto text-[#b4915c]"
                />

                <h2 className="font-display mt-6 text-4xl text-[#222]">
                  Bir mesaj
                  seçin.
                </h2>

                <p className="mt-4 text-sm text-black/40">
                  Detayları
                  görüntülemek
                  için soldaki
                  mesajlardan
                  birini seçin.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| COUNTER
|--------------------------------------------------------------------------
*/

function Counter({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div className="min-w-[92px] border-r border-black/[0.07] px-5 py-4 last:border-r-0">
      <p
        className={`text-[8px] font-semibold tracking-[0.18em] ${
          accent
            ? "text-[#9d7b4e]"
            : "text-black/30"
        }`}
      >
        {label}
      </p>

      <p className="font-display mt-1 text-3xl leading-none text-[#222]">
        {value}
      </p>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| FILTER
|--------------------------------------------------------------------------
*/

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children:
    React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-10 px-5 text-[8px] font-semibold tracking-[0.16em] transition ${
        active
          ? "bg-[#1b1c19] text-white"
          : "bg-[#f3efe7] text-black/45 hover:text-[#222]"
      }`}
    >
      {children}
    </button>
  );
}

/*
|--------------------------------------------------------------------------
| MESSAGE ITEM
|--------------------------------------------------------------------------
*/

function MessageListItem({
  message,
  selected,
  onClick,
}: {
  message:
    AdminContactMessage;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative w-full border-b border-black/[0.06] px-6 py-5 text-left transition ${
        selected
          ? "bg-[#1b1c19] text-white"
          : "bg-white text-[#222] hover:bg-[#f5f1e9]"
      }`}
    >
      {message.status ===
        "new" && (
        <span className="absolute left-0 top-0 h-full w-[3px] bg-[#b4915c]" />
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {message.status ===
            "new" ? (
              <Mail
                size={14}
                className="shrink-0 text-[#b4915c]"
              />
            ) : (
              <MailOpen
                size={14}
                className={
                  selected
                    ? "text-white/35"
                    : "text-black/25"
                }
              />
            )}

            <p className="truncate text-[12px] font-semibold">
              {
                message.full_name
              }
            </p>
          </div>

          <p
            className={`mt-3 truncate text-[11px] ${
              selected
                ? "text-white/65"
                : "text-black/60"
            }`}
          >
            {
              message.subject
            }
          </p>

          <p
            className={`mt-2 line-clamp-2 text-[10px] leading-5 ${
              selected
                ? "text-white/30"
                : "text-black/35"
            }`}
          >
            {
              message.message
            }
          </p>
        </div>

        {message.status ===
          "new" && (
          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#b4915c]" />
        )}
      </div>

      <p
        className={`mt-4 text-[8px] tracking-[0.1em] ${
          selected
            ? "text-white/25"
            : "text-black/25"
        }`}
      >
        {formatDate(
          message.created_at
        )}
      </p>
    </button>
  );
}

/*
|--------------------------------------------------------------------------
| DETAIL
|--------------------------------------------------------------------------
*/

function MessageDetail({
  message,
  loading,
  onStatus,
  onDelete,
}: {
  message:
    AdminContactMessage;
  loading: boolean;
  onStatus: (
    status:
      AdminMessageStatus
  ) => void;
  onDelete: () => void;
}) {
  return (
    <div className="min-h-[650px]">
      {/* DETAIL HEADER */}
      <div className="border-b border-black/[0.07] px-7 py-7 sm:px-10">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span
                className={`h-2 w-2 rounded-full ${
                  message.status ===
                  "new"
                    ? "bg-[#b4915c]"
                    : "bg-green-600"
                }`}
              />

              <span className="text-[8px] font-semibold tracking-[0.18em] text-black/35">
                {message.status ===
                "new"
                  ? "YENİ MESAJ"
                  : "OKUNDU"}
              </span>
            </div>

            <h2 className="font-display max-w-[800px] text-[36px] leading-[1.05] text-[#222] sm:text-[45px]">
              {
                message.subject
              }
            </h2>

            <p className="mt-4 text-[10px] tracking-[0.1em] text-black/35">
              {formatDateLong(
                message.created_at
              )}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() =>
                onStatus(
                  message.status ===
                    "new"
                    ? "read"
                    : "new"
                )
              }
              className="flex h-11 items-center gap-3 border border-black/10 px-4 text-[8px] font-semibold tracking-[0.14em] text-black/55 transition hover:border-[#b4915c] hover:text-[#9d7b4e] disabled:opacity-50"
            >
              {message.status ===
              "new" ? (
                <MailOpen
                  size={15}
                />
              ) : (
                <Mail
                  size={15}
                />
              )}

              {message.status ===
              "new"
                ? "OKUNDU YAP"
                : "YENİ YAP"}
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={
                onDelete
              }
              className="flex h-11 items-center gap-3 border border-red-900/15 px-4 text-[8px] font-semibold tracking-[0.14em] text-red-800 transition hover:bg-red-800 hover:text-white disabled:opacity-50"
            >
              <Trash2
                size={15}
              />

              SİL
            </button>
          </div>
        </div>
      </div>

      {/* PERSON */}
      <div className="grid border-b border-black/[0.07] md:grid-cols-3">
        <ContactInfo
          icon={
            <User
              size={17}
            />
          }
          label="GÖNDEREN"
          value={
            message.full_name
          }
        />

        <ContactInfo
          icon={
            <Mail
              size={17}
            />
          }
          label="E-POSTA"
          value={
            message.email
          }
          href={`mailto:${message.email}`}
        />

        <ContactInfo
          icon={
            <Phone
              size={17}
            />
          }
          label="TELEFON"
          value={
            message.phone ||
            "Belirtilmedi"
          }
          href={
            message.phone
              ? `tel:${message.phone}`
              : undefined
          }
        />
      </div>

      {/* MESSAGE BODY */}
      <div className="px-7 py-9 sm:px-10 sm:py-12">
        <p className="text-[8px] font-semibold tracking-[0.22em] text-[#9d7b4e]">
          MESAJ İÇERİĞİ
        </p>

        <div className="mt-7 max-w-[900px] whitespace-pre-wrap text-[14px] leading-8 text-[#55514a]">
          {
            message.message
          }
        </div>
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| CONTACT INFO
|--------------------------------------------------------------------------
*/

function ContactInfo({
  icon,
  label,
  value,
  href,
}: {
  icon:
    React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <div className="text-[#9d7b4e]">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-[8px] font-semibold tracking-[0.18em] text-black/30">
          {label}
        </p>

        <p className="mt-2 break-words text-xs text-[#333]">
          {value}
        </p>
      </div>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className="flex gap-4 border-b border-black/[0.06] px-7 py-6 transition hover:bg-[#f5f1e9] md:border-b-0 md:border-r md:last:border-r-0 sm:px-10"
      >
        {content}
      </a>
    );
  }

  return (
    <div className="flex gap-4 border-b border-black/[0.06] px-7 py-6 md:border-b-0 md:border-r md:last:border-r-0 sm:px-10">
      {content}
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| DATE
|--------------------------------------------------------------------------
*/

function formatDate(
  value: string
) {
  return new Date(
    value
  ).toLocaleString(
    "tr-TR",
    {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute:
        "2-digit",
    }
  );
}

function formatDateLong(
  value: string
) {
  return new Date(
    value
  ).toLocaleString(
    "tr-TR",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute:
        "2-digit",
    }
  );
}

export default AdminMessages;