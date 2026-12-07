const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:4000/api";

/*
|--------------------------------------------------------------------------
| COMMON TYPES
|--------------------------------------------------------------------------
*/

export type ApiRoomImage = {
  id: number;

  image_url: string;

  sort_order: number;

  is_cover: boolean;
};

export type ApiRoom = {
  id: number;

  slug: string;

  name: string;

  description:
    | string
    | null;

  capacity: number;

  size:
    | number
    | null;

  bed:
    | string
    | null;

  base_price:
    | string
    | number;

  active?: boolean;

  cover_image?:
    | string
    | null;

  images?:
    ApiRoomImage[];
};
/*
|--------------------------------------------------------------------------
| PUBLIC - ROOMS
|--------------------------------------------------------------------------
*/

export async function getRooms(): Promise<ApiRoom[]> {
  const response =
    await fetch(
      `${API_URL}/rooms`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Odalar alınamadı."
    );
  }

  return data.rooms;
}

export async function getRoom(
  slug: string
): Promise<ApiRoom> {
  const response =
    await fetch(
      `${API_URL}/rooms/${encodeURIComponent(
        slug
      )}`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Oda bulunamadı."
    );
  }

  return data.room;
}

/*
|--------------------------------------------------------------------------
| PUBLIC - HOTEL INFO
|--------------------------------------------------------------------------
*/

export type HotelInfo = {
  id: number;

  hotel_name: string;

  phone:
    | string
    | null;

  email:
    | string
    | null;

  address:
    | string
    | null;

  city:
    | string
    | null;

  country:
    | string
    | null;

  whatsapp:
    | string
    | null;

  instagram:
    | string
    | null;

  maps_url:
    | string
    | null;

  breakfast_start:
    | string
    | null;

  breakfast_end:
    | string
    | null;

  reception_text:
    | string
    | null;

  updated_at: string;
};

export async function getHotelInfo(): Promise<HotelInfo> {
  const response =
    await fetch(
      `${API_URL}/hotel`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Otel bilgileri alınamadı."
    );
  }

  return data.hotel;
}

/*
|--------------------------------------------------------------------------
| PUBLIC - CONTACT
|--------------------------------------------------------------------------
*/

export type ContactFormData = {
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactResponse = {
  success: boolean;
  message: string;

  contact?: {
    id:
      | string
      | number;

    full_name: string;

    phone:
      | string
      | null;

    email: string;
    subject: string;
    message: string;
    status: string;
    created_at: string;
  };
};

export async function sendContactMessage(
  formData: ContactFormData
): Promise<ContactResponse> {
  const response =
    await fetch(
      `${API_URL}/contact`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            formData
          ),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Mesaj gönderilemedi."
    );
  }

  return data;
}

/*
|--------------------------------------------------------------------------
| PUBLIC - BOOKING TYPES
|--------------------------------------------------------------------------
*/

export type AvailableRoom = {
  id: number;
  slug: string;
  name: string;

  description:
    | string
    | null;

  capacity: number;

  size:
    | number
    | null;

  bed:
    | string
    | null;

  base_price:
    | number
    | string;

  active: boolean;
};

export type AvailabilityResult = {
  search: {
    checkIn: string;
    checkOut: string;

    adults: number;
    children: number;

    guests: number;
    nights: number;
  };

  rooms:
    AvailableRoom[];
};

export type CreateHotelBookingData = {
  roomId: number;

  checkIn: string;
  checkOut: string;

  adults: number;
  children: number;

  fullName: string;
  phone: string;
  email: string;

  specialRequest: string;
};

export type CreatedBooking = {
  id: number;

  booking_code: string;

  room_id: number;

  full_name: string;
  phone: string;
  email: string;

  adults: number;
  children: number;

  check_in: string;
  check_out: string;

  nights: number;

  special_request:
    | string
    | null;

  total_price:
    | string
    | number;

  status:
    | "pending"
    | "confirmed"
    | "cancelled";

  created_at: string;

  room: {
    id: number;
    slug: string;
    name: string;

    base_price:
      | string
      | number;
  };
};

/*
|--------------------------------------------------------------------------
| PUBLIC - AVAILABILITY
|--------------------------------------------------------------------------
*/

