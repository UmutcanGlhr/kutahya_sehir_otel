import { useSiteCopy } from "../i18n/siteCopy";
import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  Minus,
  Phone,
  Plus,
  UserRound,
  UsersRound,
} from "lucide-react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import Header from "../components/Header";
import Footer from "../components/Footer";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  rooms as localRooms,
} from "../data/rooms";

import {
  checkBookingAvailability,
  createHotelBooking,
  type AvailabilityResult,
  type AvailableRoom,
  type CreatedBooking,
} from "../lib/api";

import {
  getLocalizedRoomName,
} from "../i18n/roomTranslations";

/*
|--------------------------------------------------------------------------
| REZERVASYON SAYFASI
|--------------------------------------------------------------------------
|
| Tasarım:
| - Premium otel hero alanı
| - Sağda oda görseli / solda güçlü başlık
| - Hero'nun altına taşan rezervasyon arama kartı
| - Mobilde tek kolon
| - Mevcut backend müsaitlik + rezervasyon mantığı korunur
|
*/

const bookingExtra: Record<
  string,
  {
    onlineReservation: string;
    preferredRoom: string;
    adults: string;
    children: string;
    checking: string;
    checkAvailability: string;
    availableRooms: string;
    roomFound: (count: number) => string;
    noRoom: string;
    noRoomDescription: string;
    guestInfo: string;
    completeBooking: string;
    specialRequest: string;
    createRequest: string;
    creating: string;
    summary: string;
    total: string;
    nightly: string;
    pendingApproval: string;
    requestCreated: string;
    requestCreatedDescription: string;
    bookingCode: string;
    room: string;
    entry: string;
    exit: string;
    night: string;
    guest: string;
    status: string;
    pending: string;
    thankYou: string;
    selectRoomFirst: string;
    availabilityError: string;
    bookingError: string;
    approvalNote: string;
  }
> = {
  tr: {
    onlineReservation: "ONLINE REZERVASYON",
    preferredRoom: "Tercih edilen oda:",
    adults: "YETİŞKİN",
    children: "ÇOCUK",
    checking: "ARANIYOR...",
    checkAvailability: "MÜSAİTLİĞİ KONTROL ET",
    availableRooms: "MÜSAİT ODALAR",
    roomFound: (count) => `${count} oda bulundu.`,
    noRoom: "Müsait oda bulunamadı.",
    noRoomDescription:
      "Tarih veya kişi sayısını değiştirip tekrar deneyin.",
    guestInfo: "MİSAFİR BİLGİLERİ",
    completeBooking: "Rezervasyonu tamamlayın.",
    specialRequest: "ÖZEL TALEP",
    createRequest: "REZERVASYON TALEBİ OLUŞTUR",
    creating: "OLUŞTURULUYOR...",
    summary: "REZERVASYON ÖZETİ",
    total: "TOPLAM",
    nightly: "GECELİK",
    pendingApproval:
      "Rezervasyonunuz şu an otel onayı bekliyor.",
    requestCreated: "REZERVASYON TALEBİ ALINDI",
    requestCreatedDescription:
      "Rezervasyon talebiniz oluşturuldu. Rezervasyonunuz şu an otel onayı bekliyor.",
    bookingCode: "REZERVASYON KODU",
    room: "Oda",
    entry: "Giriş",
    exit: "Çıkış",
    night: "Gece",
    guest: "Misafir",
    status: "Durum",
    pending: "Onay Bekliyor",
    thankYou: "Teşekkür ederiz.",
    selectRoomFirst: "Önce bir oda seçin.",
    availabilityError: "Müsaitlik kontrolü yapılamadı.",
    bookingError: "Rezervasyon oluşturulamadı.",
    approvalNote:
      "Bu işlem rezervasyon talebi oluşturur. Nihai onay otel yönetimi tarafından verilecektir.",
  },

  en: {
    onlineReservation: "ONLINE RESERVATION",
    preferredRoom: "Preferred room:",
    adults: "ADULTS",
    children: "CHILDREN",
    checking: "SEARCHING...",
    checkAvailability: "CHECK AVAILABILITY",
    availableRooms: "AVAILABLE ROOMS",
    roomFound: (count) =>
      `${count} room${count === 1 ? "" : "s"} found.`,
    noRoom: "No available rooms found.",
    noRoomDescription:
      "Change the dates or guest count and try again.",
    guestInfo: "GUEST INFORMATION",
    completeBooking: "Complete your reservation.",
    specialRequest: "SPECIAL REQUEST",
    createRequest: "CREATE RESERVATION REQUEST",
    creating: "CREATING...",
    summary: "RESERVATION SUMMARY",
    total: "TOTAL",
    nightly: "PER NIGHT",
    pendingApproval:
      "Your reservation is awaiting hotel approval.",
    requestCreated: "RESERVATION REQUEST RECEIVED",
    requestCreatedDescription:
      "Your reservation request has been created and is currently awaiting hotel approval.",
    bookingCode: "RESERVATION CODE",
    room: "Room",
    entry: "Check-in",
    exit: "Check-out",
    night: "Nights",
    guest: "Guests",
    status: "Status",
    pending: "Awaiting Approval",
    thankYou: "Thank you.",
    selectRoomFirst: "Please select a room first.",
    availabilityError: "Availability could not be checked.",
    bookingError: "The reservation could not be created.",
    approvalNote:
      "This creates a reservation request. Final confirmation is provided by the hotel management.",
  },

  fa: {
    onlineReservation: "رزرو آنلاین",
    preferredRoom: "اتاق ترجیحی:",
    adults: "بزرگسال",
    children: "کودک",
    checking: "در حال جستجو...",
    checkAvailability: "بررسی موجودی",
    availableRooms: "اتاق‌های موجود",
    roomFound: (count) => `${count} اتاق پیدا شد.`,
    noRoom: "اتاق خالی پیدا نشد.",
    noRoomDescription:
      "تاریخ یا تعداد مهمان را تغییر دهید و دوباره تلاش کنید.",
    guestInfo: "اطلاعات مهمان",
    completeBooking: "رزرو را تکمیل کنید.",
    specialRequest: "درخواست ویژه",
    createRequest: "ایجاد درخواست رزرو",
    creating: "در حال ایجاد...",
    summary: "خلاصه رزرو",
    total: "مجموع",
    nightly: "قیمت هر شب",
    pendingApproval: "رزرو شما در انتظار تأیید هتل است.",
    requestCreated: "درخواست رزرو دریافت شد",
    requestCreatedDescription:
      "درخواست رزرو شما ایجاد شده و در انتظار تأیید هتل است.",
    bookingCode: "کد رزرو",
    room: "اتاق",
    entry: "ورود",
    exit: "خروج",
    night: "شب",
    guest: "مهمان",
    status: "وضعیت",
    pending: "در انتظار تأیید",
    thankYou: "متشکریم.",
    selectRoomFirst: "ابتدا یک اتاق انتخاب کنید.",
    availabilityError: "بررسی موجودی انجام نشد.",
    bookingError: "رزرو ایجاد نشد.",
    approvalNote:
      "این عملیات یک درخواست رزرو ایجاد می‌کند. تأیید نهایی توسط مدیریت هتل انجام می‌شود.",
  },

  ru: {
    onlineReservation: "ОНЛАЙН-БРОНИРОВАНИЕ",
    preferredRoom: "Предпочитаемый номер:",
    adults: "ВЗРОСЛЫЕ",
    children: "ДЕТИ",
    checking: "ПОИСК...",
    checkAvailability: "ПРОВЕРИТЬ НАЛИЧИЕ",
    availableRooms: "ДОСТУПНЫЕ НОМЕРА",
    roomFound: (count) => `Найдено номеров: ${count}.`,
    noRoom: "Свободных номеров не найдено.",
    noRoomDescription:
      "Измените даты или количество гостей и попробуйте снова.",
    guestInfo: "ДАННЫЕ ГОСТЯ",
    completeBooking: "Завершите бронирование.",
    specialRequest: "ОСОБЫЕ ПОЖЕЛАНИЯ",
    createRequest: "СОЗДАТЬ ЗАПРОС НА БРОНИРОВАНИЕ",
    creating: "СОЗДАНИЕ...",
    summary: "СВОДКА БРОНИРОВАНИЯ",
    total: "ИТОГО",
    nightly: "ЗА НОЧЬ",
    pendingApproval:
      "Ваше бронирование ожидает подтверждения отеля.",
    requestCreated: "ЗАПРОС НА БРОНИРОВАНИЕ ПОЛУЧЕН",
    requestCreatedDescription:
      "Ваш запрос создан и сейчас ожидает подтверждения отеля.",
    bookingCode: "КОД БРОНИРОВАНИЯ",
    room: "Номер",
    entry: "Заезд",
    exit: "Выезд",
    night: "Ночей",
    guest: "Гостей",
    status: "Статус",
    pending: "Ожидает подтверждения",
    thankYou: "Спасибо.",
    selectRoomFirst: "Сначала выберите номер.",
    availabilityError: "Не удалось проверить наличие.",
    bookingError: "Не удалось создать бронирование.",
    approvalNote:
      "Эта операция создаёт запрос на бронирование. Окончательное подтверждение предоставляет администрация отеля.",
  },

  fr: {
    onlineReservation: "RÉSERVATION EN LIGNE",
    preferredRoom: "Chambre préférée :",
    adults: "ADULTES",
    children: "ENFANTS",
    checking: "RECHERCHE...",
    checkAvailability: "VÉRIFIER LES DISPONIBILITÉS",
    availableRooms: "CHAMBRES DISPONIBLES",
    roomFound: (count) =>
      `${count} chambre${count > 1 ? "s" : ""} trouvée${
        count > 1 ? "s" : ""
      }.`,
    noRoom: "Aucune chambre disponible.",
    noRoomDescription:
      "Modifiez les dates ou le nombre de personnes et réessayez.",
    guestInfo: "INFORMATIONS CLIENT",
    completeBooking: "Finalisez votre réservation.",
    specialRequest: "DEMANDE PARTICULIÈRE",
    createRequest: "CRÉER LA DEMANDE DE RÉSERVATION",
    creating: "CRÉATION...",
    summary: "RÉCAPITULATIF DE RÉSERVATION",
    total: "TOTAL",
    nightly: "PAR NUIT",
    pendingApproval:
      "Votre réservation est en attente de confirmation de l’hôtel.",
    requestCreated: "DEMANDE DE RÉSERVATION REÇUE",
    requestCreatedDescription:
      "Votre demande de réservation a été créée et attend maintenant la confirmation de l’hôtel.",
    bookingCode: "CODE DE RÉSERVATION",
    room: "Chambre",
    entry: "Arrivée",
    exit: "Départ",
    night: "Nuits",
    guest: "Personnes",
    status: "Statut",
    pending: "En attente de confirmation",
    thankYou: "Merci.",
    selectRoomFirst:
      "Veuillez d’abord sélectionner une chambre.",
    availabilityError:
      "La disponibilité n’a pas pu être vérifiée.",
    bookingError:
      "La réservation n’a pas pu être créée.",
    approvalNote:
      "Cette opération crée une demande de réservation. La confirmation finale est fournie par la direction de l’hôtel.",
  },
};

