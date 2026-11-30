export type LanguageCode =
  | "tr"
  | "en"
  | "fa"
  | "ru"
  | "fr";

export type TranslationContent = {
  header: {
    home: string;
    rooms: string;
    hotel: string;
    services: string;
    kutahya: string;
    contact: string;
    reservation: string;
    reserveNow: string;
    menu: string;
    closeMenu: string;
  };
  common: {
    hotelName: string;
    person: string;
    people: string;
    night: string;
    nights: string;
    room: string;
    rooms: string;
    loading: string;
    error: string;
    retry: string;
    close: string;
    previous: string;
    next: string;
    viewDetails: string;
    phone: string;
    email: string;
    address: string;
  };
  home: {
    heroBadge: string;
    heroTitle1: string;
    heroTitle2: string;
    heroDescription: string;
    exploreRooms: string;
    location: string;
    allRooms: string;
    discoverKutahya: string;
    viewOnMap: string;
    bottomReservation: string;

    introBadge: string;
    introTitle: string;
    introTitleAccent: string;
    introDescription1: string;
    introDescription2: string;
    roomOptions: string;
    receptionService: string;
    discoverHotel: string;

    roomsBadge: string;
    roomsTitle: string;
    roomsDescription: string;
    featuredRoom: string;

    servicesBadge: string;
    servicesTitle: string;
    servicesTitleAccent: string;
    servicesDescription: string;
    noActiveServices: string;

    breakfastBadge: string;
    breakfastTitle: string;
    breakfastTitleAccent: string;
    breakfastDescription: string;
    everyMorning: string;
    breakfast: string;
    service: string;
    openBuffet: string;
    discoverGallery: string;

    kutahyaBadge: string;
    kutahyaTitle: string;
    kutahyaTitleAccent: string;
    kutahyaDescription: string;

    reservationBadge: string;
    reservationTitle: string;
    reservationTitleAccent: string;
  };
  roomsPage: {
    badge: string;
    title: string;
    titleAccent: string;
    description: string;
    capacity: string;
    size: string;
    bed: string;
    startingPrice: string;
    perNight: string;
    details: string;
    bookNow: string;
    noRooms: string;
  };
  roomDetail: {
    backToRooms: string;
    capacity: string;
    roomSize: string;
    bedType: string;
    features: string;
    priceFrom: string;
    perNight: string;
    reserveRoom: string;
    gallery: string;
    roomNotFound: string;
  };
  booking: {
    badge: string;
    title: string;
    titleAccent: string;
    description: string;
    checkIn: string;
    checkOut: string;
    guests: string;
    roomType: string;
    selectRoom: string;
    fullName: string;
    phone: string;
    email: string;
    note: string;
    notePlaceholder: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successMessage: string;
    errorMessage: string;
  };
  contact: {
    badge: string;
    title: string;
    titleAccent: string;
    description: string;
    contactInfo: string;
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    send: string;
    sending: string;
    successTitle: string;
    successMessage: string;
    errorMessage: string;
    viewOnMap: string;
  };
  kutahya: {
    badge: string;
    title: string;
    titleAccent: string;
    description: string;
    castle: string;
    castleDescription: string;
    uluMosque: string;
    uluMosqueDescription: string;
    tileMuseum: string;
    tileMuseumDescription: string;
    germiyanStreet: string;
    germiyanStreetDescription: string;
    phrygianValley: string;
    phrygianValleyDescription: string;
    aizanoi: string;
    aizanoiDescription: string;
    tileCulture: string;
    tileCultureDescription: string;
    cuisine: string;
    cuisineDescription: string;
  };
  hotelSpaces: {
    badge: string;
    title: string;
    titleAccent: string;
    description: string;
    lobby: string;
    restaurant: string;
    breakfast: string;
    viewGallery: string;
    noImages: string;
  };
  reviews: {
    badge: string;
    title: string;
    titleAccent: string;
    description: string;
    googleScore: string;
    googleReview: string;
    googleReviews: string;
    allGoogleReviews: string;
    googleReviewLabel: string;
    viewOnGoogleMaps: string;
    noReviews: string;
    loading: string;
  };
  footer: {
    description: string;
    quickLinks: string;
    contact: string;
    followUs: string;
    rooms: string;
    hotel: string;
    services: string;
    kutahya: string;
    contactPage: string;
    reservation: string;
    rights: string;
  };
};

export const translations: Record<
  LanguageCode,
  TranslationContent