export async function checkBookingAvailability(
  data: {
    checkIn: string;
    checkOut: string;

    adults: number;
    children: number;
  }
): Promise<AvailabilityResult> {
  const response =
    await fetch(
      `${API_URL}/bookings/availability`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            data
          ),
      }
    );

  const result =
    await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ||
        "Müsaitlik kontrolü yapılamadı."
    );
  }

  return {
    search:
      result.search,

    rooms:
      result.rooms,
  };
}

/*
|--------------------------------------------------------------------------
| ESKİ UYUMLULUK - GET AVAILABILITY
|--------------------------------------------------------------------------
|
| Eski sayfalardan biri getAvailability kullanıyorsa
| yeni availability sistemine yönlendirir.
|
|--------------------------------------------------------------------------
*/

export async function getAvailability(
  checkIn: string,
  checkOut: string,
  guests: number
): Promise<ApiRoom[]> {
  const result =
    await checkBookingAvailability(
      {
        checkIn,
        checkOut,

        adults:
          Math.max(
            1,
            guests
          ),

        children: 0,
      }
    );

  return result.rooms;
}

/*
|--------------------------------------------------------------------------
| PUBLIC - CREATE BOOKING
|--------------------------------------------------------------------------
*/

export async function createHotelBooking(
  data: CreateHotelBookingData
): Promise<CreatedBooking> {
  const response =
    await fetch(
      `${API_URL}/bookings`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            data
          ),
      }
    );

  const result =
    await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ||
        "Rezervasyon oluşturulamadı."
    );
  }

  return result.booking;
}

/*
|--------------------------------------------------------------------------
| ESKİ createBooking UYUMLULUĞU
|--------------------------------------------------------------------------
|
| Eski bir component createBooking import ediyorsa
| proje kırılmasın diye aynı yeni sistemi kullanır.
|
|--------------------------------------------------------------------------
*/

export type CreateBookingData =
  CreateHotelBookingData;

export type BookingResponse = {
  success: boolean;

  message: string;

  booking:
    CreatedBooking;
};

export async function createBooking(
  bookingData:
    CreateBookingData
): Promise<BookingResponse> {
  const response =
    await fetch(
      `${API_URL}/bookings`,
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            bookingData
          ),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Rezervasyon oluşturulamadı."
    );
  }

  return data;
}

/*
|--------------------------------------------------------------------------
| PUBLIC - GET BOOKING BY CODE
|--------------------------------------------------------------------------
|
| Bu endpoint backend'de daha sonra aktif edilecek.
| Şimdilik eski importlar kırılmasın diye fonksiyon korunuyor.
|
|--------------------------------------------------------------------------
*/

export async function getBooking(
  bookingCode: string
): Promise<CreatedBooking> {
  const response =
    await fetch(
      `${API_URL}/bookings/${encodeURIComponent(
        bookingCode
      )}`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Rezervasyon bulunamadı."
    );
  }

  return data.booking;
}

/*
|--------------------------------------------------------------------------
| ADMIN USER
|--------------------------------------------------------------------------
*/

export type AdminUser = {
  id: number;

  fullName: string;

  email: string;

  role: string;

  lastLoginAt?:
    | string
    | null;

  createdAt?:
    string;
};

export type AdminLoginResponse = {
  success: boolean;

  message: string;

  admin:
    AdminUser;
};

/*
|--------------------------------------------------------------------------
| ADMIN - LOGIN
|--------------------------------------------------------------------------
*/

export async function adminLogin(
  email: string,
  password: string
): Promise<AdminLoginResponse> {
  const response =
    await fetch(
      `${API_URL}/admin/login`,
      {
        method: "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            email,
            password,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Admin girişi yapılamadı."
    );
  }

  return data;
}

/*
|--------------------------------------------------------------------------
| ADMIN - ME
|--------------------------------------------------------------------------
*/

export async function getAdminMe(): Promise<AdminUser | null> {
  const response =
    await fetch(
      `${API_URL}/admin/me`,
      {
        credentials:
          "include",
      }
    );

  if (
    response.status ===
    401
  ) {
    return null;
  }

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Admin bilgileri alınamadı."
    );
  }

  return data.admin;
}

/*
|--------------------------------------------------------------------------
| ADMIN - LOGOUT
|--------------------------------------------------------------------------
*/