function Booking() {
  const siteCopy = useSiteCopy();

  const [searchParams] = useSearchParams();

  const {
    texts,
    language,
    cmsRooms,
  } = useLanguage();

  const extra =
    bookingExtra[language];

  const preferredSlug =
    searchParams.get("room");

  const [checkIn, setCheckIn] =
    useState("");

  const [checkOut, setCheckOut] =
    useState("");

  const [adults, setAdults] =
    useState(2);

  const [children, setChildren] =
    useState(0);

  const [
    availability,
    setAvailability,
  ] =
    useState<AvailabilityResult | null>(
      null
    );

  const [
    selectedRoomId,
    setSelectedRoomId,
  ] =
    useState<number | null>(
      null
    );

  const [fullName, setFullName] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [
    specialRequest,
    setSpecialRequest,
  ] =
    useState("");

  const [
    legalAccepted,
    setLegalAccepted,
  ] =
    useState(false);

  const [
    searching,
    setSearching,
  ] =
    useState(false);

  const [
    submitting,
    setSubmitting,
  ] =
    useState(false);

  const [error, setError] =
    useState("");

  const [
    completedBooking,
    setCompletedBooking,
  ] =
    useState<CreatedBooking | null>(
      null
    );

  const preferredRoom =
    useMemo(
      () =>
        localRooms.find(
          (room) =>
            room.slug ===
            preferredSlug
        ) || null,
      [preferredSlug]
    );

  const heroRoom =
    preferredRoom ||
    localRooms.find(
      (room) =>
        room.slug ===
        "deluxe-oda"
    ) ||
    localRooms[0] ||
    null;

  const heroImage =
    heroRoom?.image || "";

  const selectedRoom =
    availability?.rooms.find(
      (room) =>
        room.id ===
        selectedRoomId
    ) || null;

  const today =
    new Date()
      .toISOString()
      .slice(0, 10);

  function localizedRoomName(
    slug: string,
    fallback: string
  ) {
    return (
      cmsRooms?.[slug]
        ?.name ||
      getLocalizedRoomName(
        slug,
        language,
        fallback
      )
    );
  }

  function changeAdults(
    direction: number
  ) {
    setAdults(
      (current) =>
        Math.min(
          20,
          Math.max(
            1,
            current +
              direction
          )
        )
    );

    setAvailability(
      null
    );
  }

  function changeChildren(
    direction: number
  ) {
    setChildren(
      (current) =>
        Math.min(
          20,
          Math.max(
            0,
            current +
              direction
          )
        )
    );

    setAvailability(
      null
    );
  }

  async function handleAvailability(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (
      !checkIn ||
      !checkOut
    ) {
      setError(
        language === "tr"
          ? "Lütfen giriş ve çıkış tarihlerini seçin."
          : texts.booking.errorMessage
      );
      return;
    }

    try {
      setSearching(true);

      const result =
        await checkBookingAvailability({
          checkIn,
          checkOut,
          adults,
          children,
        });

      setAvailability(
        result
      );

      const preferred =
        preferredSlug
          ? result.rooms.find(
              (room) =>
                room.slug ===
                preferredSlug
            )
          : null;

      setSelectedRoomId(
        preferred?.id ||
          result.rooms[0]?.id ||
          null
      );

      requestAnimationFrame(
        () => {
          document
            .getElementById(
              "available-rooms"
            )
            ?.scrollIntoView({
              behavior:
                "smooth",
              block:
                "start",
            });
        }
      );
    } catch (error) {
      setAvailability(
        null
      );

      setSelectedRoomId(
        null
      );

      setError(
        language === "tr" && error instanceof Error
          ? error.message
          : extra.availabilityError
      );
    } finally {
      setSearching(false);
    }
  }

  async function handleBooking(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (
      !selectedRoom ||
      !availability
    ) {
      setError(
        extra.selectRoomFirst
      );
      return;
    }

    setError("");

    try {
      setSubmitting(true);

      const booking =
        await createHotelBooking({
          roomId:
            selectedRoom.id,
          checkIn:
            availability.search
              .checkIn,
          checkOut:
            availability.search
              .checkOut,
          adults:
            availability.search
              .adults,
          children:
            availability.search
              .children,
          fullName,
          phone,
          email,
          specialRequest,
        });

      setCompletedBooking(
        booking
      );

      window.scrollTo(
        {
          top: 0,
          behavior: "smooth",
        }
      );
    } catch (error) {
      setError(
        language === "tr" && error instanceof Error
          ? error.message
          : extra.bookingError
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (
    completedBooking
  ) {
    const completedRoomName =
      localizedRoomName(
        completedBooking.room.slug,
        completedBooking.room.name
      );

    const completedTotal =
      `${Number(
        completedBooking.total_price
      ).toLocaleString(
        language
      )} ₺`;

    return (
      <div className="min-h-screen bg-[#f4f0e8]">
        <Header />

        <main className="mx-auto max-w-[1180px] px-5 py-14 sm:px-6 sm:py-20 lg:px-12 lg:py-24">
          <div className="overflow-hidden rounded-[32px] border border-black/[0.06] bg-white shadow-[0_30px_90px_rgba(43,34,24,0.10)]">
            <div className="relative overflow-hidden bg-[#20211e] px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
              <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#c5a36d]/10" />
              <div className="absolute -right-8 -top-8 h-44 w-44 rounded-full border border-[#c5a36d]/10" />

              <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-[650px]">
                  <div className="flex items-center gap-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#b4915c] shadow-[0_10px_25px_rgba(180,145,92,0.28)]">
                      <Check
                        size={20}
                        strokeWidth={2.2}
                      />
                    </span>

                    <span className="h-px w-9 bg-[#c5a36d]/70" />

                    <p className="text-[9px] font-semibold tracking-[0.24em] text-[#d0ac75]">
                      {
                        extra.requestCreated
                      }
                    </p>
                  </div>

                  <h1 className="mt-7 text-[36px] font-semibold leading-[1.05] tracking-[-0.025em] text-[#fbf8f2] sm:text-[48px]">
                    {
                      extra.thankYou
                    }
                  </h1>

                  <p className="mt-4 max-w-[590px] text-[13px] leading-7 text-white/55 sm:text-sm">
                    {
                      extra.requestCreatedDescription
                    }
                  </p>
                </div>

                <div className="min-w-0 rounded-[20px] border border-white/10 bg-white/[0.055] px-5 py-5 backdrop-blur-sm sm:min-w-[330px] sm:px-6">
                  <p className="text-[8px] font-semibold tracking-[0.22em] text-[#d0ac75]">
                    {
                      extra.bookingCode
                    }
                  </p>

                  <p className="mt-2 break-all text-[24px] font-semibold tracking-[0.02em] text-white sm:text-[30px]">
                    {
                      completedBooking.booking_code
                    }
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#d0ac75]" />
                    <span className="text-[11px] font-medium text-white/60">
                      {
                        extra.pending
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#fbf9f5] px-5 py-7 sm:px-8 sm:py-9 lg:px-12 lg:py-11">
              <div className="mx-auto max-w-[980px]">
                <div className="mb-6 flex items-end gap-5">
                  <div>
                    <p className="text-[8px] font-semibold tracking-[0.22em] text-[#9d7b4e]">{siteCopy("REZERVASYON DETAYLARI")}</p>

                    <h2 className="mt-2 text-[28px] font-semibold tracking-[-0.025em] text-[#252621] sm:text-[34px]">{siteCopy("Rezervasyon Bilgileri")}</h2>
                  </div>

                  <div className="mb-2 hidden h-px flex-1 bg-black/[0.07] sm:block" />
                </div>

                <div className="overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_16px_45px_rgba(30,24,18,0.045)]">
                  <div className="grid md:grid-cols-2">
                    <ReservationDetail
                      label={siteCopy("Misafir Adı Soyadı")}
                      value={
                        completedBooking.full_name
                      }
                    />

                    <ReservationDetail
                      label={siteCopy("Misafir Telefonu")}
                      value={
                        completedBooking.phone
                      }
                    />

                    <ReservationDetail
                      label={siteCopy("Misafir E-posta")}
                      value={
                        completedBooking.email
                      }
                    />

                    <ReservationDetail
                      label={siteCopy("Oda Tipi")}
                      value={
                        completedRoomName
                      }
                    />

                    <ReservationDetail
                      label={siteCopy("Giriş Tarihi")}
                      value={formatLongDate(completedBooking.check_in, language)}
                    />

                    <ReservationDetail
                      label={siteCopy("Çıkış Tarihi")}
                      value={formatLongDate(completedBooking.check_out, language)}
                    />

                    <ReservationDetail
                      label={siteCopy("Toplam Gece")}
                      value={`${completedBooking.nights} gece`}
                    />

                    <ReservationDetail
                      label={siteCopy("Toplam Tutar")}
                      value={
                        completedTotal
                      }
                      highlight
                    />
                  </div>
                </div>

                {completedBooking.special_request && (
                  <div className="mt-5 rounded-[20px] border border-black/[0.07] bg-[#f1eadf] px-6 py-5 sm:px-7">
                    <p className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">{siteCopy("ÖZEL TALEP")}</p>

                    <p className="mt-3 text-[13px] leading-6 text-[#514d46]">
                      {
                        completedBooking.special_request
                      }
                    </p>
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-4 rounded-[20px] border border-[#b4915c]/20 bg-[#fffaf2] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div>
                    <p className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">{siteCopy("DURUM")}</p>

                    <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#b4915c]/25 bg-[#b4915c]/10 px-3.5 py-2">
                      <span className="h-2 w-2 rounded-full bg-[#b4915c]" />

                      <span className="text-[12px] font-semibold text-[#8f6b3e]">
                        {
                          extra.pending
                        }
                      </span>
                    </div>
                  </div>

                  <p className="max-w-[540px] text-[11px] leading-5 text-[#81796e] sm:text-right">
                    {
                      extra.approvalNote
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f0e8]">
      <Header />

      <main>
        {/* =========================================================
            PREMIUM HERO
        ========================================================== */}
        <section className="relative min-h-[640px] overflow-visible bg-[#171815] text-white lg:min-h-[700px]">
          {heroImage && (
            <img
              src={
                heroImage
              }
              alt={
                texts.common.hotelName
              }
              loading="eager"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}

          {/* koyu overlay */}
          <div className="absolute inset-0 bg-black/45" />

          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,16,14,0.97)_0%,rgba(15,16,14,0.89)_34%,rgba(15,16,14,0.48)_61%,rgba(15,16,14,0.12)_100%)]" />

          <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/45 to-transparent" />

          <div className="relative mx-auto flex min-h-[640px] max-w-[1500px] items-center px-6 pb-36 pt-20 lg:min-h-[700px] lg:px-12 lg:pb-40 lg:pt-24">
            <div className="max-w-[760px]">
              <div className="flex items-center gap-4">
                <span className="text-[9px] font-semibold tracking-[0.32em] text-[#c9a266]">
                  {
                    extra.onlineReservation
                  }
                </span>

                <span className="hidden h-px w-10 bg-[#c9a266]/70 sm:block" />
              </div>

              <h1 className="font-display mt-7 text-[64px] leading-[0.9] tracking-[-0.025em] text-[#f7f3eb] sm:text-[84px] lg:text-[104px]">
                {
                  texts.booking.title
                }

                <br />

                <span className="italic text-[#d4b27f]">
                  {
                    texts.booking.titleAccent
                  }
                </span>
              </h1>

              <p className="mt-8 max-w-[570px] text-[14px] leading-7 text-white/55 sm:text-[15px]">
                {
                  texts.booking.description
                }
              </p>

              {preferredRoom && (
                <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-white/12 bg-white/[0.05] px-5 py-3 backdrop-blur-sm">
                  <BedDouble
                    size={15}
                    className="text-[#c5a36d]"
                  />

                  <span className="text-[10px] text-white/55">
                    {
                      extra.preferredRoom
                    }
                  </span>

                  <strong className="text-[10px] font-semibold text-white">
                    {localizedRoomName(
                      preferredRoom.slug,
                      preferredRoom.name
                    )}
                  </strong>
                </div>
              )}
            </div>
          </div>

          {/* =====================================================
              FLOATING SEARCH CARD
          ====================================================== */}
          <div className="absolute inset-x-0 bottom-0 z-20 translate-y-1/2 px-4 sm:px-6 lg:px-12">
            <div className="mx-auto max-w-[1390px]">
              <form
                onSubmit={
                  handleAvailability
                }
                className="rounded-[26px] border border-black/[0.05] bg-[#fbf9f5]/[0.98] p-4 shadow-[0_28px_70px_rgba(30,24,18,0.20)] backdrop-blur-xl sm:p-5 lg:p-6"
              >
                <div className="grid gap-3 lg:grid-cols-[1.15fr_1.15fr_0.82fr_0.82fr_1.3fr] lg:items-stretch">
                  <DateRangePicker
                    checkIn={
                      checkIn
                    }
                    checkOut={
                      checkOut
                    }
                    today={
                      today
                    }
                    checkInLabel={
                      texts.booking.checkIn
                    }
                    checkOutLabel={
                      texts.booking.checkOut
                    }
                    onChange={(
                      nextCheckIn,
                      nextCheckOut
                    ) => {
                      setCheckIn(
                        nextCheckIn
                      );

                      setCheckOut(
                        nextCheckOut
                      );

                      setAvailability(
                        null
                      );
                    }}
                  />

                  <GuestCounter
                    label={
                      extra.adults
                    }
                    value={
                      adults
                    }
                    icon={
                      <UserRound
                        size={18}
                      />
                    }
                    min={1}
                    onMinus={() =>
                      changeAdults(
                        -1
                      )
                    }
                    onPlus={() =>
                      changeAdults(
                        1
                      )
                    }
                  />

                  <GuestCounter
                    label={
                      extra.children
                    }
                    value={
                      children
                    }
                    icon={
                      <UsersRound
                        size={18}
                      />
                    }
                    min={0}
                    onMinus={() =>
                      changeChildren(
                        -1
                      )
                    }
                    onPlus={() =>
                      changeChildren(
                        1
                      )
                    }
                  />

                  <button
                    type="submit"
                    disabled={
                      searching
                    }
                    className="group flex min-h-[86px] items-center justify-between rounded-[18px] border border-[#b4915c]/70 bg-[#181916] px-6 text-left text-[9px] font-semibold tracking-[0.17em] text-white shadow-[0_14px_30px_rgba(0,0,0,0.12)] transition duration-300 hover:bg-[#a9824e] disabled:cursor-not-allowed disabled:opacity-60 lg:min-h-full"
                  >
                    <span>
                      {searching
                        ? extra.checking
                        : extra.checkAvailability}
                    </span>

                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 transition group-hover:bg-white group-hover:text-[#181916]">
                      <ArrowRight
                        size={15}
                      />
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* floating card için boşluk */}
        <div className="h-28 sm:h-32 lg:h-36" />

        {error && (
          <section className="mx-auto max-w-[1390px] px-6 lg:px-12">
            <div className="rounded-[14px] border border-red-200 bg-red-50 px-5 py-4 text-xs text-red-800">
              {error}
            </div>
          </section>
        )}

        {/* =========================================================
            AVAILABLE ROOMS
        ========================================================== */}
        {availability && (
          <section
            id="available-rooms"
            className="scroll-mt-28 px-6 pb-20 pt-12 lg:px-12 lg:pb-28"
          >
            <div className="mx-auto max-w-[1390px]">
              <div className="mb-10">
                <div className="flex items-center gap-4">
                  <span className="h-px w-8 bg-[#a17d4c]" />

                  <p className="text-[9px] font-semibold tracking-[0.24em] text-[#9d7b4e]">
                    {
                      extra.availableRooms
                    }
                  </p>
                </div>

                <h2 className="font-display mt-4 text-[46px] leading-none text-[#222] sm:text-[60px]">
                  {
                    extra.roomFound(
                      availability.rooms.length
                    )
                  }
                </h2>
              </div>

              {availability.rooms.length ===
              0 ? (
                <div className="rounded-[24px] border border-black/[0.07] bg-white p-12 text-center shadow-[0_18px_50px_rgba(0,0,0,0.04)]">
                  <BedDouble
                    size={32}
                    className="mx-auto text-[#b4915c]"
                  />

                  <h3 className="font-display mt-6 text-4xl text-[#222]">
                    {
                      extra.noRoom
                    }
                  </h3>

                  <p className="mt-4 text-sm text-black/40">
                    {
                      extra.noRoomDescription
                    }
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                  {availability.rooms.map(
                    (room) => (
                      <RoomChoice
                        key={
                          room.id
                        }
                        room={
                          room
                        }
                        nights={
                          availability.search.nights
                        }
                        selected={
                          selectedRoomId ===
                          room.id
                        }
                        onSelect={() =>
                          setSelectedRoomId(
                            room.id
                          )
                        }
                        peopleLabel={
                          texts.common.people
                        }
                        nightlyLabel={
                          extra.nightly
                        }
                        totalLabel={
                          extra.total
                        }
                        localizedName={localizedRoomName(
                          room.slug,
                          room.name
                        )}
                      />
                    )
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* =========================================================
            GUEST FORM
        ========================================================== */}
        {availability &&
          selectedRoom && (
            <section className="bg-[#e9e1d4] px-6 py-20 lg:px-12 lg:py-24">
              <div className="mx-auto grid max-w-[1390px] gap-7 lg:grid-cols-[1fr_0.58fr]">
                <form
                  onSubmit={
                    handleBooking
                  }
                  className="rounded-[26px] bg-white p-7 shadow-[0_20px_60px_rgba(0,0,0,0.05)] sm:p-10"
                >
                  <div className="flex items-center gap-4">
                    <span className="h-px w-8 bg-[#a17d4c]" />

                    <p className="text-[9px] font-semibold tracking-[0.22em] text-[#9d7b4e]">
                      {
                        extra.guestInfo
                      }
                    </p>
                  </div>

                  <h2 className="font-display mt-4 text-[46px] leading-none text-[#222]">
                    {
                      extra.completeBooking
                    }
                  </h2>

                  <div className="mt-9 grid gap-7 md:grid-cols-2">
                    <Input
                      label={
                        texts.booking.fullName
                      }
                      value={
                        fullName
                      }
                      onChange={
                        setFullName
                      }
                      icon={
                        <UserRound
                          size={16}
                        />
                      }
                      required
                    />

                    <Input
                      label={
                        texts.booking.phone
                      }
                      value={
                        phone
                      }
                      onChange={
                        setPhone
                      }
                      icon={
                        <Phone
                          size={16}
                        />
                      }
                      required
                    />

                    <Input
                      label={
                        texts.booking.email
                      }
                      value={
                        email
                      }
                      onChange={
                        setEmail
                      }
                      type="email"
                      icon={
                        <Mail
                          size={16}
                        />
                      }
                      required
                      full
                    />

                    <div className="md:col-span-2">
                      <label className="text-[8px] font-semibold tracking-[0.18em] text-[#81796e]">
                        {
                          extra.specialRequest
                        }
                      </label>

                      <textarea
                        rows={5}
                        value={
                          specialRequest
                        }
                        onChange={(
                          event
                        ) =>
                          setSpecialRequest(
                            event.target.value
                          )
                        }
                        placeholder={
                          texts.booking.notePlaceholder
                        }
                        className="mt-3 w-full resize-none rounded-[16px] border border-black/10 bg-[#f8f5ef] p-5 text-sm outline-none transition focus:border-[#b4915c]"
                      />
                    </div>
                  </div>

                  <label className="mt-7 flex cursor-pointer items-start gap-3 rounded-[16px] border border-black/[0.08] bg-[#f8f5ef] p-4 transition hover:border-[#b4915c]/40">
                    <input
                      type="checkbox"
                      checked={
                        legalAccepted
                      }
                      onChange={(
                        event
                      ) =>
                        setLegalAccepted(
                          event.target.checked
                        )
                      }
                      required
                      className="mt-[2px] h-4 w-4 shrink-0 accent-[#a9824e]"
                    />

                    <span className="text-[11px] leading-5 text-[#6f6a62]">
                      {siteCopy("Okudum ve bilgilendirildim:")} {" "}<Link
                        to="/kvkk"
                        target="_blank"
                        className="font-semibold text-[#8f6b3e] underline underline-offset-2"
                      >{siteCopy("KVKK Aydınlatma Metni")}</Link>
                      {" "}{siteCopy("ve")}{" "}
                      <Link
                        to="/rezervasyon-kosullari"
                        target="_blank"
                        className="font-semibold text-[#8f6b3e] underline underline-offset-2"
                      >{siteCopy("Rezervasyon, İptal ve İade Koşulları")}</Link>.</span>
                  </label>

                  <button
                    type="submit"
                    disabled={
                      submitting ||
                      !legalAccepted
                    }
                    className="group mt-8 flex h-16 w-full items-center justify-between rounded-[16px] bg-[#181916] px-7 text-[10px] font-semibold tracking-[0.18em] text-white transition hover:bg-[#a9824e] disabled:opacity-50"
                  >
                    {submitting
                      ? extra.creating
                      : extra.createRequest}

                    <ArrowRight
                      size={17}
                      className="transition group-hover:translate-x-1"
                    />
                  </button>
                </form>

                <aside className="h-fit rounded-[26px] bg-[#181916] p-8 text-white shadow-[0_20px_60px_rgba(0,0,0,0.10)] lg:sticky lg:top-28">
                  <span className="text-[8px] tracking-[0.2em] text-[#c5a36d]">
                    {
                      extra.summary
                    }
                  </span>

                  <h3 className="font-display mt-4 text-[42px] leading-none">
                    {localizedRoomName(
                      selectedRoom.slug,
                      selectedRoom.name
                    )}
                  </h3>

                  <div className="mt-8 divide-y divide-white/10 border-t border-white/10">
                    <InfoDark
                      label={
                        extra.entry
                      }
                      value={
                        availability.search.checkIn
                      }
                    />

                    <InfoDark
                      label={
                        extra.exit
                      }
                      value={
                        availability.search.checkOut
                      }
                    />

                    <InfoDark
                      label={
                        extra.night
                      }
                      value={String(
                        availability.search.nights
                      )}
                    />

                    <InfoDark
                      label={
                        extra.guest
                      }
                      value={`${availability.search.guests} ${texts.common.people}`}
                    />

                    <InfoDark
                      label={
                        extra.nightly
                      }
                      value={`${Number(
                        selectedRoom.base_price
                      ).toLocaleString(
                        language
                      )} ₺`}
                    />
                  </div>

                  <div className="mt-8 rounded-[18px] bg-white/[0.05] p-6">
                    <p className="text-[8px] tracking-[0.2em] text-white/35">
                      {
                        extra.total
                      }
                    </p>

                    <p className="font-display mt-2 text-[46px] leading-none text-[#d8bd92]">
                      {(
                        Number(
                          selectedRoom.base_price
                        ) *
                        availability.search.nights
                      ).toLocaleString(
                        language
                      )}{" "}
                      ₺
                    </p>
                  </div>

                  <p className="mt-6 text-[10px] leading-5 text-white/30">
                    {
                      extra.approvalNote
                    }
                  </p>
                </aside>
              </div>
            </section>
          )}
      </main>

      <Footer />
    </div>
  );
}

/* ==========================================================================
   PREMIUM CUSTOM DATE RANGE PICKER
============================================================================ */



function DateRangePicker({
  checkIn,
  checkOut,
  today,
  checkInLabel,
  checkOutLabel,
  onChange,
}: {
  checkIn: string;
  checkOut: string;
  today: string;
  checkInLabel: string;
  checkOutLabel: string;
  onChange: (
    checkIn: string,
    checkOut: string
  ) => void;
}) {
  const siteCopy = useSiteCopy();
  const { language } = useLanguage();

  const [
    open,
    setOpen,
  ] = useState(false);

  const [
    visibleMonth,
    setVisibleMonth,
  ] = useState(() => {
    const date =
      parseLocalDate(
        checkIn ||
        today
      );

    return new Date(
      date.getFullYear(),
      date.getMonth(),
      1
    );
  });

  const startDate =
    checkIn
      ? parseLocalDate(
          checkIn
        )
      : null;

  const endDate =
    checkOut
      ? parseLocalDate(
          checkOut
        )
      : null;

  const minimumDate =
    parseLocalDate(today);

  const secondMonth =
    addMonths(
      visibleMonth,
      1
    );

  const nights =
    startDate &&
    endDate
      ? differenceInDays(
          startDate,
          endDate
        )
      : 0;

  function selectDate(
    date: Date
  ) {
    if (
      date <
      minimumDate
    ) {
      return;
    }

    const iso =
      toDateString(
        date
      );

    if (
      !startDate ||
      endDate ||
      date <= startDate
    ) {
      onChange(
        iso,
        ""
      );

      return;
    }

    onChange(
      checkIn,
      iso
    );
  }

  function applyPreset(
    preset:
      | "today"
      | "tomorrow"
      | "weekend"
      | "nextWeek"
  ) {
    const base =
      new Date(
        minimumDate
      );

    let start =
      new Date(base);

    let end =
      addDays(
        base,
        1
      );

    if (
      preset ===
      "tomorrow"
    ) {
      start =
        addDays(
          base,
          1
        );

      end =
        addDays(
          base,
          2
        );
    }

    if (
      preset ===
      "weekend"
    ) {
      const day =
        base.getDay();

      const daysUntilSaturday =
        day === 6
          ? 0
          : (
              6 -
              day +
              7
            ) %
            7;

      start =
        addDays(
          base,
          daysUntilSaturday
        );

      end =
        addDays(
          start,
          2
        );
    }

    if (
      preset ===
      "nextWeek"
    ) {
      const day =
        base.getDay();

      const normalizedDay =
        day === 0
          ? 7
          : day;

      const daysUntilNextMonday =
        8 -
        normalizedDay;

      start =
        addDays(
          base,
          daysUntilNextMonday
        );

      end =
        addDays(
          start,
          4
        );
    }

    onChange(
      toDateString(
        start
      ),
      toDateString(
        end
      )
    );

    setVisibleMonth(
      new Date(
        start.getFullYear(),
        start.getMonth(),
        1
      )
    );
  }

  return (
    <div className="relative lg:col-span-2">
      <div className="grid gap-3 sm:grid-cols-2">
        <CalendarFieldButton
          label={
            checkInLabel
          }
          value={
            checkIn
          }
          active={
            open
          }
          onClick={() => {
            setVisibleMonth(
              new Date(
                (
                  startDate ||
                  minimumDate
                ).getFullYear(),
                (
                  startDate ||
                  minimumDate
                ).getMonth(),
                1
              )
            );

            setOpen(true);
          }}
        />

        <CalendarFieldButton
          label={
            checkOutLabel
          }
          value={
            checkOut
          }
          active={
            open
          }
          onClick={() => {
            const reference =
              endDate ||
              startDate ||
              minimumDate;

            setVisibleMonth(
              new Date(
                reference.getFullYear(),
                reference.getMonth(),
                1
              )
            );

            setOpen(true);
          }}
        />
      </div>

      {open && (
        <>
          <button
            type="button"
            aria-label={siteCopy("Takvimi kapat")}
            onClick={() =>
              setOpen(false)
            }
            className="fixed inset-0 z-[70] cursor-default bg-black/10 backdrop-blur-[1px]"
          />

          <div
            className="absolute left-0 top-[calc(100%+14px)] z-[80] w-[min(920px,calc(100vw-32px))] overflow-hidden rounded-[26px] border border-black/[0.08] bg-[#fbf9f5] shadow-[0_30px_90px_rgba(29,30,27,0.24)]"
            onClick={(
              event
            ) =>
              event.stopPropagation()
            }
          >
            <div className="grid lg:grid-cols-[220px_minmax(0,1fr)]">
              <aside className="border-b border-black/[0.07] bg-[#f3ece1] p-5 lg:border-b-0 lg:border-r">
                <div className="rounded-[18px] bg-white/75 p-4">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#eadfce] text-[#9d7b4e]">
                      <CalendarDays
                        size={17}
                      />
                    </span>

                    <div>
                      <p className="font-display text-[20px] leading-none text-[#222]">{siteCopy("Tarihleri Seçin")}</p>

                      <p className="mt-2 text-[10px] leading-5 text-black/40">{siteCopy("Giriş ve çıkış tarihlerini aynı takvimden seçebilirsiniz.")}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 divide-y divide-black/[0.07]">
                  <QuickDateButton
                    label={siteCopy("Bugün")}
                    onClick={() =>
                      applyPreset(
                        "today"
                      )
                    }
                  />

                  <QuickDateButton
                    label={siteCopy("Yarın")}
                    onClick={() =>
                      applyPreset(
                        "tomorrow"
                      )
                    }
                  />

                  <QuickDateButton
                    label={siteCopy("Bu Hafta Sonu")}
                    onClick={() =>
                      applyPreset(
                        "weekend"
                      )
                    }
                  />

                  <QuickDateButton
                    label={siteCopy("Gelecek Hafta")}
                    onClick={() =>
                      applyPreset(
                        "nextWeek"
                      )
                    }
                  />
                </div>
              </aside>

              <div className="min-w-0 p-4 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <button
                    type="button"
                    aria-label={siteCopy("Önceki ay")}
                    onClick={() =>
                      setVisibleMonth(
                        addMonths(
                          visibleMonth,
                          -1
                        )
                      )
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-black/45 transition hover:border-[#b4915c] hover:text-[#9d7b4e]"
                  >
                    <ChevronLeft
                      size={16}
                    />
                  </button>

                  <p className="text-[9px] font-semibold tracking-[0.18em] text-[#9d7b4e]">{siteCopy("GİRİŞ VE ÇIKIŞ TARİHİ")}</p>

                  <button
                    type="button"
                    aria-label={siteCopy("Sonraki ay")}
                    onClick={() =>
                      setVisibleMonth(
                        addMonths(
                          visibleMonth,
                          1
                        )
                      )
                    }
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-black/45 transition hover:border-[#b4915c] hover:text-[#9d7b4e]"
                  >
                    <ChevronRight
                      size={16}
                    />
                  </button>
                </div>

                <div className="grid gap-7 md:grid-cols-2">
                  <CalendarMonth
                    month={
                      visibleMonth
                    }
                    minimumDate={
                      minimumDate
                    }
                    startDate={
                      startDate
                    }
                    endDate={
                      endDate
                    }
                    onSelect={
                      selectDate
                    }
                  />

                  <div className="hidden border-l border-black/[0.06] pl-7 md:block">
                    <CalendarMonth
                      month={
                        secondMonth
                      }
                      minimumDate={
                        minimumDate
                      }
                      startDate={
                        startDate
                      }
                      endDate={
                        endDate
                      }
                      onSelect={
                        selectDate
                      }
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-4 border-t border-black/[0.07] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#f1eadf] text-[#9d7b4e]">
                      <CalendarDays
                        size={16}
                      />
                    </span>

                    <div className="min-w-0">
                      <p className="text-[8px] font-semibold tracking-[0.16em] text-black/30">{siteCopy("SEÇİLEN TARİHLER")}</p>

                      <p className="mt-1 truncate text-[12px] font-medium text-[#333]">
                        {checkIn
                          ? formatLongDate(checkIn, language)
                          : siteCopy("Giriş seçilmedi")}

                        <span className="mx-2 text-[#b4915c]">
                          →
                        </span>

                        {checkOut
                          ? formatLongDate(checkOut, language)
                          : siteCopy("Çıkış seçilmedi")}

                        {nights >
                          0 && (
                          <span className="ml-3 text-black/35">
                            · {nights}{" " + siteCopy("gece")}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={
                      !checkIn ||
                      !checkOut
                    }
                    onClick={() =>
                      setOpen(false)
                    }
                    className="flex h-12 shrink-0 items-center justify-between gap-6 rounded-[14px] bg-[#a9824e] px-6 text-[8px] font-semibold tracking-[0.16em] text-white transition hover:bg-[#181916] disabled:cursor-not-allowed disabled:opacity-35"
                  >{siteCopy("TARİHLERİ UYGULA")}<ArrowRight
                      size={14}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function CalendarFieldButton({
  label,
  value,
  active,
  onClick,
}: {
  label: string;
  value: string;
  active: boolean;
  onClick: () => void;
}) {
  const siteCopy = useSiteCopy();
  const { language } = useLanguage();

  return (
    <button
      type="button"
      onClick={
        onClick
      }
      className={`group flex min-h-[86px] items-center gap-4 rounded-[18px] border bg-white px-4 text-left transition ${
        active
          ? "border-[#c7a36d] shadow-[0_10px_30px_rgba(181,145,92,0.13)]"
          : "border-black/[0.05] hover:border-[#b4915c]/45 hover:shadow-[0_10px_28px_rgba(0,0,0,0.05)]"
      }`}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#f1eadf] text-[#2a2b28]">
        <CalendarDays
          size={18}
        />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[7px] font-semibold tracking-[0.22em] text-[#81796e]">
          {label}
        </span>

        <span
          className={`mt-1 block truncate text-[15px] font-semibold leading-none ${
            value
              ? "text-[#222]"
              : "text-black/30"
          }`}
        >
          {value
            ? formatLongDate(value, language)
            : siteCopy("Tarih Seçin")}
        </span>
      </span>

      <ChevronDown
        size={15}
        className={`shrink-0 text-black/35 transition ${
          active
            ? "rotate-180"
            : ""
        }`}
      />
    </button>
  );
}

function QuickDateButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={
        onClick
      }
      className="flex w-full items-center gap-3 py-4 text-left text-[11px] font-medium text-[#3f3b35] transition hover:translate-x-1 hover:text-[#9d7b4e]"
    >
      <CalendarDays
        size={15}
        className="text-[#a9824e]"
      />

      {label}
    </button>
  );
}

function CalendarMonth({
  month,
  minimumDate,
  startDate,
  endDate,
  onSelect,
}: {
  month: Date;
  minimumDate: Date;
  startDate: Date | null;
  endDate: Date | null;
  onSelect: (
    date: Date
  ) => void;
}) {
  const { language } = useLanguage();
  const monthNames = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(language, { month: "long", calendar: "gregory" }).format(new Date(2024, i, 1)));
  const weekdayNames = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(language, { weekday: "short" }).format(new Date(2024, 0, 1 + i)));
  const days =
    buildCalendarDays(
      month
    );

  return (
    <div>
      <h3 className="font-display mb-5 text-center text-[24px] leading-none text-[#222]">
        {
          monthNames[
            month.getMonth()
          ]
        }{" "}
        {
          month.getFullYear()
        }
      </h3>

      <div className="grid grid-cols-7 gap-y-2">
        {weekdayNames.map(
          (day) => (
            <div
              key={
                day
              }
              className="pb-2 text-center text-[8px] font-semibold tracking-[0.08em] text-black/30"
            >
              {day}
            </div>
          )
        )}

        {days.map(
          (
            date,
            index
          ) => {
            if (!date) {
              return (
                <div
                  key={`blank-${index}`}
                  className="h-9"
                />
              );
            }

            const disabled =
              date <
              minimumDate;

            const isStart =
              startDate
                ? sameDay(
                    date,
                    startDate
                  )
                : false;

            const isEnd =
              endDate
                ? sameDay(
                    date,
                    endDate
                  )
                : false;

            const inRange =
              Boolean(
                startDate &&
                endDate &&
                date >
                  startDate &&
                date <
                  endDate
              );

            const isToday =
              sameDay(
                date,
                minimumDate
              );

            return (
              <div
                key={
                  toDateString(
                    date
                  )
                }
                className={`relative flex h-9 items-center justify-center ${
                  inRange
                    ? "bg-[#eadfce]"
                    : ""
                }`}
              >
                <button
                  type="button"
                  disabled={
                    disabled
                  }
                  onClick={() =>
                    onSelect(
                      date
                    )
                  }
                  className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-[11px] transition ${
                    isStart ||
                    isEnd
                      ? "bg-[#a9824e] font-semibold text-white shadow-[0_6px_16px_rgba(169,130,78,0.28)]"
                      : inRange
                      ? "rounded-none bg-transparent text-[#463c31]"
                      : disabled
                      ? "cursor-not-allowed text-black/15"
                      : isToday
                      ? "border border-[#b4915c] font-semibold text-[#9d7b4e]"
                      : "text-[#38342f] hover:bg-[#f1eadf]"
                  }`}
                >
                  {
                    date.getDate()
                  }
                </button>
              </div>
            );
          }
        )}
      </div>
    </div>
  );
}

function buildCalendarDays(
  month: Date
): (
  | Date
  | null
)[] {
  const year =
    month.getFullYear();

  const monthIndex =
    month.getMonth();

  const firstDay =
    new Date(
      year,
      monthIndex,
      1
    );

  const lastDay =
    new Date(
      year,
      monthIndex +
        1,
      0
    );

  const mondayFirstOffset =
    (
      firstDay.getDay() +
      6
    ) %
    7;

  const days:
    (
      | Date
      | null
    )[] = [];

  for (
    let index = 0;
    index <
    mondayFirstOffset;
    index++
  ) {
    days.push(
      null
    );
  }

  for (
    let day = 1;
    day <=
    lastDay.getDate();
    day++
  ) {
    days.push(
      new Date(
        year,
        monthIndex,
        day
      )
    );
  }

  return days;
}

function parseLocalDate(
  value: string
) {
  const normalized =
    String(value || "")
      .slice(0, 10);

  const [
    year,
    month,
    day,
  ] =
    normalized
      .split("-")
      .map(Number);

  return new Date(
    year,
    month - 1,
    day
  );
}

function toDateString(
  date: Date
) {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() +
        1
    ).padStart(
      2,
      "0"
    );

  const day =
    String(
      date.getDate()
    ).padStart(
      2,
      "0"
    );

  return `${year}-${month}-${day}`;
}

function addDays(
  date: Date,
  amount: number
) {
  const result =
    new Date(date);

  result.setDate(
    result.getDate() +
      amount
  );

  return result;
}

function addMonths(
  date: Date,
  amount: number
) {
  return new Date(
    date.getFullYear(),
    date.getMonth() +
      amount,
    1
  );
}

function differenceInDays(
  start: Date,
  end: Date
) {
  const oneDay =
    1000 *
    60 *
    60 *
    24;

  return Math.round(
    (
      end.getTime() -
      start.getTime()
    ) /
      oneDay
  );
}

function sameDay(
  first: Date,
  second: Date
) {
  return (
    first.getFullYear() ===
      second.getFullYear() &&
    first.getMonth() ===
      second.getMonth() &&
    first.getDate() ===
      second.getDate()
  );
}

function formatLongDate(
  value: string, language: string
) {
  const date =
    parseLocalDate(
      value
    );

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "-";
  }

  return new Intl.DateTimeFormat(
    language,
    {
      day: "2-digit",
      month: "long",
      year: "numeric", calendar: "gregory",
    }
  ).format(date);
}

/* ==========================================================================
   GUEST COUNTER
============================================================================ */

function GuestCounter({
  label,
  value,
  icon,
  min,
  onMinus,
  onPlus,
}: {
  label: string;
  value: number;
  icon:
    React.ReactNode;
  min: number;
  onMinus: () => void;
  onPlus: () => void;
}) {
  const siteCopy = useSiteCopy();
  return (
    <div className="flex min-h-[86px] items-center gap-3 rounded-[18px] border border-black/[0.05] bg-white px-4 transition hover:border-[#b4915c]/45 hover:shadow-[0_10px_28px_rgba(0,0,0,0.05)]">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#f1eadf] text-[#2a2b28]">
        {icon}
      </span>

      <div className="min-w-0 flex-1">
        <span className="block text-[7px] font-semibold tracking-[0.22em] text-[#81796e]">
          {label}
        </span>

        <span className="font-display mt-1 block text-[24px] leading-none text-[#222]">
          {value}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={
            onMinus
          }
          disabled={
            value <= min
          }
          aria-label={`${label}: ${siteCopy("azalt")}`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] text-black/50 transition hover:border-[#b4915c] hover:text-[#9d7b4e] disabled:cursor-not-allowed disabled:opacity-25"
        >
          <Minus
            size={12}
          />
        </button>

        <button
          type="button"
          onClick={
            onPlus
          }
          aria-label={`${label}: ${siteCopy("artır")}`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] text-black/50 transition hover:border-[#b4915c] hover:text-[#9d7b4e]"
        >
          <Plus
            size={12}
          />
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   GUEST INPUT
============================================================================ */

function Input({
  label,
  value,
  onChange,
  icon,
  type = "text",
  required,
  full,
}: {
  label: string;
  value: string;
  onChange: (
    value: string
  ) => void;
  icon:
    React.ReactNode;
  type?: string;
  required?: boolean;
  full?: boolean;
}) {
  return (
    <label
      className={
        full
          ? "md:col-span-2"
          : ""
      }
    >
      <span className="text-[8px] font-semibold tracking-[0.18em] text-[#81796e]">
        {label}
      </span>

      <span className="mt-3 flex h-14 items-center gap-3 rounded-[14px] border border-black/[0.08] bg-[#fbf9f5] px-4 transition focus-within:border-[#b4915c]">
        <span className="text-[#9d7b4e]">
          {icon}
        </span>

        <input
          type={type}
          value={value}
          required={
            required
          }
          onChange={(
            event
          ) =>
            onChange(
              event.target.value
            )
          }
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#333] outline-none"
        />
      </span>
    </label>
  );
}

/* ==========================================================================
   AVAILABLE ROOM CARD
============================================================================ */

function RoomChoice({
  room,
  nights,
  selected,
  onSelect,
  peopleLabel,
  nightlyLabel,
  totalLabel,
  localizedName,
}: {
  room: AvailableRoom;
  nights: number;
  selected: boolean;
  onSelect: () => void;
  peopleLabel: string;
  nightlyLabel: string;
  totalLabel: string;
  localizedName: string;
}) {
  const { language } = useLanguage();
  const local =
    localRooms.find(
      (item) =>
        item.slug ===
        room.slug
    );

  return (
    <button
      type="button"
      onClick={
        onSelect
      }
      className={`group overflow-hidden rounded-[24px] border text-left transition duration-300 ${
        selected
          ? "border-[#b4915c] bg-white shadow-[0_20px_55px_rgba(0,0,0,0.10)]"
          : "border-black/[0.07] bg-white hover:-translate-y-1 hover:border-[#b4915c]/50 hover:shadow-[0_20px_50px_rgba(0,0,0,0.07)]"
      }`}
    >
      {local?.image && (
        <div className="relative h-[250px] overflow-hidden">
          <img
            src={
              local.image
            }
            alt={
              localizedName
            }
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />

          <span
            className={`absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur ${
              selected
                ? "border-[#b4915c] bg-[#b4915c] text-white"
                : "border-white/40 bg-black/20 text-white"
            }`}
          >
            {selected && (
              <Check
                size={15}
              />
            )}
          </span>
        </div>
      )}

      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-5">
          <div>
            <p className="font-display text-[34px] leading-none text-[#222]">
              {
                localizedName
              }
            </p>

            <div className="mt-4 flex flex-wrap gap-5 text-[10px] text-black/40">
              <span className="flex items-center gap-2">
                <UsersRound
                  size={14}
                />

                {
                  room.capacity
                }{" "}
                {
                  peopleLabel
                }
              </span>

              {room.size && (
                <span>
                  {
                    room.size
                  }{" "}
                  m²
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <p className="text-[7px] font-semibold tracking-[0.15em] text-black/30">
              {
                nightlyLabel
              }
            </p>

            <p className="font-display mt-1 text-[29px] leading-none text-[#9d7b4e]">
              {Number(
                room.base_price
              ).toLocaleString(
                language
              )}{" "}
              ₺
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-black/[0.07] pt-5">
          <p className="text-[8px] font-semibold tracking-[0.15em] text-black/30">
            {
              totalLabel
            }
          </p>

          <p className="font-display text-[25px] text-[#222]">
            {(
              Number(
                room.base_price
              ) *
              nights
            ).toLocaleString(
              language
            )}{" "}
            ₺
          </p>
        </div>
      </div>
    </button>
  );
}

/* ==========================================================================
   SUMMARY ROWS
============================================================================ */

function ReservationDetail({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="border-b border-black/[0.07] px-5 py-5 md:min-h-[104px] md:border-r md:px-7 md:py-6 md:[&:nth-child(even)]:border-r-0">
      <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-[#8b8378]">
        {label}
      </p>

      <p
        className={`mt-2 break-words text-[15px] font-semibold leading-6 sm:text-[16px] ${
          highlight
            ? "text-[#9d7440]"
            : "text-[#292a26]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function InfoDark({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-5 py-4 text-xs">
      <span className="text-white/35">
        {label}
      </span>

      <span className="text-right text-white/75">
        {value}
      </span>
    </div>
  );
}



export default Booking;
