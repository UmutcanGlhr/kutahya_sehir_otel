import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  CheckCircle,
  Clock,
  Mail,
  MapPin,
  XCircle,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import {
  getAdminDashboard,
  type AdminDashboardData,
  type AdminDashboardBookingStatus,
} from "../../lib/api";

import {
  useAdmin,
} from "../AdminContext";

import {
  useHotel,
} from "../../context/HotelContext";

function AdminDashboard() {
  const {
    admin,
  } = useAdmin();

  const {
    hotel,
  } = useHotel();

  const [
    dashboard,
    setDashboard,
  ] =
    useState<AdminDashboardData | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    error,
    setError,
  ] =
    useState("");

  /*
  |--------------------------------------------------------------------------
  | LOAD
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    let mounted = true;

    async function loadDashboard() {
      try {
        setLoading(true);

        setError("");

        const result =
          await getAdminDashboard();

        if (mounted) {
          setDashboard(
            result
          );
        }
      } catch (error) {
        if (mounted) {
          setError(
            error instanceof Error
              ? error.message
              : "Dashboard yüklenemedi."
          );
        }
      } finally {
        if (mounted) {
          setLoading(
            false
          );
        }
      }
    }

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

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
            DASHBOARD YÜKLENİYOR
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}

      <div className="mb-10 flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
        <div>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-[#a17d4c]" />

            <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
              YÖNETİM MERKEZİ
            </span>
          </div>

          <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">
            Hoş geldiniz,

            <span className="italic text-[#9d7b4e]">
              {" "}
              {admin?.fullName}.
            </span>
          </h1>

          <p className="mt-5 max-w-[720px] text-sm leading-7 text-[#77736b]">
            {hotel?.hotel_name ||
              "Kütahya Şehir Otel"}{" "}
            rezervasyon, oda ve iletişim
            süreçlerinin güncel durumunu
            buradan takip edebilirsiniz.
          </p>
        </div>

        <div className="border-l-2 border-[#b4915c] pl-5">
          <p className="text-[8px] font-semibold tracking-[0.2em] text-black/30">
            SİSTEM DURUMU
          </p>

          <div className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-600" />

            <span className="text-sm text-[#333]">
              Sistem aktif
            </span>
          </div>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-7 border-l-2 border-red-700 bg-red-50 px-5 py-4">
          <p className="text-xs text-red-800">
            {error}
          </p>
        </div>
      )}

      {/* RESERVATION TITLE */}

      <div className="mb-5 flex items-end justify-between gap-5">
        <div>
          <p className="text-[8px] font-semibold tracking-[0.22em] text-[#9d7b4e]">
            REZERVASYON DURUMU
          </p>

          <h2 className="font-display mt-2 text-[34px] leading-none text-[#222]">
            Bugünün özeti
          </h2>
        </div>

        <Link
          to="/admin/rezervasyonlar"
          className="hidden items-center gap-3 text-[8px] font-semibold tracking-[0.16em] text-black/40 transition hover:text-[#9d7b4e] sm:flex"
        >
          REZERVASYONLARI YÖNET

          <ArrowRight
            size={14}
          />
        </Link>
      </div>

      {/* RESERVATION STATISTICS */}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="BEKLEYEN"
          value={
            dashboard
              ?.bookings
              .pending || 0
          }
          description="Onay bekleyen rezervasyon"
          icon={
            <Clock
              size={21}
            />
          }
          link="/admin/rezervasyonlar"
          highlighted={
            Boolean(
              dashboard
                ?.bookings
                .pending
            )
          }
        />

        <StatCard
          label="ONAYLI"
          value={
            dashboard
              ?.bookings
              .confirmed || 0
          }
          description="Onaylanmış rezervasyon"
          icon={
            <CheckCircle
              size={21}
            />
          }
          link="/admin/rezervasyonlar"
        />

        <StatCard
          label="BUGÜNKÜ GİRİŞ"
          value={
            dashboard
              ?.bookings
              .todayCheckIns ||
            0
          }
          description="Bugün giriş yapacak"
          icon={
            <CalendarDays
              size={21}
            />
          }
          link="/admin/rezervasyonlar"
          highlighted={
            Boolean(
              dashboard
                ?.bookings
                .todayCheckIns
            )
          }
        />

        <StatCard
          label="BUGÜNKÜ ÇIKIŞ"
          value={
            dashboard
              ?.bookings
              .todayCheckOuts ||
            0
          }
          description="Bugün çıkış yapacak"
          icon={
            <CalendarDays
              size={21}
            />
          }
          link="/admin/rezervasyonlar"
        />
      </div>

      {/* SECONDARY STATISTICS */}

      <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="YAKLAŞAN"
          value={
            dashboard
              ?.bookings
              .upcoming || 0
          }
          description="İleri tarihli aktif rezervasyon"
          icon={
            <CalendarDays
              size={21}
            />
          }
          link="/admin/rezervasyonlar"
        />

        <StatCard
          label="İPTAL"
          value={
            dashboard
              ?.bookings
              .cancelled || 0
          }
          description="İptal edilmiş rezervasyon"
          icon={
            <XCircle
              size={21}
            />
          }
          link="/admin/rezervasyonlar"
        />

        <StatCard
          label="YENİ MESAJ"
          value={
            dashboard
              ?.messages
              .new || 0
          }
          description="Henüz okunmamış mesaj"
          icon={
            <Mail
              size={21}
            />
          }
          link="/admin/mesajlar"
          highlighted={
            Boolean(
              dashboard
                ?.messages
                .new
            )
          }
        />

        <StatCard
          label="AKTİF ODA"
          value={
            dashboard
              ?.rooms
              .active || 0
          }
          description="Sitede yayında olan oda"
          icon={
            <BedDouble
              size={21}
            />
          }
          link="/admin/odalar"
        />
      </div>

      {/* MAIN */}

      <div className="mt-8 grid gap-7 xl:grid-cols-[1.35fr_0.65fr]">
        {/* RECENT BOOKINGS */}

        <section className="border border-black/[0.07] bg-white">
          <div className="flex items-center justify-between border-b border-black/[0.07] px-6 py-6 sm:px-7">
            <div>
              <p className="text-[8px] font-semibold tracking-[0.22em] text-[#9d7b4e]">
                REZERVASYONLAR
              </p>

              <h2 className="font-display mt-2 text-[30px] leading-none text-[#222]">
                Son rezervasyonlar
              </h2>
            </div>

            <Link
              to="/admin/rezervasyonlar"
              className="flex items-center gap-3 text-[8px] font-semibold tracking-[0.16em] text-black/40 transition hover:text-[#9d7b4e]"
            >
              TÜMÜNÜ GÖR

              <ArrowRight
                size={14}
              />
            </Link>
          </div>

          {dashboard
            ?.recentBookings
            .length ? (
            <div>
              {dashboard.recentBookings.map(
                (
                  booking
                ) => (
                  <Link
                    key={
                      booking.id
                    }
                    to="/admin/rezervasyonlar"
                    className="group grid gap-4 border-b border-black/[0.06] px-6 py-5 transition last:border-b-0 hover:bg-[#f5f1e9] sm:grid-cols-[1fr_auto] sm:px-7"
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      <BookingIcon
                        status={
                          booking.status
                        }
                      />

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-xs font-semibold text-[#292925]">
                            {booking.full_name ||
                              "Misafir"}
                          </p>

                          <BookingStatus
                            status={
                              booking.status
                            }
                          />
                        </div>

                        <p className="mt-2 truncate text-[11px] text-black/45">
                          {booking.room_name ||
                            "Oda bilgisi yok"}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[9px] text-black/30">
                          <span>
                            Giriş:{" "}
                            {formatDateOnly(
                              booking.check_in
                            )}
                          </span>

                          <span>
                            Çıkış:{" "}
                            {formatDateOnly(
                              booking.check_out
                            )}
                          </span>

                          <span>
                            {booking.nights ||
                              0}{" "}
                            gece
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end sm:justify-center">
                      <div className="text-left sm:text-right">
                        <p className="text-[8px] tracking-[0.12em] text-black/25">
                          {booking.booking_code ||
                            `#${booking.id}`}
                        </p>

                        <p className="font-display mt-1 text-xl text-[#9d7b4e]">
                          {formatPrice(
                            booking.total_price
                          )}
                        </p>
                      </div>

                      <ArrowRight
                        size={14}
                        className="text-black/20 transition-transform group-hover:translate-x-1 group-hover:text-[#9d7b4e]"
                      />
                    </div>
                  </Link>
                )
              )}
            </div>
          ) : (
            <div className="px-7 py-16 text-center">
              <CalendarDays
                size={30}
                className="mx-auto text-black/15"
              />

              <p className="font-display mt-5 text-2xl text-[#333]">
                Henüz rezervasyon yok.
              </p>
            </div>
          )}
        </section>

        {/* OPERATIONS */}

        <div className="space-y-7">
          <section className="bg-[#1b1c19] p-8 text-white">
            <CalendarDays
              size={26}
              strokeWidth={
                1.4
              }
              className="text-[#c5a36d]"
            />

            <p className="mt-7 text-[8px] font-semibold tracking-[0.23em] text-[#c5a36d]">
              OPERASYON ÖZETİ
            </p>

            <h2 className="font-display mt-4 text-[38px] leading-none">
              {
                dashboard
                  ?.bookings
                  .upcoming || 0
              }{" "}
              yaklaşan
              <span className="italic text-[#d8bd92]">
                {" "}
                rezervasyon.
              </span>
            </h2>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
              <InfoRow
                label="Toplam rezervasyon"
                value={
                  dashboard
                    ?.bookings
                    .total || 0
                }
              />

              <InfoRow
                label="Bekleyen"
                value={
                  dashboard
                    ?.bookings
                    .pending || 0
                }
              />

              <InfoRow
                label="Onaylı"
                value={
                  dashboard
                    ?.bookings
                    .confirmed ||
                  0
                }
              />

              <InfoRow
                label="Bugünkü giriş"
                value={
                  dashboard
                    ?.bookings
                    .todayCheckIns ||
                  0
                }
              />

              <InfoRow
                label="Bugünkü çıkış"
                value={
                  dashboard
                    ?.bookings
                    .todayCheckOuts ||
                  0
                }
              />

              <InfoRow
                label="İptal"
                value={
                  dashboard
                    ?.bookings
                    .cancelled ||
                  0
                }
              />
            </div>

            <Link
              to="/admin/rezervasyonlar"
              className="mt-8 flex h-13 items-center justify-between bg-[#b4915c] px-5 text-[8px] font-semibold tracking-[0.17em] transition hover:bg-[#c5a36d]"
            >
              REZERVASYONLARI YÖNET

              <ArrowRight
                size={15}
              />
            </Link>
          </section>

          {/* QUICK LINKS */}

          <section className="border border-black/[0.07] bg-[#e9e2d6] p-7">
            <p className="text-[8px] font-semibold tracking-[0.22em] text-[#9d7b4e]">
              HIZLI ERİŞİM
            </p>

            <div className="mt-5">
              <QuickLink
                to="/admin/rezervasyonlar"
                icon={
                  <CalendarDays
                    size={16}
                  />
                }
                label="Rezervasyonlar"
              />

              <QuickLink
                to="/admin/odalar"
                icon={
                  <BedDouble
                    size={16}
                  />
                }
                label="Odalar"
              />

              <QuickLink
                to="/admin/mesajlar"
                icon={
                  <Mail
                    size={16}
                  />
                }
                label="Mesajlar"
              />

              <QuickLink
                to="/admin/otel-bilgileri"
                icon={
                  <MapPin
                    size={16}
                  />
                }
                label="Otel Bilgileri"
              />
            </div>
          </section>
        </div>
      </div>

      {/* LOWER GRID */}

      <div className="mt-7 grid gap-7 xl:grid-cols-[1fr_0.55fr]">
        {/* RECENT MESSAGES */}

        <section className="border border-black/[0.07] bg-white">
          <div className="flex items-center justify-between border-b border-black/[0.07] px-6 py-6 sm:px-7">
            <div>
              <p className="text-[8px] font-semibold tracking-[0.22em] text-[#9d7b4e]">
                İLETİŞİM
              </p>

              <h2 className="font-display mt-2 text-[29px] leading-none text-[#222]">
                Son mesajlar
              </h2>
            </div>

            <Link
              to="/admin/mesajlar"
              className="flex items-center gap-3 text-[8px] font-semibold tracking-[0.16em] text-black/40 transition hover:text-[#9d7b4e]"
            >
              TÜMÜNÜ GÖR

              <ArrowRight
                size={14}
              />
            </Link>
          </div>

          {dashboard
            ?.recentMessages
            .length ? (
            <div>
              {dashboard.recentMessages.map(
                (
                  message
                ) => (
                  <Link
                    key={
                      message.id
                    }
                    to="/admin/mesajlar"
                    className="group flex items-center justify-between gap-5 border-b border-black/[0.06] px-6 py-5 transition last:border-b-0 hover:bg-[#f5f1e9] sm:px-7"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center ${
                          message.status ===
                          "new"
                            ? "bg-[#b4915c] text-white"
                            : "bg-[#eee8dd] text-[#9d7b4e]"
                        }`}
                      >
                        <Mail
                          size={16}
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-xs font-semibold text-[#2c2c29]">
                            {
                              message.full_name
                            }
                          </p>

                          {message.status ===
                            "new" && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#b4915c]" />
                          )}
                        </div>

                        <p className="mt-1 truncate text-[11px] text-black/40">
                          {
                            message.subject
                          }
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-[8px] text-black/25">
                        {formatDateTime(
                          message.created_at
                        )}
                      </p>

                      <ArrowRight
                        size={14}
                        className="ml-auto mt-2 text-black/20 transition-transform group-hover:translate-x-1 group-hover:text-[#9d7b4e]"
                      />
                    </div>
                  </Link>
                )
              )}
            </div>
          ) : (
            <div className="px-7 py-16 text-center">
              <Mail
                size={28}
                className="mx-auto text-black/15"
              />

              <p className="font-display mt-5 text-2xl text-[#333]">
                Henüz mesaj yok.
              </p>
            </div>
          )}
        </section>

        {/* HOTEL STATUS */}

        <section className="border border-black/[0.07] bg-white p-8">
          <BedDouble
            size={25}
            strokeWidth={
              1.4
            }
            className="text-[#9d7b4e]"
          />

          <p className="mt-7 text-[8px] font-semibold tracking-[0.23em] text-[#9d7b4e]">
            ODA DURUMU
          </p>

          <h2 className="font-display mt-4 text-[38px] leading-none text-[#222]">
            {
              dashboard
                ?.rooms
                .active || 0
            }{" "}
            oda

            <span className="italic text-[#9d7b4e]">
              {" "}
              aktif.
            </span>
          </h2>

          <div className="mt-8 space-y-4 border-t border-black/[0.07] pt-6">
            <LightInfoRow
              label="Toplam oda"
              value={
                dashboard
                  ?.rooms
                  .total || 0
              }
            />

            <LightInfoRow
              label="Aktif oda"
              value={
                dashboard
                  ?.rooms
                  .active || 0
              }
            />

            <LightInfoRow
              label="Pasif oda"
              value={
                dashboard
                  ?.rooms
                  .inactive || 0
              }
            />

            <LightInfoRow
              label="Toplam mesaj"
              value={
                dashboard
                  ?.messages
                  .total || 0
              }
            />
          </div>

          <Link
            to="/admin/odalar"
            className="mt-8 flex h-13 items-center justify-between bg-[#1b1c19] px-5 text-[8px] font-semibold tracking-[0.17em] text-white transition hover:bg-[#b4915c]"
          >
            ODALARI YÖNET

            <ArrowRight
              size={15}
            />
          </Link>
        </section>
      </div>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| STAT CARD
|--------------------------------------------------------------------------
*/

function StatCard({
  label,
  value,
  description,
  icon,
  link,
  highlighted,
}: {
  label: string;

  value: number;

  description: string;

  icon: ReactNode;

  link: string;

  highlighted?: boolean;
}) {
  return (
    <Link
      to={link}
      className={`group border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(0,0,0,0.07)] ${
        highlighted
          ? "border-[#b4915c] bg-[#b4915c] text-white"
          : "border-black/[0.07] bg-white text-[#222]"
      }`}
    >
      <div className="flex items-start justify-between">
        <div
          className={
            highlighted
              ? "text-white"
              : "text-[#9d7b4e]"
          }
        >
          {icon}
        </div>

        <ArrowRight
          size={15}
          className={`transition-transform group-hover:translate-x-1 ${
            highlighted
              ? "text-white/50"
              : "text-black/20"
          }`}
        />
      </div>

      <p
        className={`mt-8 text-[8px] font-semibold tracking-[0.2em] ${
          highlighted
            ? "text-white/60"
            : "text-[#9d7b4e]"
        }`}
      >
        {label}
      </p>

      <div className="font-display mt-2 text-[47px] leading-none">
        {value}
      </div>

      <p
        className={`mt-4 text-[10px] ${
          highlighted
            ? "text-white/55"
            : "text-black/35"
        }`}
      >
        {description}
      </p>
    </Link>
  );
}

/*
|--------------------------------------------------------------------------
| BOOKING ICON
|--------------------------------------------------------------------------
*/

function BookingIcon({
  status,
}: {
  status:
    AdminDashboardBookingStatus;
}) {
  if (
    status ===
    "confirmed"
  ) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-green-50 text-green-700">
        <CheckCircle
          size={17}
        />
      </div>
    );
  }

  if (
    status ===
    "cancelled"
  ) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-red-50 text-red-700">
        <XCircle
          size={17}
        />
      </div>
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#eee8dd] text-[#9d7b4e]">
      <Clock
        size={17}
      />
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| BOOKING STATUS
|--------------------------------------------------------------------------
*/

function BookingStatus({
  status,
}: {
  status:
    AdminDashboardBookingStatus;
}) {
  const labels = {
    pending:
      "BEKLİYOR",

    confirmed:
      "ONAYLI",

    cancelled:
      "İPTAL",
  };

  const classes = {
    pending:
      "bg-[#eee8dd] text-[#8d6c42]",

    confirmed:
      "bg-green-50 text-green-700",

    cancelled:
      "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`px-2 py-1 text-[7px] font-semibold tracking-[0.12em] ${classes[status]}`}
    >
      {labels[status]}
    </span>
  );
}

/*
|--------------------------------------------------------------------------
| INFO ROW
|--------------------------------------------------------------------------
*/

function InfoRow({
  label,
  value,
}: {
  label: string;

  value: number;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-white/35">
        {label}
      </span>

      <span className="font-display text-xl text-white">
        {value}
      </span>
    </div>
  );
}

function LightInfoRow({
  label,
  value,
}: {
  label: string;

  value: number;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-black/40">
        {label}
      </span>

      <span className="font-display text-xl text-[#222]">
        {value}
      </span>
    </div>
  );
}

/*
|--------------------------------------------------------------------------
| QUICK LINK
|--------------------------------------------------------------------------
*/

function QuickLink({
  to,
  icon,
  label,
}: {
  to: string;

  icon: ReactNode;

  label: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center justify-between border-b border-black/[0.08] py-4 last:border-b-0"
    >
      <div className="flex items-center gap-3">
        <span className="text-[#9d7b4e]">
          {icon}
        </span>

        <span className="text-xs text-[#44413c]">
          {label}
        </span>
      </div>

      <ArrowRight
        size={14}
        className="text-black/25 transition-transform group-hover:translate-x-1 group-hover:text-[#9d7b4e]"
      />
    </Link>
  );
}

/*
|--------------------------------------------------------------------------
| DATE
|--------------------------------------------------------------------------
*/

function formatDateOnly(
  value:
    | string
    | null
) {
  if (!value) {
    return "-";
  }

  const cleanValue =
    value.slice(
      0,
      10
    );

  return new Date(
    `${cleanValue}T12:00:00`
  ).toLocaleDateString(
    "tr-TR",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }
  );
}

function formatDateTime(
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
      minute: "2-digit",
    }
  );
}

/*
|--------------------------------------------------------------------------
| PRICE
|--------------------------------------------------------------------------
*/

function formatPrice(
  value:
    | string
    | number
    | null
) {
  const amount =
    Number(
      value || 0
    );

  return `${amount.toLocaleString(
    "tr-TR"
  )} ₺`;
}

export default AdminDashboard;