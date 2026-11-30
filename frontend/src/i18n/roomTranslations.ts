import type {
  LanguageCode,
} from "./translations";

export type LocalizedRoomContent = {
  name: string;
  shortDescription: string;
  description: string;
  bed: string;
  features: string[];
};

type RoomLanguageMap = Record<
  string,
  LocalizedRoomContent
>;

const tr: RoomLanguageMap = {
  "standart-oda": {
    name: "Standart Oda",
    shortDescription:
      "Konforlu ve işlevsel bir konaklama deneyimi.",
    description:
      "Modern detayları ve rahat kullanım alanıyla hem iş hem de şehir seyahatleri için konforlu bir konaklama sunar.",
    bed: "Çift Kişilik Yatak",
    features: [
      "Ücretsiz Wi-Fi",
      "Klima",
      "Televizyon",
      "Özel Banyo",
    ],
  },
  "deluxe-oda": {
    name: "Deluxe Oda",
    shortDescription:
      "Daha geniş alan, daha ayrıcalıklı konfor.",
    description:
      "Geniş yaşam alanı ve özenli detaylarıyla konforunu bir adım ileri taşımak isteyen misafirler için tasarlanmıştır.",
    bed: "Çift Kişilik Yatak",
    features: [
      "Ücretsiz Wi-Fi",
      "Klima",
      "Televizyon",
      "Özel Banyo",
    ],
  },
  "aile-odasi": {
    name: "Aile Odası",
    shortDescription:
      "Ailenizle birlikte rahat ve ferah bir konaklama.",
    description:
      "Ailelerin ihtiyaçları düşünülerek hazırlanan geniş alanı ve kullanışlı yatak düzeniyle keyifli bir konaklama sunar.",
    bed: "Aile Yatak Düzeni",
    features: [
      "Ücretsiz Wi-Fi",
      "Klima",
      "Televizyon",
      "Özel Banyo",
    ],
  },
  "twin-oda": {
    name: "Twin Oda",
    shortDescription:
      "Ayrı yataklı, konforlu ve kullanışlı oda.",
    description:
      "İki ayrı yatak tercih eden misafirler için hazırlanmış, modern ve konforlu bir konaklama alanıdır.",
    bed: "2 Tek Kişilik Yatak",
    features: [
      "Ücretsiz Wi-Fi",
      "Klima",
      "Televizyon",
      "Özel Banyo",
    ],
  },
  "economic-oda": {
    name: "Economic Oda",
    shortDescription:
      "Sade, rahat ve ekonomik konaklama.",
    description:
      "Temel konfor ihtiyaçlarını karşılayan işlevsel yapısıyla ekonomik ve rahat bir konaklama alternatifi sunar.",
    bed: "Çift Kişilik Yatak",
    features: [
      "Ücretsiz Wi-Fi",
      "Klima",
      "Televizyon",
      "Özel Banyo",
    ],
  },
};

const en: RoomLanguageMap = {
  "standart-oda": {
    name: "Standard Room",
    shortDescription:
      "A comfortable and practical stay.",
    description:
      "With modern details and a comfortable layout, it offers a pleasant stay for both business and city trips.",
    bed: "Double Bed",
    features: [
      "Free Wi-Fi",
      "Air Conditioning",
      "Television",
      "Private Bathroom",
    ],
  },
  "deluxe-oda": {
    name: "Deluxe Room",
    shortDescription:
      "More space and elevated comfort.",
    description:
      "Designed for guests seeking extra comfort, with a spacious living area and carefully considered details.",
    bed: "Double Bed",
    features: [
      "Free Wi-Fi",
      "Air Conditioning",
      "Television",
      "Private Bathroom",
    ],
  },
  "aile-odasi": {
    name: "Family Room",
    shortDescription:
      "A spacious and comfortable stay for families.",
    description:
      "Created with families in mind, offering generous space and a practical bed arrangement for a relaxing stay.",
    bed: "Family Bed Setup",
    features: [
      "Free Wi-Fi",
      "Air Conditioning",
      "Television",
      "Private Bathroom",
    ],
  },
  "twin-oda": {
    name: "Twin Room",
    shortDescription:
      "Comfortable accommodation with separate beds.",
    description:
      "A modern and comfortable room prepared for guests who prefer two separate beds.",
    bed: "2 Single Beds",
    features: [
      "Free Wi-Fi",
      "Air Conditioning",
      "Television",
      "Private Bathroom",
    ],
  },
  "economic-oda": {
    name: "Economy Room",
    shortDescription:
      "Simple, comfortable and economical.",
    description:
      "A practical accommodation option that provides essential comfort in a simple and functional setting.",
    bed: "Double Bed",
    features: [
      "Free Wi-Fi",
      "Air Conditioning",
      "Television",
      "Private Bathroom",
    ],
  },
};

