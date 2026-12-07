import { useSiteCopy } from "../i18n/siteCopy";
import LegalLayout, {
  CompanyBlock,
  LegalItem,
  LegalList,
  LegalSection,
} from "../components/LegalLayout";

function ReservationTerms() {
  const siteCopy = useSiteCopy();

  return (
    <LegalLayout
      eyebrow={siteCopy("REZERVASYON")}
      title={siteCopy("Rezervasyon, İptal ve İade Koşulları")}
      description={siteCopy("Kütahya Şehir Otel internet sitesi üzerinden oluşturulan rezervasyon taleplerine ilişkin temel koşullar.")}
    >
      <LegalSection title={siteCopy("1. Rezervasyon")}>
        <p>{siteCopy("İnternet sitesi üzerinden oluşturulan rezervasyon talebi Kütahya Şehir Otel’e iletilir. Rezervasyonun kesinleşmesi, otel tarafından rezervasyonun onaylanmasına bağlıdır.")}</p>
        <p>{siteCopy("Misafire rezervasyon talebinin alınması ve rezervasyonun onay durumu SMS, telefon, e-posta veya diğer uygun iletişim yöntemleri aracılığıyla bildirilebilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("2. Bilgilerin Doğruluğu")}>
        <p>{siteCopy("Rezervasyon yapan kişi aşağıdaki bilgileri doğru ve eksiksiz bildirmekle sorumludur:")}</p>
        <LegalList>
          <LegalItem>{siteCopy("Ad soyad")}</LegalItem>
          <LegalItem>{siteCopy("Telefon")}</LegalItem>
          <LegalItem>{siteCopy("E-posta")}</LegalItem>
          <LegalItem>{siteCopy("Konaklama tarihleri")}</LegalItem>
          <LegalItem>{siteCopy("Misafir sayısı")}</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title={siteCopy("3. Giriş ve Çıkış")}>
        <p>{siteCopy("Rezervasyon sırasında belirtilen giriş ve çıkış tarihleri rezervasyonun temel unsurlarındandır. Erken giriş veya geç çıkış talepleri otelin müsaitlik durumuna göre değerlendirilir ve ek ücrete tabi olabilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("4. Oda Tipi ve Misafir Sayısı")}>
        <p>{siteCopy("Rezervasyon yalnızca seçilen oda tipi ve bildirilen misafir sayısı için geçerlidir. Oda kapasitesini aşan talepler kabul edilmeyebilir veya uygun oda değişikliği ve fiyat farkı uygulanabilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("5. Fiyatlar")}>
        <p>{siteCopy("Rezervasyon sırasında görüntülenen toplam fiyat; seçilen oda, tarih ve gece sayısına göre hesaplanır. Ek hizmetler, erken giriş, geç çıkış veya rezervasyon sırasında belirtilmeyen diğer hizmetler ayrıca ücretlendirilebilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("6. Rezervasyonun Onaylanması")}>
        <p>{siteCopy("Web sitesi üzerinden talep oluşturulması tek başına rezervasyonun kesinleştiği anlamına gelmez. Rezervasyon, otelin onayının ardından kesinleşir.")}</p>
        <p>{siteCopy("Otel; kapasite, teknik hata, sistemsel sorun, yanlış fiyatlandırma veya mücbir sebep gibi istisnai hallerde rezervasyon talebini kabul etmeme hakkını saklı tutar.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("7. İptal ve Değişiklik")}>
        <p>{siteCopy("Rezervasyon iptal veya tarih değişikliği talepleri mümkün olan en kısa sürede otelle iletişime geçilerek bildirilmelidir. İptal ve değişiklik şartları rezervasyon tarihi, konaklama tarihi, tarife, kampanya ve ödeme durumuna göre değişebilir.")}</p>
        <p>{siteCopy("Rezervasyon sırasında kullanıcıya özel bir iptal veya iade koşulu gösterilmişse öncelikle bu koşul uygulanır.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("8. Cayma Hakkı")}>
        <p>{siteCopy("Belirli bir tarihte veya dönemde yerine getirilmesi gereken konaklama hizmetlerine ilişkin rezervasyonlar, ilgili tüketici mevzuatında düzenlenen cayma hakkı istisnaları kapsamında değerlendirilebilir. Bu nedenle genel 14 günlük cayma hakkının her rezervasyonda uygulanacağı kabul edilmemelidir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("9. Rezervasyona Gelmeme (No-Show)")}>
        <p>{siteCopy("Misafirin rezervasyon tarihinde otele gelmemesi ve önceden iptal bildiriminde bulunmaması halinde rezervasyon no-show olarak değerlendirilebilir. Uygulanacak ücretlendirme, rezervasyon sırasında belirtilen tarife ve iptal koşullarına göre belirlenir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("10. Mücbir Sebepler")}>
        <p>{siteCopy("Doğal afet, savaş, resmi makam kararları, salgın, ulaşımın ciddi biçimde kesintiye uğraması veya tarafların kontrolü dışında meydana gelen benzeri olağanüstü durumlarda rezervasyonların uygulanması veya değiştirilmesi olayın şartlarına göre değerlendirilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("11. Ödeme ve İade")}>
        <p>{siteCopy("İade işlemleri gerektiğinde kullanılan ödeme yöntemi ve ilgili finans kuruluşlarının işlem süreleri dikkate alınarak gerçekleştirilir. Banka veya ödeme kuruluşlarından kaynaklanan işlem süreleri otelin doğrudan kontrolünde değildir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("12. Uyuşmazlıklar")}>
        <p>{siteCopy("Tüketicilerin yürürlükteki mevzuattan doğan başvuru hakları saklıdır. Uyuşmazlığın niteliği ve parasal sınırına göre ilgili Tüketici Hakem Heyeti, Tüketici Mahkemesi veya diğer yetkili mercilere başvurulabilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("13. Hizmet Sağlayıcı")}>
        <CompanyBlock />
        <p className="text-[11px] text-black/40">{siteCopy("Son Güncelleme: Aralık 2026")}</p>
      </LegalSection>
    </LegalLayout>
  );
}

export default ReservationTerms;