export async function adminLogout(): Promise<void> {
  const response =
    await fetch(
      `${API_URL}/admin/logout`,
      {
        method: "POST",

        credentials:
          "include",
      }
    );

  if (!response.ok) {
    const data =
      await response.json();

    throw new Error(
      data.message ||
        "Çıkış yapılamadı."
    );
  }
}

/*
|--------------------------------------------------------------------------
| ADMIN - CHANGE PASSWORD
|--------------------------------------------------------------------------
*/

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<string> {
  const response =
    await fetch(
      `${API_URL}/admin/change-password`,
      {
        method: "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            currentPassword,
            newPassword,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Şifre değiştirilemedi."
    );
  }

  return data.message;
}

/*
|--------------------------------------------------------------------------
| ADMIN - HOTEL
|--------------------------------------------------------------------------
*/

export type UpdateHotelInfoData = {
  hotelName: string;

  phone: string;
  email: string;

  address: string;
  city: string;
  country: string;

  whatsapp: string;
  instagram: string;

  mapsUrl: string;

  breakfastStart: string;
  breakfastEnd: string;

  receptionText: string;
};

export async function updateHotelInfo(
  formData:
    UpdateHotelInfoData
): Promise<{
  success: boolean;

  message: string;

  hotel: HotelInfo;
}> {
  const response =
    await fetch(
      `${API_URL}/admin/hotel`,
      {
        method: "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            formData
          ),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Otel bilgileri güncellenemedi."
    );
  }

  return data;
}

/*
|--------------------------------------------------------------------------
| ADMIN - ROOMS
|--------------------------------------------------------------------------
*/

export type AdminRoomImage = {
  id: number;
  room_id: number;
  image_url: string;
  sort_order: number;
  is_cover: boolean;
  created_at?: string;
};

export type AdminRoom = {
  id: number;
  slug: string;
  name: string;

  description:
    | string
    | null;

  capacity: number;

  size:
    | number
    | null;

  bed:
    | string
    | null;

  base_price:
    | string
    | number;

  active: boolean;

  images:
    AdminRoomImage[];
};

export type UpdateAdminRoomData = {
  name: string;

  description: string;

  capacity: number;

  size: number;

  bed: string;

  basePrice: number;

  active: boolean;
};

export async function getAdminRooms(): Promise<AdminRoom[]> {
  const response =
    await fetch(
      `${API_URL}/admin/rooms`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Odalar alınamadı."
    );
  }

  return data.rooms;
}

export async function updateAdminRoom(
  roomId: number,

  formData:
    UpdateAdminRoomData
): Promise<{
  success: boolean;

  message: string;

  room: AdminRoom;
}> {
  const response =
    await fetch(
      `${API_URL}/admin/rooms/${roomId}`,
      {
        method: "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            formData
          ),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Oda güncellenemedi."
    );
  }

  return data;
}

/*
|--------------------------------------------------------------------------
| ADMIN - MESSAGES
|--------------------------------------------------------------------------
*/

export type AdminMessageStatus =
  | "new"
  | "read";

export type AdminContactMessage = {
  id: number;

  full_name: string;

  phone:
    | string
    | null;

  email: string;

  subject: string;

  message: string;

  status:
    AdminMessageStatus;

  created_at: string;
};

export type AdminMessageCounts = {
  total: number;

  new: number;

  read: number;
};

export async function getAdminMessages(): Promise<{
  messages:
    AdminContactMessage[];

  counts:
    AdminMessageCounts;
}> {
  const response =
    await fetch(
      `${API_URL}/admin/messages`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Mesajlar alınamadı."
    );
  }

  return {
    messages:
      data.messages,

    counts:
      data.counts,
  };
}

export async function updateAdminMessageStatus(
  messageId: number,

  status:
    AdminMessageStatus
): Promise<AdminContactMessage> {
  const response =
    await fetch(
      `${API_URL}/admin/messages/${messageId}/status`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            status,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Mesaj durumu değiştirilemedi."
    );
  }

  return data.contactMessage;
}

export async function deleteAdminMessage(
  messageId: number
): Promise<string> {
  const response =
    await fetch(
      `${API_URL}/admin/messages/${messageId}`,
      {
        method: "DELETE",

        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Mesaj silinemedi."
    );
  }

  return data.message;
}

