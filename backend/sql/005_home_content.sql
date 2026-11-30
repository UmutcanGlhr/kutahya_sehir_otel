CREATE TABLE IF NOT EXISTS homepage_content (
    id BIGSERIAL PRIMARY KEY,

    content_key VARCHAR(100) NOT NULL,
    language VARCHAR(10) NOT NULL DEFAULT 'tr',

    content_value TEXT NOT NULL DEFAULT '',

    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(content_key, language)
);

CREATE INDEX IF NOT EXISTS idx_homepage_content_language
ON homepage_content(language);


/*
|--------------------------------------------------------------------------
| TÜRKÇE VARSAYILAN İÇERİKLER
|--------------------------------------------------------------------------
*/

INSERT INTO homepage_content (
    content_key,
    language,
    content_value
)
VALUES

(
    'intro_badge',
    'tr',
    'KÜTAHYA ŞEHİR OTEL'
),

(
    'intro_title',
    'tr',
    'Şehrin merkezinde'
),

(
    'intro_title_accent',
    'tr',
    'ayrıcalıklı bir konaklama.'
),

(
    'intro_description_1',
    'tr',
    'Kütahya''nın kalbinde konumlanan Şehir Otel, modern tasarımı, özenli hizmet anlayışı ve sıcak atmosferiyle konaklamanızı özel bir deneyime dönüştürüyor.'
),

(
    'intro_description_2',
    'tr',
    'İş seyahatlerinden şehir keşiflerine kadar her konaklamada ihtiyaç duyduğunuz konforu, şehrin ruhuyla bir araya getiriyoruz.'
),

(
    'rooms_badge',
    'tr',
    'KONFORUNUZ İÇİN'
),

(
    'rooms_title',
    'tr',
    'Odalarımız'
),

(
    'rooms_description',
    'tr',
    'Modern detaylar, rahat yaşam alanları ve özenle düşünülmüş dokunuşlarla konforlu bir konaklama deneyimi.'
),

(
    'services_badge',
    'tr',
    'KONFORUN HER DETAYI'
),

(
    'services_title',
    'tr',
    'Size özel'
),

(
    'services_title_accent',
    'tr',
    'hizmetler.'
),

(
    'services_description',
    'tr',
    'Konaklamanız boyunca ihtiyaç duyabileceğiniz her ayrıntıyı önceden düşündük. Şehir merkezindeki konumumuzdan kesintisiz hizmetlerimize kadar her şey konforunuz için.'
),

(
    'breakfast_badge',
    'tr',
    'GÜNE GÜZEL BAŞLAYIN'
),

(
    'breakfast_title',
    'tr',
    'Sabahın en'
),

(
    'breakfast_title_accent',
    'tr',
    'güzel hali.'
),

(
    'breakfast_description',
    'tr',
    'Taze ürünler, sıcak lezzetler ve özenle hazırlanan kahvaltı seçenekleriyle güne keyifli bir başlangıç yapın.'
),

(
    'kutahya_badge',
    'tr',
    'ŞEHRİ KEŞFEDİN'
),

(
    'kutahya_title',
    'tr',
    'Tarihin ve'
),

(
    'kutahya_title_accent',
    'tr',
    'kültürün şehri.'
),

(
    'kutahya_description',
    'tr',
    'Çini sanatından tarihi sokaklara, Frig Vadisi''nden geleneksel Kütahya mutfağına uzanan benzersiz bir şehri keşfetmeye hazır olun.'
),

(
    'reservation_title',
    'tr',
    'Konaklamanızı'
),

(
    'reservation_title_accent',
    'tr',
    'şimdi planlayın.'
)

ON CONFLICT (content_key, language)
DO NOTHING;