const fa: RoomLanguageMap = {
  "standart-oda": {
    name: "اتاق استاندارد",
    shortDescription:
      "اقامتی راحت و کاربردی.",
    description:
      "با جزئیات مدرن و فضای راحت، گزینه‌ای مناسب برای سفرهای کاری و گردش شهری است.",
    bed: "تخت دونفره",
    features: [
      "وای‌فای رایگان",
      "تهویه مطبوع",
      "تلویزیون",
      "حمام اختصاصی",
    ],
  },
  "deluxe-oda": {
    name: "اتاق دلوکس",
    shortDescription:
      "فضای بیشتر و آسایش ویژه‌تر.",
    description:
      "با فضای بزرگ‌تر و جزئیات دقیق برای مهمانانی طراحی شده است که آسایش بیشتری می‌خواهند.",
    bed: "تخت دونفره",
    features: [
      "وای‌فای رایگان",
      "تهویه مطبوع",
      "تلویزیون",
      "حمام اختصاصی",
    ],
  },
  "aile-odasi": {
    name: "اتاق خانوادگی",
    shortDescription:
      "اقامتی راحت و جادار برای خانواده‌ها.",
    description:
      "با فضای بزرگ و چیدمان مناسب تخت‌ها برای نیازهای خانواده‌ها طراحی شده است.",
    bed: "چیدمان تخت خانوادگی",
    features: [
      "وای‌فای رایگان",
      "تهویه مطبوع",
      "تلویزیون",
      "حمام اختصاصی",
    ],
  },
  "twin-oda": {
    name: "اتاق تویین",
    shortDescription:
      "اتاقی راحت با تخت‌های جداگانه.",
    description:
      "برای مهمانانی که دو تخت جداگانه را ترجیح می‌دهند، با طراحی مدرن و راحت آماده شده است.",
    bed: "۲ تخت یک‌نفره",
    features: [
      "وای‌فای رایگان",
      "تهویه مطبوع",
      "تلویزیون",
      "حمام اختصاصی",
    ],
  },
  "economic-oda": {
    name: "اتاق اقتصادی",
    shortDescription:
      "اقامتی ساده، راحت و اقتصادی.",
    description:
      "گزینه‌ای کاربردی و مقرون‌به‌صرفه که نیازهای اصلی آسایش را فراهم می‌کند.",
    bed: "تخت دونفره",
    features: [
      "وای‌فای رایگان",
      "تهویه مطبوع",
      "تلویزیون",
      "حمام اختصاصی",
    ],
  },
};