/*
|--------------------------------------------------------------------------
| ADMIN - DASHBOARD
|--------------------------------------------------------------------------
*/

export type AdminDashboardBookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled";

export type AdminDashboardRecentBooking = {
  id: number;

  booking_code:
    | string
    | null;

  full_name:
    | string
    | null;

  phone:
    | string
    | null;

  email:
    | string
    | null;

  check_in:
    | string
    | null;

  check_out:
    | string
    | null;

  nights:
    | number
    | null;

  adults:
    | number
    | null;

  children:
    | number
    | null;

  total_price:
    | string
    | number
    | null;

  status:
    AdminDashboardBookingStatus;

  created_at: string;

  room_name:
    | string
    | null;

  room_slug:
    | string
    | null;
};

export type AdminDashboardData = {
  rooms: {
    total: number;
    active: number;
    inactive: number;
  };

  messages: {
    total: number;
    new: number;
    read: number;
  };

  bookings: {
    total: number;

    pending: number;

    confirmed: number;

    cancelled: number;

    todayCheckIns: number;

    todayCheckOuts: number;

    upcoming: number;
  };

  recentMessages: {
    id: number;

    full_name: string;

    email: string;

    subject: string;

    status:
      | "new"
      | "read";

    created_at: string;
  }[];

  recentBookings:
    AdminDashboardRecentBooking[];
};

export async function getAdminDashboard(): Promise<AdminDashboardData> {
  const response =
    await fetch(
      `${API_URL}/admin/dashboard`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Dashboard bilgileri alınamadı."
    );
  }

  return data.dashboard;
}

/*
|--------------------------------------------------------------------------
| ADMIN - BOOKINGS
|--------------------------------------------------------------------------
*/

export type AdminBookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled";

export type AdminBooking = {
  id: number;

  booking_code:
    string;

  room_id: number;

  room_name:
    | string
    | null;

  room_slug:
    | string
    | null;

  full_name: string;

  phone: string;

  email: string;

  adults: number;

  children: number;

  check_in: string;

  check_out: string;

  nights: number;

  special_request:
    | string
    | null;

  total_price:
    | string
    | number;

  status:
    AdminBookingStatus;

  created_at: string;

  updated_at: string;
};

export type AdminBookingCounts = {
  total: number;

  pending: number;

  confirmed: number;

  cancelled: number;
};

export async function getAdminBookings(
  status:
    | AdminBookingStatus
    | "all" = "all"
): Promise<{
  bookings:
    AdminBooking[];

  counts:
    AdminBookingCounts;
}> {
  const response =
    await fetch(
      `${API_URL}/admin/bookings?status=${encodeURIComponent(
        status
      )}`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Rezervasyonlar alınamadı."
    );
  }

  return {
    bookings:
      data.bookings,

    counts:
      data.counts,
  };
}

export async function updateAdminBookingStatus(
  bookingId: number,

  status:
    AdminBookingStatus
): Promise<AdminBooking> {
  const response =
    await fetch(
      `${API_URL}/admin/bookings/${bookingId}/status`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            status,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Rezervasyon durumu değiştirilemedi."
    );
  }

  return data.booking;
}
/*
|--------------------------------------------------------------------------
| MEDIA URL
|--------------------------------------------------------------------------
*/

const API_ORIGIN =
  API_URL.replace(
    /\/api\/?$/,
    ""
  );

export function getMediaUrl(
  imageUrl:
    | string
    | null
    | undefined
) {
  if (!imageUrl) {
    return "";
  }

  if (
    imageUrl.startsWith(
      "http://"
    ) ||
    imageUrl.startsWith(
      "https://"
    )
  ) {
    return imageUrl;
  }

  return `${API_ORIGIN}${
    imageUrl.startsWith("/")
      ? imageUrl
      : `/${imageUrl}`
  }`;
}

/*
|--------------------------------------------------------------------------
| ADMIN ROOM IMAGES
|--------------------------------------------------------------------------
*/

