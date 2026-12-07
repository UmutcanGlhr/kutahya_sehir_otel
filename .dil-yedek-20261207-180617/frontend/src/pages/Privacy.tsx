import LegalLayout, {
  CompanyBlock,
  LegalItem,
  LegalList,
  LegalSection,
} from "../components/LegalLayout";

function Privacy() {
  return (
    <LegalLayout
      eyebrow="GİZLİLİK"
      title="Gizlilik Politikası"
      description="Kütahya Şehir Otel internet sitesinde elde edilen bilgilerin kullanımı ve korunmasına ilişkin genel bilgilendirme."
    >
      <LegalSection title="Toplanan Bilgiler">
        <LegalList>
          <LegalItem>Ad soyad</LegalItem>
          <LegalItem>Telefon numarası</LegalItem>
          <LegalItem>E-posta adresi</LegalItem>
          <LegalItem>Rezervasyon tarihleri</LegalItem>
          <LegalItem>Oda tercihleri ve misafir sayısı</LegalItem>
          <LegalItem>Rezervasyon ve iletişim formlarında iletilen bilgiler</LegalItem>
          <LegalItem>Sitenin güvenliği ve çalışması için gerekli teknik kayıtlar</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title="Bilgilerin Kullanım Amaçları">
        <LegalList>
          <LegalItem>Rezervasyon işlemlerinin gerçekleştirilmesi</LegalItem>
          <LegalItem>Misafirlerle iletişim kurulması</LegalItem>
          <LegalItem>Konaklama hizmetlerinin sunulması</LegalItem>
          <LegalItem>İletişim taleplerinin yanıtlanması</LegalItem>
          <LegalItem>Sistemin ve internet sitesinin güvenliğinin sağlanması</LegalItem>
          <LegalItem>Hukuki yükümlülüklerin yerine getirilmesi</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title="Veri Güvenliği">
        <p>
          Kişisel verilerin yetkisiz erişim, kayıp, kötüye kullanım veya hukuka aykırı biçimde açıklanmasını önlemek amacıyla uygun teknik ve idari tedbirlerin uygulanmasına özen gösterilir.
        </p>
        <p>
          İnternet üzerinden yapılan hiçbir veri aktarım yönteminin mutlak güvenliği garanti edilemez.
        </p>
      </LegalSection>

      <LegalSection title="Üçüncü Taraf Hizmetleri">
        <p>
          İnternet sitesi; harita, güvenlik, SMS, e-posta, sunucu ve benzeri hizmetlerin sağlanması amacıyla üçüncü taraf hizmetlerden yararlanabilir. Bu hizmetler kapsamında yalnızca ilgili hizmetin yürütülmesi için gerekli verilerin kullanılması amaçlanır.
        </p>
      </LegalSection>

      <LegalSection title="Dış Bağlantılar">
        <p>
          Web sitesinde üçüncü kişilere ait internet sitelerine bağlantılar bulunabilir. Bu sitelerin kendi gizlilik ve veri işleme uygulamalarından Kütahya Şehir Otel sorumlu değildir.
        </p>
      </LegalSection>

      <LegalSection title="İletişim">
        <CompanyBlock />
        <p className="text-[11px] text-black/40">
          Son Güncelleme: Aralık 2026
        </p>
      </LegalSection>
    </LegalLayout>
  );
}

export default Privacy;