const ru: RoomLanguageMap = {
  "standart-oda": {
    name: "Стандартный номер",
    shortDescription:
      "Комфортное и практичное проживание.",
    description:
      "Современные детали и удобная планировка делают номер подходящим как для деловых поездок, так и для отдыха в городе.",
    bed: "Двуспальная кровать",
    features: [
      "Бесплатный Wi-Fi",
      "Кондиционер",
      "Телевизор",
      "Собственная ванная",
    ],
  },
  "deluxe-oda": {
    name: "Номер Делюкс",
    shortDescription:
      "Больше пространства и повышенный комфорт.",
    description:
      "Просторный номер с продуманными деталями для гостей, которые ценят дополнительный комфорт.",
    bed: "Двуспальная кровать",
    features: [
      "Бесплатный Wi-Fi",
      "Кондиционер",
      "Телевизор",
      "Собственная ванная",
    ],
  },
  "aile-odasi": {
    name: "Семейный номер",
    shortDescription:
      "Просторное и удобное размещение для семьи.",
    description:
      "Номер с увеличенным пространством и удобной конфигурацией кроватей, созданный с учётом потребностей семей.",
    bed: "Семейная конфигурация кроватей",
    features: [
      "Бесплатный Wi-Fi",
      "Кондиционер",
      "Телевизор",
      "Собственная ванная",
    ],
  },
  "twin-oda": {
    name: "Номер Twin",
    shortDescription:
      "Комфортный номер с раздельными кроватями.",
    description:
      "Современный номер для гостей, предпочитающих две отдельные кровати.",
    bed: "2 односпальные кровати",
    features: [
      "Бесплатный Wi-Fi",
      "Кондиционер",
      "Телевизор",
      "Собственная ванная",
    ],
  },
  "economic-oda": {
    name: "Экономичный номер",
    shortDescription:
      "Простое, комфортное и выгодное размещение.",
    description:
      "Практичный вариант проживания с необходимым уровнем комфорта по доступной цене.",
    bed: "Двуспальная кровать",
    features: [
      "Бесплатный Wi-Fi",
      "Кондиционер",
      "Телевизор",
      "Собственная ванная",
    ],
  },
};

const fr: RoomLanguageMap = {
  "standart-oda": {
    name: "Chambre Standard",
    shortDescription:
      "Un séjour confortable et fonctionnel.",
    description:
      "Avec ses détails modernes et son agencement confortable, elle convient aussi bien aux voyages d’affaires qu’aux séjours urbains.",
    bed: "Lit double",
    features: [
      "Wi-Fi gratuit",
      "Climatisation",
      "Télévision",
      "Salle de bain privée",
    ],
  },
  "deluxe-oda": {
    name: "Chambre Deluxe",
    shortDescription:
      "Plus d’espace et davantage de confort.",
    description:
      "Une chambre spacieuse aux détails soignés, pensée pour les clients recherchant un niveau de confort supérieur.",
    bed: "Lit double",
    features: [
      "Wi-Fi gratuit",
      "Climatisation",
      "Télévision",
      "Salle de bain privée",
    ],
  },
  "aile-odasi": {
    name: "Chambre Familiale",
    shortDescription:
      "Un séjour spacieux et confortable en famille.",
    description:
      "Pensée pour les familles, elle offre un espace généreux et une configuration de couchage pratique.",
    bed: "Configuration familiale",
    features: [
      "Wi-Fi gratuit",
      "Climatisation",
      "Télévision",
      "Salle de bain privée",
    ],
  },
  "twin-oda": {
    name: "Chambre Twin",
    shortDescription:
      "Une chambre confortable avec lits séparés.",
    description:
      "Une chambre moderne et confortable pour les clients qui préfèrent deux lits séparés.",
    bed: "2 lits simples",
    features: [
      "Wi-Fi gratuit",
      "Climatisation",
      "Télévision",
      "Salle de bain privée",
    ],
  },
  "economic-oda": {
    name: "Chambre Économique",
    shortDescription:
      "Un séjour simple, confortable et économique.",
    description:
      "Une solution pratique et abordable offrant l’essentiel du confort dans un cadre fonctionnel.",
    bed: "Lit double",
    features: [
      "Wi-Fi gratuit",
      "Climatisation",
      "Télévision",
      "Salle de bain privée",
    ],
  },
};

export const roomTranslations: Record<
  LanguageCode,
  RoomLanguageMap
> = {
  tr,
  en,
  fa,
  ru,
  fr,
};

export function getLocalizedRoomContent(
  slug: string,
  language: LanguageCode
): LocalizedRoomContent | null {
  return (
    roomTranslations[
      language
    ]?.[slug] ||
    roomTranslations.tr?.[
      slug
    ] ||
    null
  );
}

export function getLocalizedRoomName(
  slug: string,
  language: LanguageCode,
  fallback: string
) {
  return (
    getLocalizedRoomContent(
      slug,
      language
    )?.name ||
    fallback
  );
}