export async function uploadAdminRoomImages(
  roomId: number,
  files: File[]
): Promise<AdminRoomImage[]> {
  const formData =
    new FormData();

  files.forEach(
    (file) => {
      formData.append(
        "images",
        file
      );
    }
  );

  const response =
    await fetch(
      `${API_URL}/admin/rooms/${roomId}/images`,
      {
        method: "POST",
        credentials:
          "include",
        body: formData,
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Fotoğraflar yüklenemedi."
    );
  }

  return data.images;
}

export async function setAdminRoomCover(
  roomId: number,
  imageId: number
): Promise<AdminRoomImage[]> {
  const response =
    await fetch(
      `${API_URL}/admin/rooms/${roomId}/images/${imageId}/cover`,
      {
        method: "PATCH",
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Kapak fotoğrafı değiştirilemedi."
    );
  }

  return data.images;
}

export async function reorderAdminRoomImages(
  roomId: number,
  imageIds: number[]
): Promise<AdminRoomImage[]> {
  const response =
    await fetch(
      `${API_URL}/admin/rooms/${roomId}/images/reorder`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            imageIds,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Fotoğraflar sıralanamadı."
    );
  }

  return data.images;
}

export async function deleteAdminRoomImage(
  roomId: number,
  imageId: number
): Promise<AdminRoomImage[]> {
  const response =
    await fetch(
      `${API_URL}/admin/rooms/${roomId}/images/${imageId}`,
      {
        method: "DELETE",
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Fotoğraf silinemedi."
    );
  }

  return data.images;
}

/*
|--------------------------------------------------------------------------
| HOTEL GALLERY
|--------------------------------------------------------------------------
*/

export type AdminGalleryCategory =
  | "hero"
  | "kutahya"
  | "lobi"
  | "restoran"
  | "kahvalti"
  | "genel";

export type AdminGalleryImage = {
  id: number;

  category:
    AdminGalleryCategory;

  title:
    | string
    | null;

  image_url: string;

  sort_order: number;

  active: boolean;

  created_at: string;
};

export async function getAdminGallery(): Promise<
  AdminGalleryImage[]
> {
  const response =
    await fetch(
      `${API_URL}/admin/gallery`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Galeri alınamadı."
    );
  }

  return data.images;
}

export async function uploadAdminGalleryImages(
  category:
    AdminGalleryCategory,
  files: File[]
): Promise<void> {
  const formData =
    new FormData();

  formData.append(
    "category",
    category
  );

  files.forEach(
    (file) => {
      formData.append(
        "images",
        file
      );
    }
  );

  const response =
    await fetch(
      `${API_URL}/admin/gallery/upload`,
      {
        method: "POST",

        credentials:
          "include",

        body:
          formData,
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Görseller yüklenemedi."
    );
  }
}

export async function setAdminGalleryImageActive(
  imageId: number,
  active: boolean
): Promise<AdminGalleryImage> {
  const response =
    await fetch(
      `${API_URL}/admin/gallery/${imageId}/active`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            active,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Görsel durumu değiştirilemedi."
    );
  }

  return data.image;
}

export async function reorderAdminGalleryImages(
  imageIds: number[]
): Promise<void> {
  const response =
    await fetch(
      `${API_URL}/admin/gallery/reorder`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            imageIds,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Galeri sıralanamadı."
    );
  }
}

export async function deleteAdminGalleryImage(
  imageId: number
): Promise<void> {
  const response =
    await fetch(
      `${API_URL}/admin/gallery/${imageId}`,
      {
        method: "DELETE",

        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Görsel silinemedi."
    );
  }
}

/*
|--------------------------------------------------------------------------
| PUBLIC HOTEL GALLERY
|--------------------------------------------------------------------------
*/

export type PublicGalleryCategory =
  | "hero"
  | "kutahya"
  | "lobi"
  | "restoran"
  | "kahvalti"
  | "genel";

export type PublicGalleryImage = {
  id: number;

  category:
    PublicGalleryCategory;

  title:
    | string
    | null;

  image_url: string;

  sort_order: number;

  active: boolean;

  created_at?: string;
};

export async function getHotelGallery(
  category?:
    PublicGalleryCategory
): Promise<
  PublicGalleryImage[]
> {
  const params =
    category
      ? `?category=${encodeURIComponent(
          category
        )}`
      : "";

  const response =
    await fetch(
      `${API_URL}/gallery${params}`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Otel galerisi alınamadı."
    );
  }

  return data.images;
}

