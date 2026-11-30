

import standard1 from "../assets/rooms/standart/standard-1.jpg";
import standard2 from "../assets/rooms/standart/standard-2.jpg";
import standard3 from "../assets/rooms/standart/standard-3.jpg";
import standard4 from "../assets/rooms/standart/standard-4.jpg";

import deluxe1 from "../assets/rooms/deluxe/deluxe-1.jpg";
import deluxe2 from "../assets/rooms/deluxe/deluxe-2.jpg";
import deluxe3 from "../assets/rooms/deluxe/deluxe-3.jpg";
import deluxe4 from "../assets/rooms/deluxe/deluxe-4.jpg";

import family1 from "../assets/rooms/aile/family-1.jpg";
import family2 from "../assets/rooms/aile/family-2.jpg";
import family3 from "../assets/rooms/aile/family-3.jpg";
import family4 from "../assets/rooms/aile/family-4.jpg";

import twin1 from "../assets/rooms/twin/twin-1.jpg";
import twin2 from "../assets/rooms/twin/twin-2.jpg";
import twin3 from "../assets/rooms/twin/twin-3.jpg";
import twin4 from "../assets/rooms/twin/twin-4.jpg";

import economic1 from "../assets/rooms/economic/economic-1.jpg";
import economic2 from "../assets/rooms/economic/economic-2.jpg";


export type Room = {
  id: number;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  capacity: number;
  size: number;
  bed: string;
  image: string;
  images: string[];
  basePrice: number;
  features: string[];
  featured?: boolean;
};

export const rooms: Room[] = [
  {
  id: 1,
  slug: "standart-oda",
  name: "Standart Oda",

  shortDescription:
    "Şehir konaklamaları için modern, sade ve konforlu bir yaşam alanı.",

  description:
    "Kütahya Şehir Otel Standart Oda, modern tasarımı ve konforlu yaşam alanıyla hem iş hem de şehir seyahatleri için rahat bir konaklama deneyimi sunar.",

  capacity: 2,

  size: 24,

  bed: "Çift Kişilik Yatak",

  image: standard1,

  images: [
    standard1,
    standard2,
    standard3,
    standard4,
  ],

  basePrice: 2200,

  features: [
    "Ücretsiz Wi-Fi",
    "Klima",
    "Televizyon",
    "Özel Banyo",
    "Saç Kurutma Makinesi",
    "Çalışma Alanı",
  ],

  featured: true,
},

  {
    id: 2,
    slug: "deluxe-oda",
    name: "Deluxe Oda",
    shortDescription:
      "Daha geniş yaşam alanı ve ekstra konfor arayan misafirlerimiz için.",
    description:
      "Deluxe Oda, ferah kullanım alanı ve zarif detaylarıyla konaklama deneyiminizi bir üst seviyeye taşır.",
    capacity: 2,
    size: 32,
    bed: "King Size Yatak",
    image: deluxe1,

images: [
  deluxe1,
  deluxe2,
  deluxe3,
  deluxe4,
],
    basePrice: 2800,
    features: [
      "Ücretsiz Wi-Fi",
      "Klima",
      "Televizyon",
      "Özel Banyo",
      "Oturma Alanı",
      "Çalışma Masası",
    ],
  },

  {
    id: 3,
    slug: "aile-odasi",
    name: "Aile Odası",
    shortDescription:
      "Aileler ve daha geniş konaklama ihtiyacı için tasarlanmış ferah oda.",
    description:
      "Aile Odası, birlikte seyahat eden misafirler için geniş ve konforlu bir alan sunar.",
    capacity: 4,
    size: 40,
    bed: "2 Yatak",
    image: family1,

images: [
  family1,
  family2,
  family3,
  family4,
],
    basePrice: 3600,
    features: [
      "Ücretsiz Wi-Fi",
      "Klima",
      "Televizyon",
      "Özel Banyo",
      "Geniş Yaşam Alanı",
      "Aile Kullanımına Uygun",
    ],
  },
{
  id: 4,
  slug: "twin-oda",
  name: "Twin Oda",
  shortDescription:
    "İki ayrı yatak seçeneğiyle arkadaşlar ve birlikte seyahat eden misafirler için ideal konaklama alanı.",
  description:
    "Twin Oda, birlikte seyahat eden ancak ayrı yatak tercih eden misafirler için konforlu ve işlevsel bir konaklama deneyimi sunar. Modern detayları, ferah kullanım alanı ve iki ayrı yatağıyla iş veya şehir seyahatleri için ideal bir seçenektir.",
  capacity: 2,
  size: 26,
  bed: "2 Tek Kişilik Yatak",
  basePrice: 2750,
  image: twin1,

images: [
  twin1,
  twin2,
  twin3,
  twin4,
],
  features: [
    "Ücretsiz Wi-Fi",
    "Klima",
    "Televizyon",
    "Özel Banyo",
    "2 Tek Kişilik Yatak",
    "Çalışma Alanı",
    "Saç Kurutma Makinesi",
  ],
  featured: false,
},
{
  id: 5,
  slug: "economic-oda",
  name: "Economic Oda",
  shortDescription:
    "Sade, işlevsel ve avantajlı bir konaklama tercih eden misafirlerimiz için ideal oda seçeneği.",
  description:
    "Economic Oda, temel konfor beklentilerini karşılayan sade ve işlevsel yapısıyla ekonomik bir konaklama alternatifi sunar. Kısa şehir ziyaretleri ve iş seyahatleri için kullanışlı bir seçenektir.",
  capacity: 2,
  size: 20,
  bed: "Çift Kişilik Yatak",
  basePrice: 2250,
  image: economic1,

images: [
  economic1,
  economic2,
],
  features: [
    "Ücretsiz Wi-Fi",
    "Klima",
    "Televizyon",
    "Özel Banyo",
    "Çift Kişilik Yatak",
    "Saç Kurutma Makinesi",
  ],
  featured: false,
},
  
];