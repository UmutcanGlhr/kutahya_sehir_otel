import { useSiteCopy } from "../i18n/siteCopy";
import LegalLayout, {
  CompanyBlock,
  LegalSection,
} from "../components/LegalLayout";

function Cookies() {
  const siteCopy = useSiteCopy();

  return (
    <LegalLayout
      eyebrow={siteCopy("ÇEREZLER")}
      title={siteCopy("Çerez Politikası")}
      description={siteCopy("Kütahya Şehir Otel internet sitesinde kullanılabilecek çerezler ve tercihlerinize ilişkin bilgilendirme.")}
    >
      <LegalSection title={siteCopy("Çerez Nedir?")}>
        <p>{siteCopy("Çerezler, ziyaret edilen internet siteleri tarafından tarayıcı veya cihaz üzerinde saklanabilen küçük veri dosyalarıdır. İnternet sitesinin düzgün çalışması, tercihlerin hatırlanması ve gerekli olması halinde kullanım istatistiklerinin oluşturulması amacıyla kullanılabilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("Zorunlu Çerezler")}>
        <p>{siteCopy("Web sitesinin temel fonksiyonlarının çalışması ve güvenliğin sağlanması amacıyla kullanılan çerezlerdir. Bu çerezler olmadan internet sitesinin veya rezervasyon sisteminin bazı fonksiyonları düzgün çalışmayabilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("İşlevsel Çerezler")}>
        <p>{siteCopy("Dil veya kullanıcı tercihleri gibi ziyaretçi tarafından seçilen ayarların hatırlanmasına yardımcı olan çerezlerdir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("Analitik Çerezler")}>
        <p>{siteCopy("Ziyaretçilerin siteyi nasıl kullandığını anlamak ve internet sitesinin performansını geliştirmek amacıyla kullanılabilir. Hukuken gerekli olduğu durumlarda kullanıcı tercihi alınmadan etkinleştirilmez.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("Reklam ve Pazarlama Çerezleri")}>
        <p>{siteCopy("Reklam gösterimi veya kampanya performansı ölçümü amacıyla kullanılabilecek çerezlerdir. Bu tür çerezler kullanılması halinde gerekli izin ve tercih mekanizmaları uygulanır.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("Çerez Tercihleri")}>
        <p>{siteCopy("Zorunlu olmayan çerezler kullanılması halinde ziyaretçiye kabul, reddetme ve tercihlerini yönetme seçenekleri sunulabilir. Zorunlu olmayan ve açık rızaya dayanan çerezler, kullanıcı izin verinceye kadar varsayılan olarak devre dışı tutulmalıdır.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("Tarayıcı Ayarları")}>
        <p>{siteCopy("Çerezler kullanılan tarayıcının ayarlarından silinebilir veya engellenebilir. Zorunlu çerezlerin engellenmesi sitenin bazı özelliklerinin çalışmasını etkileyebilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("İletişim")}>
        <CompanyBlock />
        <p className="text-[11px] text-black/40">{siteCopy("Son Güncelleme: Aralık 2026")}</p>
      </LegalSection>
    </LegalLayout>
  );
}

export default Cookies;