/*
|--------------------------------------------------------------------------
| HOTEL SERVICES
|--------------------------------------------------------------------------
*/

export type HotelServiceIcon =
  | "wifi"
  | "coffee"
  | "clock"
  | "car";

export type HotelService = {
  id: number;

  service_key: string;

  title: string;

  description: string;

  icon:
    HotelServiceIcon;

  sort_order: number;
};

export type AdminHotelService =
  HotelService & {
    active: boolean;

    created_at?: string;

    updated_at?: string;
  };

export type UpdateAdminServiceData =
  {
    title: string;

    description: string;

    icon:
      HotelServiceIcon;

    active: boolean;
  };

/*
|--------------------------------------------------------------------------
| PUBLIC SERVICES
|--------------------------------------------------------------------------
*/

export async function getServices(): Promise<
  HotelService[]
> {
  const response =
    await fetch(
      `${API_URL}/services`
    );

  const data =
    await response.json();

  if (
    !response.ok
  ) {
    throw new Error(
      data.message ||
        "Hizmetler alınamadı."
    );
  }

  return Array.isArray(
    data.services
  )
    ? data.services
    : [];
}

/*
|--------------------------------------------------------------------------
| ADMIN SERVICES
|--------------------------------------------------------------------------
*/

export async function getAdminServices(): Promise<
  AdminHotelService[]
> {
  const response =
    await fetch(
      `${API_URL}/admin/services`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (
    !response.ok
  ) {
    throw new Error(
      data.message ||
        "Hizmetler alınamadı."
    );
  }

  return Array.isArray(
    data.services
  )
    ? data.services
    : [];
}

export async function updateAdminService(
  serviceId: number,
  formData:
    UpdateAdminServiceData
): Promise<{
  success: boolean;
  message: string;
  service:
    AdminHotelService;
}> {
  const response =
    await fetch(
      `${API_URL}/admin/services/${serviceId}`,
      {
        method: "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            formData
          ),
      }
    );

  const data =
    await response.json();

  if (
    !response.ok
  ) {
    throw new Error(
      data.message ||
        "Hizmet güncellenemedi."
    );
  }

  return data;
}

export async function reorderAdminServices(
  serviceIds: number[]
): Promise<
  AdminHotelService[]
> {
  const response =
    await fetch(
      `${API_URL}/admin/services/reorder`,
      {
        method:
          "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            serviceIds,
          }),
      }
    );

  const data =
    await response.json();

  if (
    !response.ok
  ) {
    throw new Error(
      data.message ||
        "Hizmet sırası değiştirilemedi."
    );
  }

  return Array.isArray(
    data.services
  )
    ? data.services
    : [];
}

/*
|--------------------------------------------------------------------------
| HOME PAGE CONTENT
|--------------------------------------------------------------------------
*/

export type HomeContent =
  Record<string, string>;

export async function getHomeContent(
  language = "tr"
): Promise<HomeContent> {
  const response =
    await fetch(
      `${API_URL}/home-content?language=${encodeURIComponent(
        language
      )}`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Ana sayfa içerikleri alınamadı."
    );
  }

  return (
    data.content || {}
  );
}

export async function getAdminHomeContent(
  language = "tr"
): Promise<HomeContent> {
  const response =
    await fetch(
      `${API_URL}/admin/home-content?language=${encodeURIComponent(
        language
      )}`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Ana sayfa içerikleri alınamadı."
    );
  }

  return (
    data.content || {}
  );
}

export async function updateAdminHomeContent(
  content: HomeContent,
  language = "tr"
): Promise<string> {
  const response =
    await fetch(
      `${API_URL}/admin/home-content`,
      {
        method: "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            language,
            content,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Ana sayfa içerikleri kaydedilemedi."
    );
  }

  return (
    data.message ||
    "Ana sayfa içerikleri güncellendi."
  );
}

/*
|--------------------------------------------------------------------------
| GOOGLE REVIEWS
|--------------------------------------------------------------------------
*/

export type GoogleReview = {
  id: string;
  rating: number;
  text: string;
  originalText: string | null;
  relativeTime: string;
  publishTime: string | null;
  googleMapsUri: string | null;
  author: {
    displayName: string;
    uri: string | null;
    photoUri: string | null;
  };
};

