import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  BedDouble,
  Calendar,
  Check,
  Clock,
  Mail,
  Phone,
  RefreshCw,
  Search,
  User,
  X,
} from "lucide-react";

import {
  getAdminBooking,
  getAdminBookings,
  updateAdminBookingStatus,
  type AdminBooking,
  type AdminBookingCounts,
  type AdminBookingStatus,
} from "../../lib/api";

type FilterValue =
  | "all"
  | AdminBookingStatus;

const emptyCounts: AdminBookingCounts = {
  total: 0,
  pending: 0,
  confirmed: 0,
  cancelled: 0,
};

function AdminBookings() {
  const [
    bookings,
    setBookings,
  ] = useState<AdminBooking[]>([]);

  const [
    counts,
    setCounts,
  ] =
    useState<AdminBookingCounts>(
      emptyCounts
    );

  const [
    filter,
    setFilter,
  ] =
    useState<FilterValue>("all");

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    selectedId,
    setSelectedId,
  ] =
    useState<number | null>(
      null
    );

  const [
    selectedBooking,
    setSelectedBooking,
  ] =
    useState<AdminBooking | null>(
      null
    );

  const [
    detailLoading,
    setDetailLoading,
  ] =
    useState(false);

  const [
    busy,
    setBusy,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  async function loadDetail(
    bookingId: number
  ) {
    try {
      setDetailLoading(
        true
      );

      const booking =
        await getAdminBooking(
          bookingId
        );

      setSelectedBooking(
        booking
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Rezervasyon detayı alınamadı."
      );
    } finally {
      setDetailLoading(
        false
      );
    }
  }

  async function loadBookings(
    nextFilter:
      FilterValue = filter
  ) {
    try {
      setLoading(true);
      setError("");

      const result =
        await getAdminBookings(
          nextFilter
        );

      setBookings(
        result.bookings
      );

      setCounts(
        result.counts
      );

      if (
        result.bookings.length ===
        0
      ) {
        setSelectedId(null);
        setSelectedBooking(
          null
        );
        return;
      }

      const selectedStillExists =
        selectedId !== null &&
        result.bookings.some(
          (booking) =>
            booking.id ===
            selectedId
        );

      const nextSelectedId =
        selectedStillExists
          ? selectedId
          : result.bookings[0]
              .id;

      setSelectedId(
        nextSelectedId
      );

      if (nextSelectedId) {
        await loadDetail(
          nextSelectedId
        );
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Rezervasyonlar alınamadı."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBookings(
      filter
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleSelect(
    bookingId: number
  ) {
    setSelectedId(
      bookingId
    );

    setSuccess("");
    setError("");

    await loadDetail(
      bookingId
    );
  }

  async function handleStatus(
    status:
      AdminBookingStatus
  ) {
    if (
      !selectedBooking ||
      busy ||
      selectedBooking.status ===
        status
    ) {
      return;
    }

    try {
      setBusy(true);
      setError("");
      setSuccess("");

      const updated =
        await updateAdminBookingStatus(
          selectedBooking.id,
          status
        );

      setSelectedBooking(
        updated
      );

      setSuccess(
        status ===
          "confirmed"
          ? "Rezervasyon onaylandı."
          : status ===
            "cancelled"
          ? "Rezervasyon iptal edildi. Oda tekrar müsait hale geldi."
          : "Rezervasyon onay bekliyor durumuna alındı."
      );

      const refreshed =
        await getAdminBookings(
          filter
        );

      setBookings(
        refreshed.bookings
      );

      setCounts(
        refreshed.counts
      );

      if (
        filter !== "all" &&
        updated.status !==
          filter
      ) {
        const next =
          refreshed.bookings[0];

        if (next) {
          setSelectedId(
            next.id
          );

          await loadDetail(
            next.id
          );
        } else {
          setSelectedId(
            null
          );

          setSelectedBooking(
            null
          );
        }
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Rezervasyon durumu değiştirilemedi."
      );
    } finally {
      setBusy(false);
    }
  }

  const visibleBookings =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLocaleLowerCase(
            "tr-TR"
          );

      return [...bookings]
        .filter((booking) => {
          if (!query) {
            return true;
          }

          const searchable =
            [
              booking.booking_code,
              booking.full_name,
              booking.phone,
              booking.email,
              booking.room_name,
            ]
              .filter(Boolean)
              .join(" ")
              .toLocaleLowerCase(
                "tr-TR"
              );

          return searchable.includes(
            query
          );
        })
        .sort(
          (
            first,
            second
          ) =>
            new Date(
              second.created_at
            ).getTime() -
            new Date(
              first.created_at
            ).getTime()
        );
    }, [
      bookings,
      search,
    ]);

  return (
    <div className="pb-12">
      {/* HEADER */}
      <div className="mb-8 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[#a17d4c]" />

            <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
              REZERVASYON YÖNETİMİ
            </span>
          </div>

          <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">
            Rezervasyonları
            <span className="italic text-[#9d7b4e]">
              {" "}
              yönetin.
            </span>
          </h1>

          <p className="mt-5 max-w-[720px] text-sm leading-7 text-[#77736b]">
            Gelen talepleri inceleyin,
            rezervasyonu onaylayın veya
            iptal edin. İptal edilen
            rezervasyonun odası ilgili
            tarihlerde otomatik olarak
            tekrar müsait olur.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            void loadBookings(
              filter
            )
          }
          disabled={loading}
          className="flex h-12 items-center justify-center gap-3 border border-black/10 bg-white px-5 text-[8px] font-semibold tracking-[0.15em] text-[#222] transition hover:border-[#b4915c] hover:text-[#9d7b4e] disabled:opacity-50"
        >
          <RefreshCw
            size={14}
          />
          YENİLE
        </button>
      </div>

      {/* STATS / FILTERS */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <FilterCard
          label="TÜM REZERVASYONLAR"
          value={counts.total}
          active={
            filter === "all"
          }
          onClick={() =>
            setFilter("all")
          }
        />

        <FilterCard
          label="ONAY BEKLİYOR"
          value={
            counts.pending
          }
          active={
            filter ===
            "pending"
          }
          onClick={() =>
            setFilter(
              "pending"
            )
          }
        />

        <FilterCard
          label="ONAYLANDI"
          value={
            counts.confirmed
          }
          active={
            filter ===
            "confirmed"
          }
          onClick={() =>
            setFilter(
              "confirmed"
            )
          }
        />

        <FilterCard
          label="İPTAL EDİLDİ"
          value={
            counts.cancelled
          }
          active={
            filter ===
            "cancelled"
          }
          onClick={() =>
            setFilter(
              "cancelled"
            )
          }
        />
      </div>

      {error && (
        <div className="mb-5 border-l-2 border-red-700 bg-red-50 px-5 py-4 text-xs text-red-800">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 border-l-2 border-[#8b744e] bg-[#f4eee4] px-5 py-4 text-xs text-[#675336]">
          {success}
        </div>
      )}

      {/* MAIN */}
      <div className="grid gap-5 xl:grid-cols-[390px_minmax(0,1fr)]">
        {/* LIST */}
        <section className="overflow-hidden border border-black/[0.07] bg-white">
          <div className="border-b border-black/[0.07] bg-[#f7f3ec] p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                  REZERVASYONLAR
                </p>

                <p className="font-display mt-1 text-[25px] leading-none text-[#222]">
                  {
                    visibleBookings.length
                  }{" "}
                  kayıt
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.07] bg-white text-black/35">
                <BedDouble
                  size={15}
                />
              </div>
            </div>

            <div className="relative mt-5">
              <Search
                size={14}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-black/30"
              />

              <input
                type="text"
                value={search}
                onChange={(
                  event
                ) =>
                  setSearch(
                    event.target
                      .value
                  )
                }
                placeholder="İsim, kod, telefon veya oda ara..."
                className="h-11 w-full border border-black/[0.08] bg-white pl-10 pr-4 text-[11px] text-[#333] outline-none transition placeholder:text-black/25 focus:border-[#b4915c]"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[480px] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-black/10 border-t-[#b4915c]" />

                <p className="mt-5 text-[8px] font-semibold tracking-[0.18em] text-black/35">
                  YÜKLENİYOR
                </p>
              </div>
            </div>
          ) : visibleBookings.length ===
            0 ? (
            <div className="flex min-h-[480px] items-center justify-center p-8 text-center">
              <div>
                <BedDouble
                  size={28}
                  className="mx-auto text-[#b4915c]"
                />

                <p className="font-display mt-5 text-3xl text-[#222]">
                  Kayıt bulunamadı.
                </p>

                <p className="mt-3 text-xs leading-6 text-black/40">
                  Bu filtre veya arama
                  için rezervasyon yok.
                </p>
              </div>
            </div>
          ) : (
            <div className="max-h-[690px] overflow-y-auto">
              {visibleBookings.map(
                (booking) => {
                  const active =
                    selectedId ===
                    booking.id;

                  return (
                    <button
                      key={
                        booking.id
                      }
                      type="button"
                      onClick={() =>
                        void handleSelect(
                          booking.id
                        )
                      }
                      className={`w-full border-b border-black/[0.06] p-5 text-left transition ${
                        active
                          ? "bg-[#1d1e1b] text-white"
                          : "bg-white text-[#222] hover:bg-[#faf8f4]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <StatusBadge
                            status={
                              booking.status
                            }
                            dark={
                              active
                            }
                          />

                          <p className="font-display mt-3 truncate text-[27px] leading-none">
                            {
                              booking.full_name
                            }
                          </p>
                        </div>

                        <span
                          className={`shrink-0 text-[8px] font-semibold tracking-[0.12em] ${
                            active
                              ? "text-[#d8bd92]"
                              : "text-[#9d7b4e]"
                          }`}
                        >
                          {
                            booking.booking_code
                          }
                        </span>
                      </div>

                      <div
                        className={`mt-4 space-y-2 border-t pt-4 text-[10px] ${
                          active
                            ? "border-white/10 text-white/50"
                            : "border-black/[0.06] text-black/45"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="truncate">
                            {booking.room_name ||
                              "Oda"}
                          </span>

                          <span className="shrink-0">
                            {
                              booking.nights
                            }{" "}
                            gece
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span>
                            {
                              formatDateShort(
                                booking.check_in
                              )
                            }
                          </span>

                          <span className="opacity-45">
                            →
                          </span>

                          <span>
                            {
                              formatDateShort(
                                booking.check_out
                              )
                            }
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          )}
        </section>

        {/* DETAIL */}
        <section className="min-w-0 overflow-hidden border border-black/[0.07] bg-white">
          {!selectedId ? (
            <div className="flex min-h-[690px] items-center justify-center p-10 text-center">
              <div>
                <Calendar
                  size={30}
                  className="mx-auto text-[#b4915c]"
                />

                <p className="font-display mt-5 text-3xl text-[#222]">
                  Rezervasyon seçin.
                </p>

                <p className="mt-3 text-xs text-black/40">
                  Detayları görüntülemek
                  için soldaki listeden
                  bir kayıt seçin.
                </p>
              </div>
            </div>
          ) : detailLoading ||
            !selectedBooking ? (
            <div className="flex min-h-[690px] items-center justify-center">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-black/10 border-t-[#b4915c]" />
            </div>
          ) : (
            <BookingDetail
              booking={
                selectedBooking
              }
              busy={busy}
              onStatus={
                handleStatus
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}

function BookingDetail({
  booking,
  busy,
  onStatus,
}: {
  booking: AdminBooking;
  busy: boolean;
  onStatus: (
    status:
      AdminBookingStatus
  ) => void;
}) {
  return (
    <div>
      {/* DETAIL HEADER */}
      <div className="bg-[#1d1e1b] p-6 text-white sm:p-8">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <StatusBadge
              status={
                booking.status
              }
              dark
            />

            <p className="mt-5 text-[8px] font-semibold tracking-[0.22em] text-[#c5a36d]">
              {
                booking.booking_code
              }
            </p>

            <h2 className="font-display mt-3 break-words text-[42px] leading-none sm:text-[54px]">
              {
                booking.full_name
              }
            </h2>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-white/45">
              <span>
                {booking.room_name ||
                  "Oda"}
              </span>

              <span className="h-1 w-1 rounded-full bg-white/20" />

              <span>
                {
                  booking.nights
                }{" "}
                gece
              </span>

              <span className="h-1 w-1 rounded-full bg-white/20" />

              <span>
                {
                  booking.adults +
                  booking.children
                }{" "}
                misafir
              </span>
            </div>
          </div>

          <div className="shrink-0 lg:text-right">
            <p className="text-[8px] tracking-[0.18em] text-white/35">
              TOPLAM TUTAR
            </p>

            <p className="font-display mt-2 text-[42px] leading-none text-[#d8bd92]">
              {formatPrice(
                booking.total_price
              )}{" "}
              ₺
            </p>

            <p className="mt-2 text-[9px] text-white/30">
              {
                booking.nights
              }{" "}
              gecelik konaklama
            </p>
          </div>
        </div>
      </div>

      {/* STATUS ACTIONS */}
      <div className="border-b border-black/[0.07] bg-[#faf8f4] p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatusButton
            label="BEKLEMEYE AL"
            icon={
              <Clock
                size={15}
              />
            }
            active={
              booking.status ===
              "pending"
            }
            disabled={busy}
            onClick={() =>
              onStatus(
                "pending"
              )
            }
          />

          <StatusButton
            label="ONAYLA"
            icon={
              <Check
                size={15}
              />
            }
            active={
              booking.status ===
              "confirmed"
            }
            disabled={busy}
            onClick={() =>
              onStatus(
                "confirmed"
              )
            }
          />

          <StatusButton
            label="İPTAL ET"
            icon={
              <X size={15} />
            }
            active={
              booking.status ===
              "cancelled"
            }
            disabled={busy}
            onClick={() =>
              onStatus(
                "cancelled"
              )
            }
          />
        </div>
      </div>

      <div className="p-6 sm:p-8">
        {/* PRIMARY INFO */}
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard
            icon={
              <User
                size={17}
              />
            }
            label="MİSAFİR"
            value={
              booking.full_name
            }
          />

          <InfoCard
            icon={
              <Phone
                size={17}
              />
            }
            label="TELEFON"
            value={
              booking.phone
            }
            href={`tel:${booking.phone}`}
          />

          <InfoCard
            icon={
              <Mail
                size={17}
              />
            }
            label="E-POSTA"
            value={
              booking.email
            }
            href={`mailto:${booking.email}`}
          />
        </div>

        {/* STAY + PAYMENT */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="border border-black/[0.07] bg-[#f6f2ea] p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <BedDouble
                size={18}
                className="text-[#9d7b4e]"
              />

              <p className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                KONAKLAMA DETAYI
              </p>
            </div>

            <h3 className="font-display mt-5 text-[34px] leading-none text-[#222]">
              {booking.room_name ||
                "Oda"}
            </h3>

            <div className="mt-6 divide-y divide-black/[0.07] border-t border-black/[0.07]">
              <DetailRow
                label="Giriş"
                value={
                  formatDate(
                    booking.check_in
                  )
                }
              />

              <DetailRow
                label="Çıkış"
                value={
                  formatDate(
                    booking.check_out
                  )
                }
              />

              <DetailRow
                label="Gece"
                value={`${booking.nights}`}
              />

              <DetailRow
                label="Yetişkin"
                value={`${booking.adults}`}
              />

              <DetailRow
                label="Çocuk"
                value={`${booking.children}`}
              />
            </div>
          </div>

          <div className="bg-[#1d1e1b] p-6 text-white sm:p-7">
            <p className="text-[8px] font-semibold tracking-[0.2em] text-[#c5a36d]">
              REZERVASYON ÖZETİ
            </p>

            <p className="font-display mt-5 text-[44px] leading-none text-[#d8bd92]">
              {formatPrice(
                booking.total_price
              )}{" "}
              ₺
            </p>

            <p className="mt-2 text-[9px] text-white/30">
              toplam konaklama
            </p>

            <div className="mt-7 border-t border-white/10 pt-6">
              <p className="text-[8px] tracking-[0.17em] text-white/30">
                OLUŞTURULMA
              </p>

              <p className="mt-2 text-xs text-white/65">
                {
                  formatDateTime(
                    booking.created_at
                  )
                }
              </p>
            </div>

            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-[8px] tracking-[0.17em] text-white/30">
                SON GÜNCELLEME
              </p>

              <p className="mt-2 text-xs text-white/65">
                {
                  formatDateTime(
                    booking.updated_at
                  )
                }
              </p>
            </div>
          </div>
        </div>

        {/* NOTE */}
        <div className="mt-5 border border-black/[0.07] bg-white p-6 sm:p-7">
          <p className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
            ÖZEL TALEP / NOT
          </p>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#656159]">
            {booking.special_request?.trim() ||
              "Özel talep belirtilmemiş."}
          </p>
        </div>

        {booking.status ===
          "cancelled" && (
          <div className="mt-5 border-l-2 border-red-700 bg-red-50 px-5 py-4 text-xs leading-6 text-red-800">
            Bu rezervasyon iptal edildi.
            Oda bu tarihler için tekrar
            müsait kabul edilir.
          </div>
        )}
      </div>
    </div>
  );
}

function FilterCard({
  label,
  value,
  active,
  onClick,
}: {
  label: string;
  value: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border p-5 text-left transition ${
        active
          ? "border-[#1d1e1b] bg-[#1d1e1b] text-white"
          : "border-black/[0.07] bg-white text-[#222] hover:border-[#b4915c]"
      }`}
    >
      <p
        className={`text-[8px] font-semibold tracking-[0.18em] ${
          active
            ? "text-[#d8bd92]"
            : "text-[#9d7b4e]"
        }`}
      >
        {label}
      </p>

      <p className="font-display mt-3 text-[38px] leading-none">
        {value}
      </p>
    </button>
  );
}

function StatusBadge({
  status,
  dark,
}: {
  status:
    AdminBookingStatus;
  dark?: boolean;
}) {
  const label =
    status === "confirmed"
      ? "ONAYLI"
      : status ===
        "cancelled"
      ? "İPTAL"
      : "BEKLİYOR";

  return (
    <span
      className={`inline-flex px-3 py-1.5 text-[7px] font-semibold tracking-[0.16em] ${
        status ===
        "confirmed"
          ? dark
            ? "bg-emerald-400/15 text-emerald-300"
            : "bg-emerald-50 text-emerald-700"
          : status ===
            "cancelled"
          ? dark
            ? "bg-red-400/15 text-red-300"
            : "bg-red-50 text-red-700"
          : dark
          ? "bg-[#c5a36d]/15 text-[#d8bd92]"
          : "bg-[#f4eee4] text-[#8a6b40]"
      }`}
    >
      {label}
    </span>
  );
}

function StatusButton({
  label,
  icon,
  active,
  disabled,
  onClick,
}: {
  label: string;
  icon:
    React.ReactNode;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={
        disabled ||
        active
      }
      className={`flex h-12 items-center justify-center gap-3 border px-4 text-[8px] font-semibold tracking-[0.14em] transition disabled:cursor-default ${
        active
          ? "border-[#1d1e1b] bg-[#1d1e1b] text-white"
          : "border-black/10 bg-white text-[#333] hover:border-[#b4915c] hover:text-[#9d7b4e]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function InfoCard({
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
  const inner = (
    <>
      <div className="text-[#9d7b4e]">
        {icon}
      </div>

      <p className="mt-4 text-[7px] font-semibold tracking-[0.18em] text-black/30">
        {label}
      </p>

      <p className="mt-2 break-words text-[13px] font-medium leading-5 text-[#333]">
        {value}
      </p>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        className="border border-black/[0.07] bg-white p-5 transition hover:border-[#b4915c]"
      >
        {inner}
      </a>
    );
  }

  return (
    <div className="border border-black/[0.07] bg-white p-5">
      {inner}
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-5 py-3.5 text-xs">
      <span className="text-black/40">
        {label}
      </span>

      <span className="text-right font-medium text-[#333]">
        {value}
      </span>
    </div>
  );
}

function parseDate(
  value: string
) {
  const raw =
    String(value || "");

  const datePart =
    raw.slice(0, 10);

  const match =
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(
      datePart
    );

  if (!match) {
    return null;
  }

  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  );
}

function formatDate(
  value: string
) {
  const date =
    parseDate(value);

  if (!date) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "tr-TR",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  ).format(date);
}

function formatDateShort(
  value: string
) {
  const date =
    parseDate(value);

  if (!date) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "tr-TR",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }
  ).format(date);
}

function formatDateTime(
  value: string
) {
  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "tr-TR",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  ).format(date);
}

function formatPrice(
  value:
    | string
    | number
) {
  return Number(
    value
  ).toLocaleString(
    "tr-TR",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }
  );
}

export default AdminBookings;
