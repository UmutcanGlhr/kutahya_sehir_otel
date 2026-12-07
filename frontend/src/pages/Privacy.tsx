import { useSiteCopy } from "../i18n/siteCopy";
import LegalLayout, {
  CompanyBlock,
  LegalItem,
  LegalList,
  LegalSection,
} from "../components/LegalLayout";

function Privacy() {
  const siteCopy = useSiteCopy();

  return (
    <LegalLayout
      eyebrow={siteCopy("GİZLİLİK")}
      title={siteCopy("Gizlilik Politikası")}
      description={siteCopy("Kütahya Şehir Otel internet sitesinde elde edilen bilgilerin kullanımı ve korunmasına ilişkin genel bilgilendirme.")}
    >
      <LegalSection title={siteCopy("Toplanan Bilgiler")}>
        <LegalList>
          <LegalItem>{siteCopy("Ad soyad")}</LegalItem>
          <LegalItem>{siteCopy("Telefon numarası")}</LegalItem>
          <LegalItem>{siteCopy("E-posta adresi")}</LegalItem>
          <LegalItem>{siteCopy("Rezervasyon tarihleri")}</LegalItem>
          <LegalItem>{siteCopy("Oda tercihleri ve misafir sayısı")}</LegalItem>
          <LegalItem>{siteCopy("Rezervasyon ve iletişim formlarında iletilen bilgiler")}</LegalItem>
          <LegalItem>{siteCopy("Sitenin güvenliği ve çalışması için gerekli teknik kayıtlar")}</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title={siteCopy("Bilgilerin Kullanım Amaçları")}>
        <LegalList>
          <LegalItem>{siteCopy("Rezervasyon işlemlerinin gerçekleştirilmesi")}</LegalItem>
          <LegalItem>{siteCopy("Misafirlerle iletişim kurulması")}</LegalItem>
          <LegalItem>{siteCopy("Konaklama hizmetlerinin sunulması")}</LegalItem>
          <LegalItem>{siteCopy("İletişim taleplerinin yanıtlanması")}</LegalItem>
          <LegalItem>{siteCopy("Sistemin ve internet sitesinin güvenliğinin sağlanması")}</LegalItem>
          <LegalItem>{siteCopy("Hukuki yükümlülüklerin yerine getirilmesi")}</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title={siteCopy("Veri Güvenliği")}>
        <p>{siteCopy("Kişisel verilerin yetkisiz erişim, kayıp, kötüye kullanım veya hukuka aykırı biçimde açıklanmasını önlemek amacıyla uygun teknik ve idari tedbirlerin uygulanmasına özen gösterilir.")}</p>
        <p>{siteCopy("İnternet üzerinden yapılan hiçbir veri aktarım yönteminin mutlak güvenliği garanti edilemez.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("Üçüncü Taraf Hizmetleri")}>
        <p>{siteCopy("İnternet sitesi; harita, güvenlik, SMS, e-posta, sunucu ve benzeri hizmetlerin sağlanması amacıyla üçüncü taraf hizmetlerden yararlanabilir. Bu hizmetler kapsamında yalnızca ilgili hizmetin yürütülmesi için gerekli verilerin kullanılması amaçlanır.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("Dış Bağlantılar")}>
        <p>{siteCopy("Web sitesinde üçüncü kişilere ait internet sitelerine bağlantılar bulunabilir. Bu sitelerin kendi gizlilik ve veri işleme uygulamalarından Kütahya Şehir Otel sorumlu değildir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("İletişim")}>
        <CompanyBlock />
        <p className="text-[11px] text-black/40">{siteCopy("Son Güncelleme: Aralık 2026")}</p>
      </LegalSection>
    </LegalLayout>
  );
}

export default Privacy;