> = {
  tr: {
    header: {
      home: "Ana Sayfa",
      rooms: "Odalarımız",
      hotel: "Otelimiz",
      services: "Hizmetler",
      kutahya: "Kütahya",
      contact: "İletişim",
      reservation: "REZERVASYON",
      reserveNow: "REZERVASYON YAP",
      menu: "Menü",
      closeMenu: "Menüyü Kapat",
    },
    common: {
      hotelName: "Kütahya Şehir Otel",
      person: "Kişi",
      people: "Kişi",
      night: "Gece",
      nights: "Gece",
      room: "Oda",
      rooms: "Odalar",
      loading: "Yükleniyor...",
      error: "Bir hata oluştu.",
      retry: "Tekrar Dene",
      close: "Kapat",
      previous: "Önceki",
      next: "Sonraki",
      viewDetails: "Detayları Gör",
      phone: "Telefon",
      email: "E-posta",
      address: "Adres",
    },
    home: {
      heroBadge: "KÜTAHYA'NIN KALBİNDE",
      heroTitle1: "Şehrin ruhunu",
      heroTitle2: "konforla yaşayın.",
      heroDescription:
        "Modern konforu, sıcak misafirperverliği ve Kütahya'nın eşsiz atmosferini bir araya getiren ayrıcalıklı bir konaklama deneyimi.",
      exploreRooms: "ODALARI KEŞFET",
      location: "Kütahya, Türkiye",
      allRooms: "TÜM ODALARI GÖR",
      discoverKutahya: "KÜTAHYA'YI KEŞFET",
      viewOnMap: "HARİTADA GÖR",
      bottomReservation: "REZERVASYON YAP",

      introBadge: "KÜTAHYA ŞEHİR OTEL",
      introTitle: "Şehrin merkezinde",
      introTitleAccent: "ayrıcalıklı bir konaklama.",
      introDescription1:
        "Kütahya'nın kalbinde konumlanan Şehir Otel, modern tasarımı, özenli hizmet anlayışı ve sıcak atmosferiyle konaklamanızı özel bir deneyime dönüştürüyor.",
      introDescription2:
        "İş seyahatlerinden şehir keşiflerine kadar her konaklamada ihtiyaç duyduğunuz konforu, şehrin ruhuyla bir araya getiriyoruz.",
      roomOptions: "ODA SEÇENEĞİ",
      receptionService: "RESEPSİYON HİZMETİ",
      discoverHotel: "OTELİMİZİ KEŞFEDİN",

      roomsBadge: "KONFORUNUZ İÇİN",
      roomsTitle: "Odalarımız",
      roomsDescription:
        "Modern detaylar, rahat yaşam alanları ve özenle düşünülmüş dokunuşlarla konforlu bir konaklama deneyimi.",
      featuredRoom: "EN ÇOK TERCİH EDİLEN",

      servicesBadge: "KONFORUN HER DETAYI",
      servicesTitle: "Size özel",
      servicesTitleAccent: "hizmetler.",
      servicesDescription:
        "Konaklamanız boyunca ihtiyaç duyabileceğiniz her ayrıntıyı önceden düşündük. Şehir merkezindeki konumumuzdan kesintisiz hizmetlerimize kadar her şey konforunuz için.",
      noActiveServices: "Şu anda aktif hizmet bulunmuyor.",

      breakfastBadge: "GÜNE GÜZEL BAŞLAYIN",
      breakfastTitle: "Sabahın en",
      breakfastTitleAccent: "güzel hali.",
      breakfastDescription:
        "Taze ürünler, sıcak lezzetler ve özenle hazırlanan kahvaltı seçenekleriyle güne keyifli bir başlangıç yapın.",
      everyMorning: "HER SABAH",
      breakfast: "KAHVALTI",
      service: "SERVİS",
      openBuffet: "Açık Büfe",
      discoverGallery: "GALERİYİ KEŞFET",

      kutahyaBadge: "ŞEHRİ KEŞFEDİN",
      kutahyaTitle: "Tarihin ve",
      kutahyaTitleAccent: "kültürün şehri.",
      kutahyaDescription:
        "Çini sanatından tarihi sokaklara, Frig Vadisi'nden geleneksel Kütahya mutfağına uzanan benzersiz bir şehri keşfetmeye hazır olun.",

      reservationBadge: "KÜTAHYA ŞEHİR OTEL",
      reservationTitle: "Konaklamanızı",
      reservationTitleAccent: "şimdi planlayın.",
    },
    roomsPage: {
      badge: "ODALARIMIZ",
      title: "Size uygun",
      titleAccent: "odayı keşfedin.",
      description:
        "Konforlu, modern ve ihtiyaçlarınıza göre hazırlanmış oda seçeneklerimizi inceleyin.",
      capacity: "Kapasite",
      size: "Oda Büyüklüğü",
      bed: "Yatak",
      startingPrice: "Başlangıç Fiyatı",
      perNight: "gecelik",
      details: "ODA DETAYLARI",
      bookNow: "REZERVASYON YAP",
      noRooms: "Şu anda gösterilecek oda bulunmuyor.",
    },
    roomDetail: {
      backToRooms: "ODALARA DÖN",
      capacity: "Kapasite",
      roomSize: "Oda Büyüklüğü",
      bedType: "Yatak Tipi",
      features: "Oda Özellikleri",
      priceFrom: "Başlangıç",
      perNight: "gecelik",
      reserveRoom: "BU ODAYI REZERVE ET",
      gallery: "ODA GALERİSİ",
      roomNotFound: "Oda bulunamadı.",
    },
    booking: {
      badge: "REZERVASYON",
      title: "Konaklamanızı",
      titleAccent: "planlayın.",
      description:
        "Rezervasyon talebinizi bize iletin. Ekibimiz en kısa sürede sizinle iletişime geçecektir.",
      checkIn: "Giriş Tarihi",
      checkOut: "Çıkış Tarihi",
      guests: "Misafir Sayısı",
      roomType: "Oda Tipi",
      selectRoom: "Oda seçin",
      fullName: "Ad Soyad",
      phone: "Telefon",
      email: "E-posta",
      note: "Not",
      notePlaceholder: "Ek taleplerinizi buraya yazabilirsiniz.",
      submit: "REZERVASYON TALEBİ GÖNDER",
      submitting: "GÖNDERİLİYOR...",
      successTitle: "Talebiniz alındı.",
      successMessage:
        "Rezervasyon talebiniz başarıyla iletildi. En kısa sürede sizinle iletişime geçeceğiz.",
      errorMessage:
        "Rezervasyon talebi gönderilemedi. Lütfen tekrar deneyin.",
    },
    contact: {
      badge: "İLETİŞİM",
      title: "Bizimle",
      titleAccent: "iletişime geçin.",
      description:
        "Sorularınız, rezervasyon talepleriniz ve diğer ihtiyaçlarınız için bize ulaşabilirsiniz.",
      contactInfo: "İletişim Bilgileri",
      fullName: "Ad Soyad",
      email: "E-posta",
      phone: "Telefon",
      subject: "Konu",
      message: "Mesajınız",
      send: "MESAJI GÖNDER",
      sending: "GÖNDERİLİYOR...",
      successTitle: "Mesajınız gönderildi.",
      successMessage:
        "Mesajınız başarıyla iletildi. En kısa sürede size dönüş yapacağız.",
      errorMessage:
        "Mesaj gönderilemedi. Lütfen tekrar deneyin.",
      viewOnMap: "HARİTADA GÖR",
    },
    kutahya: {
      badge: "KÜTAHYA'YI KEŞFEDİN",
      title: "Tarihin, sanatın ve",
      titleAccent: "kültürün şehri.",
      description:
        "Kütahya; çini sanatı, tarihi yapıları, antik kentleri, doğal güzellikleri ve zengin mutfağıyla keşfedilmeyi bekleyen özel bir şehir.",
      castle: "Kütahya Kalesi",
      castleDescription:
        "Şehre hâkim konumu ve tarihi dokusuyla Kütahya'nın en önemli simgelerinden biri.",
      uluMosque: "Ulu Camii",
      uluMosqueDescription:
        "Osmanlı döneminin izlerini taşıyan, şehrin tarihi merkezindeki önemli yapılardan biri.",
      tileMuseum: "Çini Müzesi",
      tileMuseumDescription:
        "Kütahya'nın dünyaca tanınan çini geleneğini ve sanat mirasını yakından keşfedin.",
      germiyanStreet: "Germiyan Sokağı",
      germiyanStreetDescription:
        "Geleneksel Kütahya evleri ve tarihi atmosferiyle şehrin karakteristik sokaklarından biri.",
      phrygianValley: "Frig Vadisi",
      phrygianValleyDescription:
        "Binlerce yıllık kaya oluşumları, antik izler ve eşsiz doğasıyla etkileyici bir keşif rotası.",
      aizanoi: "Aizanoi Antik Kenti",
      aizanoiDescription:
        "Zeus Tapınağı ve dünyanın ilk borsa yapılarından biriyle Anadolu'nun önemli antik kentlerinden.",
      tileCulture: "Çini Kültürü",
      tileCultureDescription:
        "Yüzyıllardır yaşayan desenler, renkler ve ustalıkla şekillenen Kütahya'nın özgün sanat geleneği.",
      cuisine: "Kütahya Mutfağı",
      cuisineDescription:
        "Yöresel lezzetleri ve geleneksel tarifleriyle Kütahya mutfağını deneyimleyin.",
    },
    hotelSpaces: {
      badge: "OTELİMİZ",
      title: "Her anınıza",
      titleAccent: "özen gösteriyoruz.",
      description: "Lobi, restoran ve kahvaltı alanlarımızı keşfedin.",
      lobby: "Lobi",
      restaurant: "Restoran",
      breakfast: "Kahvaltı",
      viewGallery: "GALERİYİ GÖR",
      noImages: "Bu bölüm için henüz görsel bulunmuyor.",
    },
    reviews: {
      badge: "MİSAFİR DENEYİMLERİ",
      title: "Misafirlerimiz",
      titleAccent: "ne diyor?",
      description:
        "Kütahya Şehir Otel'de konaklayan misafirlerin Google üzerinden paylaştığı deneyimlerden seçilen yorumları burada görüntüleyebilirsiniz.",
      googleScore: "GOOGLE PUANI",
      googleReview: "Google yorumu",
      googleReviews: "Google yorumu",
      allGoogleReviews: "TÜM GOOGLE YORUMLARINI GÖR",
      googleReviewLabel: "GOOGLE YORUMU",
      viewOnGoogleMaps: "GOOGLE MAPS'TE GÖR",
      noReviews: "Henüz aktif yorum eklenmedi.",
      loading: "YORUMLAR YÜKLENİYOR",
    },
    footer: {
      description:
        "Kütahya'nın merkezinde konforlu ve özenli bir konaklama deneyimi.",
      quickLinks: "Hızlı Bağlantılar",
      contact: "İletişim",
      followUs: "Bizi Takip Edin",
      rooms: "Odalarımız",
      hotel: "Otelimiz",
      services: "Hizmetler",
      kutahya: "Kütahya",
      contactPage: "İletişim",
      reservation: "Rezervasyon",
      rights: "Tüm hakları saklıdır.",
    },
  },

  en: {
    header: {
      home: "Home",
      rooms: "Rooms",
      hotel: "Hotel",
      services: "Services",
      kutahya: "Kutahya",
      contact: "Contact",
      reservation: "RESERVATION",
      reserveNow: "BOOK NOW",
      menu: "Menu",
      closeMenu: "Close Menu",
    },
    common: {
      hotelName: "Kütahya Şehir Hotel",
      person: "Guest",
      people: "Guests",
      night: "Night",
      nights: "Nights",
      room: "Room",
      rooms: "Rooms",
      loading: "Loading...",
      error: "An error occurred.",
      retry: "Try Again",
      close: "Close",
      previous: "Previous",
      next: "Next",
      viewDetails: "View Details",
      phone: "Phone",
      email: "Email",
      address: "Address",
    },
    home: {
      heroBadge: "IN THE HEART OF KUTAHYA",
      heroTitle1: "Experience the spirit of the city",
      heroTitle2: "in comfort.",
      heroDescription:
        "A distinctive stay bringing together modern comfort, warm hospitality and the unique atmosphere of Kütahya.",
      exploreRooms: "EXPLORE ROOMS",
      location: "Kütahya, Türkiye",
      allRooms: "VIEW ALL ROOMS",
      discoverKutahya: "DISCOVER KUTAHYA",
      viewOnMap: "VIEW ON MAP",
      bottomReservation: "BOOK NOW",

      introBadge: "KÜTAHYA ŞEHİR HOTEL",
      introTitle: "In the heart of the city",
      introTitleAccent: "a distinctive stay.",
      introDescription1:
        "Located in the heart of Kütahya, Şehir Hotel turns your stay into a special experience with modern design, attentive service and a warm atmosphere.",
      introDescription2:
        "From business trips to city breaks, we bring together the comfort you need with the spirit of Kütahya.",
      roomOptions: "ROOM OPTIONS",
      receptionService: "RECEPTION SERVICE",
      discoverHotel: "DISCOVER OUR HOTEL",

      roomsBadge: "FOR YOUR COMFORT",
      roomsTitle: "Our Rooms",
      roomsDescription:
        "A comfortable accommodation experience with modern details, relaxing living spaces and carefully considered touches.",
      featuredRoom: "MOST PREFERRED",

      servicesBadge: "COMFORT IN EVERY DETAIL",
      servicesTitle: "Services designed",
      servicesTitleAccent: "for you.",
      servicesDescription:
        "We have considered every detail you may need during your stay. From our central location to uninterrupted services, everything is designed for your comfort.",
      noActiveServices: "There are currently no active services.",

      breakfastBadge: "START THE DAY WELL",
      breakfastTitle: "The best way",
      breakfastTitleAccent: "to start the morning.",
      breakfastDescription:
        "Start your day pleasantly with fresh products, warm flavors and carefully prepared breakfast options.",
      everyMorning: "EVERY MORNING",
      breakfast: "BREAKFAST",
      service: "SERVICE",
      openBuffet: "Open Buffet",
      discoverGallery: "EXPLORE THE GALLERY",

      kutahyaBadge: "DISCOVER THE CITY",
      kutahyaTitle: "A city of history",
      kutahyaTitleAccent: "and culture.",
      kutahyaDescription:
        "Discover a unique city stretching from tile art and historic streets to the Phrygian Valley and traditional Kütahya cuisine.",

      reservationBadge: "KÜTAHYA ŞEHİR HOTEL",
      reservationTitle: "Plan your stay",
      reservationTitleAccent: "today.",
    },
    roomsPage: {
      badge: "OUR ROOMS",
      title: "Discover the room",
      titleAccent: "that suits you.",
      description:
        "Explore our comfortable and modern room options prepared for different needs.",
      capacity: "Capacity",
      size: "Room Size",
      bed: "Bed",
      startingPrice: "Starting Price",
      perNight: "per night",
      details: "ROOM DETAILS",
      bookNow: "BOOK NOW",
      noRooms: "There are currently no rooms to display.",
    },
    roomDetail: {
      backToRooms: "BACK TO ROOMS",
      capacity: "Capacity",
      roomSize: "Room Size",
      bedType: "Bed Type",
      features: "Room Features",
      priceFrom: "From",
      perNight: "per night",
      reserveRoom: "BOOK THIS ROOM",
      gallery: "ROOM GALLERY",
      roomNotFound: "Room not found.",
    },
    booking: {
      badge: "RESERVATION",
      title: "Plan",
      titleAccent: "your stay.",
      description:
        "Send us your reservation request. Our team will contact you as soon as possible.",
      checkIn: "Check-in",
      checkOut: "Check-out",
      guests: "Guests",
      roomType: "Room Type",
      selectRoom: "Select a room",
      fullName: "Full Name",
      phone: "Phone",
      email: "Email",
      note: "Note",
      notePlaceholder: "You can write your additional requests here.",
      submit: "SEND RESERVATION REQUEST",
      submitting: "SENDING...",
      successTitle: "Request received.",
      successMessage:
        "Your reservation request has been received successfully. We will contact you shortly.",
      errorMessage:
        "The reservation request could not be sent. Please try again.",
    },
    contact: {
      badge: "CONTACT",
      title: "Get in",
      titleAccent: "touch with us.",
      description:
        "Contact us for questions, reservation requests and anything else you may need.",
      contactInfo: "Contact Information",
      fullName: "Full Name",
      email: "Email",
      phone: "Phone",
      subject: "Subject",
      message: "Your Message",
      send: "SEND MESSAGE",
      sending: "SENDING...",
      successTitle: "Your message has been sent.",
      successMessage:
        "Your message was delivered successfully. We will get back to you shortly.",
      errorMessage:
        "The message could not be sent. Please try again.",
      viewOnMap: "VIEW ON MAP",
    },
    kutahya: {
      badge: "DISCOVER KUTAHYA",
      title: "A city of history, art",
      titleAccent: "and culture.",
      description:
        "Kütahya is a remarkable city waiting to be discovered with its tile art, historical buildings, ancient cities, natural beauty and rich cuisine.",
      castle: "Kütahya Castle",
      castleDescription:
        "One of the city's most important landmarks, overlooking Kütahya with its historic character.",
      uluMosque: "Grand Mosque",
      uluMosqueDescription:
        "One of the important structures in the historic center, carrying traces of the Ottoman period.",
      tileMuseum: "Tile Museum",
      tileMuseumDescription:
        "Discover Kütahya's world-renowned tile tradition and artistic heritage.",
      germiyanStreet: "Germiyan Street",
      germiyanStreetDescription:
        "One of the city's characteristic streets with traditional Kütahya houses and a historic atmosphere.",
      phrygianValley: "Phrygian Valley",
      phrygianValleyDescription:
        "An impressive discovery route with ancient traces, unique nature and rock formations shaped over thousands of years.",
      aizanoi: "Ancient City of Aizanoi",
      aizanoiDescription:
        "One of Anatolia's remarkable ancient cities, home to the Temple of Zeus and one of the world's earliest known market buildings.",
      tileCulture: "Tile Culture",
      tileCultureDescription:
        "Kütahya's distinctive artistic tradition shaped by centuries-old patterns, colors and craftsmanship.",
      cuisine: "Kütahya Cuisine",
      cuisineDescription:
        "Experience the local flavors and traditional recipes of Kütahya cuisine.",
    },
    hotelSpaces: {
      badge: "OUR HOTEL",
      title: "Thoughtful spaces",
      titleAccent: "for every moment.",
      description: "Discover our lobby, restaurant and breakfast areas.",
      lobby: "Lobby",
      restaurant: "Restaurant",
      breakfast: "Breakfast",
      viewGallery: "VIEW GALLERY",
      noImages: "There are no images for this section yet.",
    },
    reviews: {
      badge: "GUEST EXPERIENCES",
      title: "What do our guests",
      titleAccent: "say?",
      description:
        "Explore selected experiences shared on Google by guests who stayed at Kütahya Şehir Hotel.",
      googleScore: "GOOGLE RATING",
      googleReview: "Google review",
      googleReviews: "Google reviews",
      allGoogleReviews: "VIEW ALL GOOGLE REVIEWS",
      googleReviewLabel: "GOOGLE REVIEW",
      viewOnGoogleMaps: "VIEW ON GOOGLE MAPS",
      noReviews: "There are no active reviews yet.",
      loading: "LOADING REVIEWS",
    },
    footer: {
      description:
        "A comfortable and attentive accommodation experience in the center of Kütahya.",
      quickLinks: "Quick Links",
      contact: "Contact",
      followUs: "Follow Us",
      rooms: "Rooms",
      hotel: "Hotel",
      services: "Services",
      kutahya: "Kütahya",
      contactPage: "Contact",
      reservation: "Reservation",
      rights: "All rights reserved.",
    },
  },

  fa: {
    header: {
      home: "صفحه اصلی",
      rooms: "اتاق‌ها",
      hotel: "هتل",
      services: "خدمات",
      kutahya: "کوتاهیا",
      contact: "تماس",
      reservation: "رزرو",
      reserveNow: "همین حالا رزرو کنید",
      menu: "منو",
      closeMenu: "بستن منو",
    },
    common: {
      hotelName: "هتل شهیر کوتاهیا",
      person: "مهمان",
      people: "مهمان",
      night: "شب",
      nights: "شب",
      room: "اتاق",
      rooms: "اتاق‌ها",
      loading: "در حال بارگذاری...",
      error: "خطایی رخ داد.",
      retry: "تلاش دوباره",
      close: "بستن",
      previous: "قبلی",
      next: "بعدی",
      viewDetails: "مشاهده جزئیات",
      phone: "تلفن",
      email: "ایمیل",
      address: "آدرس",
    },
    home: {
      heroBadge: "در قلب کوتاهیا",
      heroTitle1: "روح شهر را",
      heroTitle2: "با آسایش تجربه کنید.",
      heroDescription:
        "تجربه‌ای ویژه از اقامت که آسایش مدرن، مهمان‌نوازی گرم و فضای منحصربه‌فرد کوتاهیا را در کنار هم قرار می‌دهد.",
      exploreRooms: "مشاهده اتاق‌ها",
      location: "کوتاهیا، ترکیه",
      allRooms: "مشاهده همه اتاق‌ها",
      discoverKutahya: "کوتاهیا را کشف کنید",
      viewOnMap: "نمایش روی نقشه",
      bottomReservation: "رزرو کنید",

      introBadge: "هتل شهیر کوتاهیا",
      introTitle: "در مرکز شهر",
      introTitleAccent: "اقامتی متفاوت.",
      introDescription1:
        "هتل شهیر در قلب کوتاهیا با طراحی مدرن، خدمات دقیق و فضایی گرم، اقامت شما را به تجربه‌ای ویژه تبدیل می‌کند.",
      introDescription2:
        "از سفرهای کاری تا گردش شهری، آسایش مورد نیاز شما را با روح کوتاهیا همراه می‌کنیم.",
      roomOptions: "گزینه‌های اتاق",
      receptionService: "خدمات پذیرش",
      discoverHotel: "هتل ما را کشف کنید",

      roomsBadge: "برای آسایش شما",
      roomsTitle: "اتاق‌های ما",
      roomsDescription:
        "تجربه‌ای راحت از اقامت با جزئیات مدرن، فضاهای آرام و طراحی سنجیده.",
      featuredRoom: "محبوب‌ترین",

      servicesBadge: "آسایش در هر جزئیات",
      servicesTitle: "خدماتی ویژه",
      servicesTitleAccent: "برای شما.",
      servicesDescription:
        "تمام جزئیاتی را که ممکن است در طول اقامت نیاز داشته باشید از پیش در نظر گرفته‌ایم. از موقعیت مرکزی تا خدمات پیوسته، همه چیز برای آسایش شماست.",
      noActiveServices: "در حال حاضر خدمتی فعال نیست.",

      breakfastBadge: "روز را خوب آغاز کنید",
      breakfastTitle: "بهترین آغاز",
      breakfastTitleAccent: "برای صبح.",
      breakfastDescription:
        "با محصولات تازه، طعم‌های گرم و گزینه‌های صبحانه‌ای که با دقت آماده شده‌اند، روز خود را دلپذیر آغاز کنید.",
      everyMorning: "هر صبح",
      breakfast: "صبحانه",
      service: "سرویس",
      openBuffet: "بوفه باز",
      discoverGallery: "مشاهده گالری",

      kutahyaBadge: "شهر را کشف کنید",
      kutahyaTitle: "شهر تاریخ",
      kutahyaTitleAccent: "و فرهنگ.",
      kutahyaDescription:
        "شهری منحصربه‌فرد را از هنر کاشی و خیابان‌های تاریخی تا دره فریگیه و غذاهای سنتی کوتاهیا کشف کنید.",

      reservationBadge: "هتل شهیر کوتاهیا",
      reservationTitle: "اقامت خود را",
      reservationTitleAccent: "همین حالا برنامه‌ریزی کنید.",
    },
    roomsPage: {
      badge: "اتاق‌های ما",
      title: "اتاق مناسب خود را",
      titleAccent: "کشف کنید.",
      description:
        "گزینه‌های راحت و مدرن اتاق را که برای نیازهای مختلف آماده شده‌اند بررسی کنید.",
      capacity: "ظرفیت",
      size: "اندازه اتاق",
      bed: "تخت",
      startingPrice: "قیمت پایه",
      perNight: "برای هر شب",
      details: "جزئیات اتاق",
      bookNow: "رزرو کنید",
      noRooms: "در حال حاضر اتاقی برای نمایش وجود ندارد.",
    },
    roomDetail: {
      backToRooms: "بازگشت به اتاق‌ها",
      capacity: "ظرفیت",
      roomSize: "اندازه اتاق",
      bedType: "نوع تخت",
      features: "ویژگی‌های اتاق",
      priceFrom: "از",
      perNight: "برای هر شب",
      reserveRoom: "رزرو این اتاق",
      gallery: "گالری اتاق",
      roomNotFound: "اتاق پیدا نشد.",
    },
    booking: {
      badge: "رزرو",
      title: "اقامت خود را",
      titleAccent: "برنامه‌ریزی کنید.",
      description:
        "درخواست رزرو خود را برای ما ارسال کنید. تیم ما در کوتاه‌ترین زمان با شما تماس خواهد گرفت.",
      checkIn: "تاریخ ورود",
      checkOut: "تاریخ خروج",
      guests: "تعداد مهمان",
      roomType: "نوع اتاق",
      selectRoom: "اتاق را انتخاب کنید",
      fullName: "نام و نام خانوادگی",
      phone: "تلفن",
      email: "ایمیل",
      note: "یادداشت",
      notePlaceholder: "می‌توانید درخواست‌های اضافی خود را اینجا بنویسید.",
      submit: "ارسال درخواست رزرو",
      submitting: "در حال ارسال...",
      successTitle: "درخواست شما دریافت شد.",
      successMessage:
        "درخواست رزرو شما با موفقیت ارسال شد. به‌زودی با شما تماس خواهیم گرفت.",
      errorMessage:
        "ارسال درخواست رزرو انجام نشد. لطفاً دوباره تلاش کنید.",
    },
    contact: {
      badge: "تماس",
      title: "با ما",
      titleAccent: "در تماس باشید.",
      description:
        "برای پرسش‌ها، درخواست‌های رزرو و سایر نیازهای خود با ما تماس بگیرید.",
      contactInfo: "اطلاعات تماس",
      fullName: "نام و نام خانوادگی",
      email: "ایمیل",
      phone: "تلفن",
      subject: "موضوع",
      message: "پیام شما",
      send: "ارسال پیام",
      sending: "در حال ارسال...",
      successTitle: "پیام شما ارسال شد.",
      successMessage:
        "پیام شما با موفقیت ارسال شد. به‌زودی پاسخ خواهیم داد.",
      errorMessage:
        "پیام ارسال نشد. لطفاً دوباره تلاش کنید.",
      viewOnMap: "نمایش روی نقشه",
    },
    kutahya: {
      badge: "کوتاهیا را کشف کنید",
      title: "شهر تاریخ، هنر",
      titleAccent: "و فرهنگ.",
      description:
        "کوتاهیا با هنر کاشی، بناهای تاریخی، شهرهای باستانی، طبیعت زیبا و غذاهای غنی شهری ویژه برای کشف است.",
      castle: "قلعه کوتاهیا",
      castleDescription:
        "یکی از مهم‌ترین نمادهای شهر با چشم‌اندازی مشرف به کوتاهیا و بافت تاریخی ارزشمند.",
      uluMosque: "مسجد جامع",
      uluMosqueDescription:
        "یکی از بناهای مهم مرکز تاریخی شهر که آثار دوره عثمانی را در خود دارد.",
      tileMuseum: "موزه کاشی",
      tileMuseumDescription:
        "سنت جهانی کاشی کوتاهیا و میراث هنری آن را از نزدیک کشف کنید.",
      germiyanStreet: "خیابان گرمیان",
      germiyanStreetDescription:
        "یکی از خیابان‌های شاخص شهر با خانه‌های سنتی کوتاهیا و فضایی تاریخی.",
      phrygianValley: "دره فریگیه",
      phrygianValleyDescription:
        "مسیر کشفی چشمگیر با آثار باستانی، طبیعت منحصربه‌فرد و سازه‌های سنگی چند هزار ساله.",
      aizanoi: "شهر باستانی آیزانوی",
      aizanoiDescription:
        "یکی از شهرهای مهم باستانی آناتولی با معبد زئوس و یکی از نخستین بناهای بازار جهان.",
      tileCulture: "فرهنگ کاشی",
      tileCultureDescription:
        "سنت هنری منحصربه‌فرد کوتاهیا که با نقش‌ها، رنگ‌ها و مهارت چند صد ساله شکل گرفته است.",
      cuisine: "غذاهای کوتاهیا",
      cuisineDescription:
        "طعم‌های محلی و دستورهای سنتی آشپزی کوتاهیا را تجربه کنید.",
    },
    hotelSpaces: {
      badge: "هتل ما",
      title: "برای هر لحظه",
      titleAccent: "با دقت طراحی شده.",
      description: "لابی، رستوران و فضای صبحانه ما را کشف کنید.",
      lobby: "لابی",
      restaurant: "رستوران",
      breakfast: "صبحانه",
      viewGallery: "مشاهده گالری",
      noImages: "هنوز تصویری برای این بخش وجود ندارد.",
    },
    reviews: {
      badge: "تجربه مهمانان",
      title: "مهمانان ما",
      titleAccent: "چه می‌گویند؟",
      description:
        "برخی از تجربه‌هایی را که مهمانان هتل شهیر کوتاهیا در گوگل به اشتراک گذاشته‌اند مشاهده کنید.",
      googleScore: "امتیاز گوگل",
      googleReview: "نظر گوگل",
      googleReviews: "نظر گوگل",
      allGoogleReviews: "مشاهده همه نظرات گوگل",
      googleReviewLabel: "نظر گوگل",
      viewOnGoogleMaps: "مشاهده در گوگل مپس",
      noReviews: "هنوز نظر فعالی اضافه نشده است.",
      loading: "در حال بارگذاری نظرات",
    },
    footer: {
      description: "تجربه‌ای راحت و دقیق از اقامت در مرکز کوتاهیا.",
      quickLinks: "پیوندهای سریع",
      contact: "تماس",
      followUs: "ما را دنبال کنید",
      rooms: "اتاق‌ها",
      hotel: "هتل",
      services: "خدمات",
      kutahya: "کوتاهیا",
      contactPage: "تماس",
      reservation: "رزرو",
      rights: "تمام حقوق محفوظ است.",
    },
  },

  ru: {
    header: {
      home: "Главная",
      rooms: "Номера",
      hotel: "Отель",
      services: "Услуги",
      kutahya: "Кютахья",
      contact: "Контакты",
      reservation: "БРОНИРОВАНИЕ",
      reserveNow: "ЗАБРОНИРОВАТЬ",
      menu: "Меню",
      closeMenu: "Закрыть меню",
    },
    common: {
      hotelName: "Kütahya Şehir Hotel",
      person: "Гость",
      people: "Гостей",
      night: "Ночь",
      nights: "Ночей",
      room: "Номер",
      rooms: "Номера",
      loading: "Загрузка...",
      error: "Произошла ошибка.",
      retry: "Повторить",
      close: "Закрыть",
      previous: "Назад",
      next: "Далее",
      viewDetails: "Подробнее",
      phone: "Телефон",
      email: "E-mail",
      address: "Адрес",
    },
    home: {
      heroBadge: "В СЕРДЦЕ КЮТАХЬИ",
      heroTitle1: "Почувствуйте дух города",
      heroTitle2: "в атмосфере комфорта.",
      heroDescription:
        "Особенный опыт проживания, сочетающий современный комфорт, тёплое гостеприимство и уникальную атмосферу Кютахьи.",
      exploreRooms: "ПОСМОТРЕТЬ НОМЕРА",
      location: "Кютахья, Турция",
      allRooms: "ВСЕ НОМЕРА",
      discoverKutahya: "ОТКРЫТЬ КЮТАХЬЮ",
      viewOnMap: "ПОКАЗАТЬ НА КАРТЕ",
      bottomReservation: "ЗАБРОНИРОВАТЬ",

      introBadge: "KÜTAHYA ŞEHİR HOTEL",
      introTitle: "В самом центре города",
      introTitleAccent: "особенный отдых.",
      introDescription1:
        "Расположенный в самом сердце Кютахьи, Şehir Hotel превращает пребывание в особенное впечатление благодаря современному дизайну, внимательному сервису и тёплой атмосфере.",
      introDescription2:
        "От деловых поездок до знакомства с городом — мы объединяем необходимый комфорт с духом Кютахьи.",
      roomOptions: "ВАРИАНТЫ НОМЕРОВ",
      receptionService: "СЛУЖБА РЕСЕПШЕН",
      discoverHotel: "ОТКРЫТЬ НАШ ОТЕЛЬ",

      roomsBadge: "ДЛЯ ВАШЕГО КОМФОРТА",
      roomsTitle: "Наши номера",
      roomsDescription:
        "Комфортное проживание с современными деталями, уютными пространствами и продуманными решениями.",
      featuredRoom: "САМЫЙ ПОПУЛЯРНЫЙ",

      servicesBadge: "КОМФОРТ В КАЖДОЙ ДЕТАЛИ",
      servicesTitle: "Особые услуги",
      servicesTitleAccent: "для вас.",
      servicesDescription:
        "Мы заранее продумали всё, что может понадобиться во время проживания. От центрального расположения до бесперебойных услуг — всё для вашего комфорта.",
      noActiveServices: "Сейчас активных услуг нет.",

      breakfastBadge: "НАЧНИТЕ ДЕНЬ ПРИЯТНО",
      breakfastTitle: "Лучшее начало",
      breakfastTitleAccent: "утра.",
      breakfastDescription:
        "Начните день с удовольствием благодаря свежим продуктам, тёплым блюдам и тщательно приготовленному завтраку.",
      everyMorning: "КАЖДОЕ УТРО",
      breakfast: "ЗАВТРАК",
      service: "СЕРВИС",
      openBuffet: "Шведский стол",
      discoverGallery: "ОТКРЫТЬ ГАЛЕРЕЮ",

      kutahyaBadge: "ОТКРОЙТЕ ГОРОД",
      kutahyaTitle: "Город истории",
      kutahyaTitleAccent: "и культуры.",
      kutahyaDescription:
        "Откройте уникальный город: от искусства керамики и исторических улиц до Фригийской долины и традиционной кухни Кютахьи.",

      reservationBadge: "KÜTAHYA ŞEHİR HOTEL",
      reservationTitle: "Спланируйте своё",
      reservationTitleAccent: "проживание уже сегодня.",
    },
    roomsPage: {
      badge: "НАШИ НОМЕРА",
      title: "Найдите номер",
      titleAccent: "для себя.",
      description:
        "Ознакомьтесь с комфортными и современными номерами, подготовленными для разных потребностей.",
      capacity: "Вместимость",
      size: "Площадь номера",
      bed: "Кровать",
      startingPrice: "Цена от",
      perNight: "за ночь",
      details: "ПОДРОБНЕЕ",
      bookNow: "ЗАБРОНИРОВАТЬ",
      noRooms: "Сейчас нет номеров для отображения.",
    },
    roomDetail: {
      backToRooms: "НАЗАД К НОМЕРАМ",
      capacity: "Вместимость",
      roomSize: "Площадь номера",
      bedType: "Тип кровати",
      features: "Удобства номера",
      priceFrom: "От",
      perNight: "за ночь",
      reserveRoom: "ЗАБРОНИРОВАТЬ ЭТОТ НОМЕР",
      gallery: "ГАЛЕРЕЯ НОМЕРА",
      roomNotFound: "Номер не найден.",
    },
    booking: {
      badge: "БРОНИРОВАНИЕ",
      title: "Спланируйте",
      titleAccent: "своё проживание.",
      description:
        "Отправьте нам запрос на бронирование. Наша команда свяжется с вами в ближайшее время.",
      checkIn: "Дата заезда",
      checkOut: "Дата выезда",
      guests: "Количество гостей",
      roomType: "Тип номера",
      selectRoom: "Выберите номер",
      fullName: "Имя и фамилия",
      phone: "Телефон",
      email: "E-mail",
      note: "Примечание",
      notePlaceholder: "Здесь можно указать дополнительные пожелания.",
      submit: "ОТПРАВИТЬ ЗАПРОС",
      submitting: "ОТПРАВКА...",
      successTitle: "Запрос получен.",
      successMessage:
        "Ваш запрос на бронирование успешно отправлен. Мы свяжемся с вами в ближайшее время.",
      errorMessage:
        "Не удалось отправить запрос. Попробуйте ещё раз.",
    },
    contact: {
      badge: "КОНТАКТЫ",
      title: "Свяжитесь",
      titleAccent: "с нами.",
      description:
        "Обращайтесь к нам с вопросами, запросами на бронирование и другими пожеланиями.",
      contactInfo: "Контактная информация",
      fullName: "Имя и фамилия",
      email: "E-mail",
      phone: "Телефон",
      subject: "Тема",
      message: "Сообщение",
      send: "ОТПРАВИТЬ",
      sending: "ОТПРАВКА...",
      successTitle: "Сообщение отправлено.",
      successMessage:
        "Ваше сообщение успешно отправлено. Мы ответим вам в ближайшее время.",
      errorMessage:
        "Не удалось отправить сообщение. Попробуйте ещё раз.",
      viewOnMap: "ПОКАЗАТЬ НА КАРТЕ",
    },
    kutahya: {
      badge: "ОТКРОЙТЕ КЮТАХЬЮ",
      title: "Город истории, искусства",
      titleAccent: "и культуры.",
      description:
        "Кютахья — особенный город с искусством керамики, историческими памятниками, древними городами, природной красотой и богатой кухней.",
      castle: "Крепость Кютахьи",
      castleDescription:
        "Один из главных символов города с исторической атмосферой и панорамным видом на Кютахью.",
      uluMosque: "Большая мечеть",
      uluMosqueDescription:
        "Один из важных памятников исторического центра города, сохранивший черты османской эпохи.",
      tileMuseum: "Музей керамики",
      tileMuseumDescription:
        "Познакомьтесь с всемирно известной традицией кютахийской керамики и её художественным наследием.",
      germiyanStreet: "Улица Гермиян",
      germiyanStreetDescription:
        "Одна из характерных улиц города с традиционными домами Кютахьи и исторической атмосферой.",
      phrygianValley: "Фригийская долина",
      phrygianValleyDescription:
        "Впечатляющий маршрут с древними следами, уникальной природой и тысячелетними скальными образованиями.",
      aizanoi: "Древний город Айзаной",
      aizanoiDescription:
        "Один из значимых древних городов Анатолии с храмом Зевса и одним из древнейших рыночных сооружений мира.",
      tileCulture: "Культура керамики",
      tileCultureDescription:
        "Уникальная художественная традиция Кютахьи, сформированная веками орнаментов, цвета и мастерства.",
      cuisine: "Кухня Кютахьи",
      cuisineDescription:
        "Попробуйте местные вкусы и традиционные рецепты кухни Кютахьи.",
    },
    hotelSpaces: {
      badge: "НАШ ОТЕЛЬ",
      title: "Продумано",
      titleAccent: "до каждой детали.",
      description: "Откройте для себя лобби, ресторан и зону завтрака.",
      lobby: "Лобби",
      restaurant: "Ресторан",
      breakfast: "Завтрак",
      viewGallery: "СМОТРЕТЬ ГАЛЕРЕЮ",
      noImages: "Для этого раздела пока нет изображений.",
    },
    reviews: {
      badge: "ОПЫТ ГОСТЕЙ",
      title: "Что говорят",
      titleAccent: "наши гости?",
      description:
        "Посмотрите избранные отзывы гостей Kütahya Şehir Hotel, опубликованные в Google.",
      googleScore: "ОЦЕНКА GOOGLE",
      googleReview: "отзыв Google",
      googleReviews: "отзывов Google",
      allGoogleReviews: "ВСЕ ОТЗЫВЫ GOOGLE",
      googleReviewLabel: "ОТЗЫВ GOOGLE",
      viewOnGoogleMaps: "ПОСМОТРЕТЬ В GOOGLE MAPS",
      noReviews: "Активных отзывов пока нет.",
      loading: "ЗАГРУЗКА ОТЗЫВОВ",
    },
    footer: {
      description: "Комфортное и внимательное проживание в центре Кютахьи.",
      quickLinks: "Быстрые ссылки",
      contact: "Контакты",
      followUs: "Мы в соцсетях",
      rooms: "Номера",
      hotel: "Отель",
      services: "Услуги",
      kutahya: "Кютахья",
      contactPage: "Контакты",
      reservation: "Бронирование",
      rights: "Все права защищены.",
    },
  },

  fr: {
    header: {
      home: "Accueil",
      rooms: "Chambres",
      hotel: "Hôtel",
      services: "Services",
      kutahya: "Kütahya",
      contact: "Contact",
      reservation: "RÉSERVATION",
      reserveNow: "RÉSERVER",
      menu: "Menu",
      closeMenu: "Fermer le menu",
    },
    common: {
      hotelName: "Kütahya Şehir Hotel",
      person: "Personne",
      people: "Personnes",
      night: "Nuit",
      nights: "Nuits",
      room: "Chambre",
      rooms: "Chambres",
      loading: "Chargement...",
      error: "Une erreur est survenue.",
      retry: "Réessayer",
      close: "Fermer",
      previous: "Précédent",
      next: "Suivant",
      viewDetails: "Voir les détails",
      phone: "Téléphone",
      email: "E-mail",
      address: "Adresse",
    },
    home: {
      heroBadge: "AU CŒUR DE KÜTAHYA",
      heroTitle1: "Vivez l’esprit de la ville",
      heroTitle2: "dans le confort.",
      heroDescription:
        "Une expérience d’hébergement privilégiée réunissant confort moderne, hospitalité chaleureuse et atmosphère unique de Kütahya.",
      exploreRooms: "DÉCOUVRIR LES CHAMBRES",
      location: "Kütahya, Turquie",
      allRooms: "VOIR TOUTES LES CHAMBRES",
      discoverKutahya: "DÉCOUVRIR KÜTAHYA",
      viewOnMap: "VOIR SUR LA CARTE",
      bottomReservation: "RÉSERVER",

      introBadge: "KÜTAHYA ŞEHİR HOTEL",
      introTitle: "Au cœur de la ville",
      introTitleAccent: "un séjour d’exception.",
      introDescription1:
        "Situé au cœur de Kütahya, Şehir Hotel transforme votre séjour en une expérience privilégiée grâce à son design moderne, son service attentionné et son atmosphère chaleureuse.",
      introDescription2:
        "Des voyages d’affaires aux escapades urbaines, nous réunissons le confort dont vous avez besoin et l’esprit de Kütahya.",
      roomOptions: "OPTIONS DE CHAMBRES",
      receptionService: "SERVICE DE RÉCEPTION",
      discoverHotel: "DÉCOUVRIR NOTRE HÔTEL",

      roomsBadge: "POUR VOTRE CONFORT",
      roomsTitle: "Nos chambres",
      roomsDescription:
        "Une expérience confortable avec des détails modernes, des espaces reposants et des attentions soigneusement pensées.",
      featuredRoom: "LA PLUS DEMANDÉE",

      servicesBadge: "LE CONFORT DANS CHAQUE DÉTAIL",
      servicesTitle: "Des services",
      servicesTitleAccent: "pensés pour vous.",
      servicesDescription:
        "Nous avons anticipé chaque détail dont vous pourriez avoir besoin pendant votre séjour. De notre emplacement central à nos services continus, tout est pensé pour votre confort.",
      noActiveServices: "Aucun service actif pour le moment.",

      breakfastBadge: "BIEN COMMENCER LA JOURNÉE",
      breakfastTitle: "La plus belle façon",
      breakfastTitleAccent: "de commencer la matinée.",
      breakfastDescription:
        "Commencez agréablement la journée avec des produits frais, des saveurs chaudes et des options de petit-déjeuner préparées avec soin.",
      everyMorning: "CHAQUE MATIN",
      breakfast: "PETIT-DÉJEUNER",
      service: "SERVICE",
      openBuffet: "Buffet ouvert",
      discoverGallery: "DÉCOUVRIR LA GALERIE",

      kutahyaBadge: "DÉCOUVREZ LA VILLE",
      kutahyaTitle: "Une ville d’histoire",
      kutahyaTitleAccent: "et de culture.",
      kutahyaDescription:
        "Découvrez une ville unique, de l’art de la faïence et des rues historiques à la vallée phrygienne et à la cuisine traditionnelle de Kütahya.",

      reservationBadge: "KÜTAHYA ŞEHİR HOTEL",
      reservationTitle: "Planifiez votre séjour",
      reservationTitleAccent: "dès maintenant.",
    },
    roomsPage: {
      badge: "NOS CHAMBRES",
      title: "Découvrez la chambre",
      titleAccent: "qui vous convient.",
      description:
        "Découvrez nos chambres confortables et modernes, pensées pour différents besoins.",
      capacity: "Capacité",
      size: "Surface",
      bed: "Lit",
      startingPrice: "Prix à partir de",
      perNight: "par nuit",
      details: "DÉTAILS DE LA CHAMBRE",
      bookNow: "RÉSERVER",
      noRooms: "Aucune chambre à afficher pour le moment.",
    },
    roomDetail: {
      backToRooms: "RETOUR AUX CHAMBRES",
      capacity: "Capacité",
      roomSize: "Surface",
      bedType: "Type de lit",
      features: "Équipements",
      priceFrom: "À partir de",
      perNight: "par nuit",
      reserveRoom: "RÉSERVER CETTE CHAMBRE",
      gallery: "GALERIE DE LA CHAMBRE",
      roomNotFound: "Chambre introuvable.",
    },
    booking: {
      badge: "RÉSERVATION",
      title: "Planifiez",
      titleAccent: "votre séjour.",
      description:
        "Envoyez-nous votre demande de réservation. Notre équipe vous contactera dans les meilleurs délais.",
      checkIn: "Date d’arrivée",
      checkOut: "Date de départ",
      guests: "Nombre de personnes",
      roomType: "Type de chambre",
      selectRoom: "Choisissez une chambre",
      fullName: "Nom complet",
      phone: "Téléphone",
      email: "E-mail",
      note: "Note",
      notePlaceholder: "Vous pouvez indiquer ici vos demandes supplémentaires.",
      submit: "ENVOYER LA DEMANDE",
      submitting: "ENVOI...",
      successTitle: "Demande reçue.",
      successMessage:
        "Votre demande de réservation a bien été envoyée. Nous vous contacterons prochainement.",
      errorMessage:
        "La demande n’a pas pu être envoyée. Veuillez réessayer.",
    },
    contact: {
      badge: "CONTACT",
      title: "Contactez",
      titleAccent: "notre équipe.",
      description:
        "Contactez-nous pour vos questions, demandes de réservation et autres besoins.",
      contactInfo: "Coordonnées",
      fullName: "Nom complet",
      email: "E-mail",
      phone: "Téléphone",
      subject: "Objet",
      message: "Votre message",
      send: "ENVOYER LE MESSAGE",
      sending: "ENVOI...",
      successTitle: "Votre message a été envoyé.",
      successMessage:
        "Votre message a bien été envoyé. Nous vous répondrons dans les meilleurs délais.",
      errorMessage:
        "Le message n’a pas pu être envoyé. Veuillez réessayer.",
      viewOnMap: "VOIR SUR LA CARTE",
    },
    kutahya: {
      badge: "DÉCOUVREZ KÜTAHYA",
      title: "Une ville d’histoire, d’art",
      titleAccent: "et de culture.",
      description:
        "Kütahya est une ville remarquable à découvrir pour son art de la faïence, ses monuments historiques, ses cités antiques, ses paysages naturels et sa riche cuisine.",
      castle: "Château de Kütahya",
      castleDescription:
        "L’un des symboles majeurs de la ville, dominant Kütahya avec son caractère historique.",
      uluMosque: "Grande Mosquée",
      uluMosqueDescription:
        "L’un des édifices importants du centre historique, portant les traces de la période ottomane.",
      tileMuseum: "Musée de la Faïence",
      tileMuseumDescription:
        "Découvrez la tradition mondialement connue de la faïence de Kütahya et son patrimoine artistique.",
      germiyanStreet: "Rue Germiyan",
      germiyanStreetDescription:
        "L’une des rues emblématiques de la ville avec ses maisons traditionnelles et son atmosphère historique.",
      phrygianValley: "Vallée Phrygienne",
      phrygianValleyDescription:
        "Un parcours impressionnant entre vestiges antiques, nature singulière et formations rocheuses millénaires.",
      aizanoi: "Cité antique d’Aizanoi",
      aizanoiDescription:
        "L’une des grandes cités antiques d’Anatolie, connue pour le temple de Zeus et l’un des plus anciens bâtiments de marché au monde.",
      tileCulture: "Culture de la Faïence",
      tileCultureDescription:
        "Une tradition artistique propre à Kütahya, façonnée par des siècles de motifs, de couleurs et de savoir-faire.",
      cuisine: "Cuisine de Kütahya",
      cuisineDescription:
        "Découvrez les saveurs locales et les recettes traditionnelles de la cuisine de Kütahya.",
    },
    hotelSpaces: {
      badge: "NOTRE HÔTEL",
      title: "Des espaces pensés",
      titleAccent: "pour chaque moment.",
      description: "Découvrez notre hall, notre restaurant et notre espace petit-déjeuner.",
      lobby: "Hall",
      restaurant: "Restaurant",
      breakfast: "Petit-déjeuner",
      viewGallery: "VOIR LA GALERIE",
      noImages: "Aucune image n’est encore disponible pour cette section.",
    },
    reviews: {
      badge: "EXPÉRIENCES CLIENTS",
      title: "Que disent",
      titleAccent: "nos clients ?",
      description:
        "Découvrez une sélection d’expériences partagées sur Google par les clients ayant séjourné au Kütahya Şehir Hotel.",
      googleScore: "NOTE GOOGLE",
      googleReview: "avis Google",
      googleReviews: "avis Google",
      allGoogleReviews: "VOIR TOUS LES AVIS GOOGLE",
      googleReviewLabel: "AVIS GOOGLE",
      viewOnGoogleMaps: "VOIR SUR GOOGLE MAPS",
      noReviews: "Aucun avis actif pour le moment.",
      loading: "CHARGEMENT DES AVIS",
    },
    footer: {
      description:
        "Une expérience de séjour confortable et soignée au centre de Kütahya.",
      quickLinks: "Liens rapides",
      contact: "Contact",
      followUs: "Suivez-nous",
      rooms: "Chambres",
      hotel: "Hôtel",
      services: "Services",
      kutahya: "Kütahya",
      contactPage: "Contact",
      reservation: "Réservation",
      rights: "Tous droits réservés.",
    },
  },
};