export type GoogleReviewsData = {
  place: {
    id: string;
    name: string;
    rating: number;
    userRatingCount: number;
    googleMapsUri: string | null;
  };
  reviews: GoogleReview[];
};

export async function getGoogleReviews(): Promise<
  GoogleReviewsData
> {
  const response =
    await fetch(
      `${API_URL}/google-reviews`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Google yorumları alınamadı."
    );
  }

  return {
    place:
      data.place,

    reviews:
      Array.isArray(
        data.reviews
      )
        ? data.reviews
        : [],
  };
}


/*
|--------------------------------------------------------------------------
| MANUEL GOOGLE YORUMLARI
|--------------------------------------------------------------------------
*/

export type ReviewSettings = {
  googleRating: number;
  googleReviewCount: number;
  googleMapsUrl: string;
  updatedAt?: string | null;
};

export type PublicHotelReview = {
  id: number;
  authorName: string;
  rating: number;
  reviewText: string;
  reviewDate: string | null;
  sourceLabel: string;
  sortOrder: number;
};

export type AdminHotelReview =
  PublicHotelReview & {
    active: boolean;
    createdAt?: string;
    updatedAt?: string;
  };

export type ReviewFormData = {
  authorName: string;
  rating: number;
  reviewText: string;
  reviewDate: string | null;
  sourceLabel: string;
  active: boolean;
};

export async function getPublicReviews(): Promise<{
  settings: ReviewSettings;
  reviews: PublicHotelReview[];
}> {
  const response =
    await fetch(
      `${API_URL}/reviews`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Yorumlar alınamadı."
    );
  }

  return {
    settings:
      data.settings,

    reviews:
      Array.isArray(
        data.reviews
      )
        ? data.reviews
        : [],
  };
}

export async function getAdminReviews(): Promise<{
  settings: ReviewSettings;
  reviews: AdminHotelReview[];
}> {
  const response =
    await fetch(
      `${API_URL}/admin/reviews`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Yorumlar alınamadı."
    );
  }

  return {
    settings:
      data.settings,

    reviews:
      Array.isArray(
        data.reviews
      )
        ? data.reviews
        : [],
  };
}

export async function updateReviewSettings(
  settings: Omit<
    ReviewSettings,
    "updatedAt"
  >
): Promise<ReviewSettings> {
  const response =
    await fetch(
      `${API_URL}/admin/reviews/settings`,
      {
        method: "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            settings
          ),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Puan bilgileri güncellenemedi."
    );
  }

  return data.settings;
}

export async function createAdminReview(
  formData: ReviewFormData
): Promise<AdminHotelReview> {
  const response =
    await fetch(
      `${API_URL}/admin/reviews`,
      {
        method: "POST",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            formData
          ),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Yorum eklenemedi."
    );
  }

  return data.review;
}

export async function updateAdminReview(
  reviewId: number,
  formData: ReviewFormData
): Promise<AdminHotelReview> {
  const response =
    await fetch(
      `${API_URL}/admin/reviews/${reviewId}`,
      {
        method: "PUT",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            formData
          ),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Yorum güncellenemedi."
    );
  }

  return data.review;
}

export async function setAdminReviewActive(
  reviewId: number,
  active: boolean
): Promise<void> {
  const response =
    await fetch(
      `${API_URL}/admin/reviews/${reviewId}/active`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            active,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Yorum görünürlüğü değiştirilemedi."
    );
  }
}

export async function reorderAdminReviews(
  reviewIds: number[]
): Promise<void> {
  const response =
    await fetch(
      `${API_URL}/admin/reviews/reorder`,
      {
        method: "PATCH",

        credentials:
          "include",

        headers: {
          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify({
            reviewIds,
          }),
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Yorum sırası değiştirilemedi."
    );
  }
}

export async function deleteAdminReview(
  reviewId: number
): Promise<void> {
  const response =
    await fetch(
      `${API_URL}/admin/reviews/${reviewId}`,
      {
        method: "DELETE",

        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Yorum silinemedi."
    );
  }
}

/*
|--------------------------------------------------------------------------
| OTOMATİK ÇEVİRİ SENKRONİZASYONU
|--------------------------------------------------------------------------
*/

export async function syncAdminRoomTranslations(
  roomId: number
): Promise<void> {
  const response =
    await fetch(
      `${API_URL}/admin/translations/room/${roomId}`,
      {
        method: "POST",
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Oda çevirileri oluşturulamadı."
    );
  }
}

export async function syncAdminServiceTranslations(
  serviceId: number
): Promise<void> {
  const response =
    await fetch(
      `${API_URL}/admin/translations/service/${serviceId}`,
      {
        method: "POST",
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Hizmet çevirileri oluşturulamadı."
    );
  }
}

export type PublicLocalizationRoom = {
  id: number;
  slug: string;
  name: string;
  description: string;
  bed: string;
};

export type PublicLocalizationService = {
  id: number;
  service_key: string;
  title: string;
  description: string;
};

export async function getPublicLocalizations(
  language: string
): Promise<{
  language: string;
  rooms: PublicLocalizationRoom[];
  services: PublicLocalizationService[];
}> {
  const response =
    await fetch(
      `${API_URL}/localizations?language=${encodeURIComponent(
        language
      )}`
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Çeviri içerikleri alınamadı."
    );
  }

  return {
    language:
      data.language,
    rooms:
      Array.isArray(
        data.rooms
      )
        ? data.rooms
        : [],
    services:
      Array.isArray(
        data.services
      )
        ? data.services
        : [],
  };
}


/*
|--------------------------------------------------------------------------
| ADMIN BOOKING DETAIL
|--------------------------------------------------------------------------
*/

export async function getAdminBooking(
  bookingId: number
): Promise<AdminBooking> {
  const response =
    await fetch(
      `${API_URL}/admin/bookings/${bookingId}`,
      {
        credentials:
          "include",
      }
    );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message ||
        "Rezervasyon detayı alınamadı."
    );
  }

  return data.booking;
}


/*
|--------------------------------------------------------------------------
| GOOGLE BUSINESS YORUM SENKRONİZASYONU
|--------------------------------------------------------------------------
*/

export type GoogleReviewSyncStatus = {
  configured: boolean;
  enabled: boolean;
  lastSyncAt: string | null;
  syncError: string | null;
  averageRating: number;
  totalReviewCount: number;
};

export async function getGoogleReviewSyncStatus():
  Promise<GoogleReviewSyncStatus> {
  const response = await fetch(
    `${API_URL}/admin/google-reviews/status`,
    { credentials: "include" }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Google yorum durumu alınamadı."
    );
  }

  return {
    configured: Boolean(data.configured),
    enabled: Boolean(data.enabled),
    lastSyncAt: data.lastSyncAt || null,
    syncError: data.syncError || null,
    averageRating: Number(data.averageRating || 0),
    totalReviewCount: Number(data.totalReviewCount || 0),
  };
}

export async function syncGoogleReviews(): Promise<{
  message: string;
  result: {
    imported: number;
    updated: number;
    fetched: number;
    averageRating: number;
    totalReviewCount: number;
    autoPublish: boolean;
  };
}> {
  const response = await fetch(
    `${API_URL}/admin/google-reviews/sync`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Google yorumları senkronize edilemedi."
    );
  }

  return {
    message: data.message,
    result: data.result,
  };
}



// GOOGLE PLACES API (NEW)

export type PlacesLiveReview = {
  name?: string;
  rating?: number;
  text?: {
    text: string;
    languageCode?: string;
  };
  originalText?: {
    text: string;
    languageCode?: string;
  };
  authorAttribution?: {
    displayName?: string;
    uri?: string;
    photoUri?: string;
  };
  relativePublishTimeDescription?: string;
  publishTime?: string;
  googleMapsUri?: string;
  flagContentUri?: string;
};

export type PlacesLiveData = {
  success: boolean;
  displayName?: {
    text: string;
  };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: PlacesLiveReview[];
  attributions?: {
    provider?: string;
    providerUri?: string;
  }[];
  message?: string;
};

export async function getLivePlacesReviews(
  language: string = "tr"
):
  Promise<PlacesLiveData> {

  const response = await fetch(
    `${API_URL}/places-reviews?lang=${encodeURIComponent(language)}`,
    { cache: "no-store" }
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Google yorumları alınamadı."
    );
  }

  return data;
}

