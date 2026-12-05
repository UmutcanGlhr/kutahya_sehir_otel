import LegalLayout, {
  CompanyBlock,
  LegalSection,
} from "../components/LegalLayout";

function Cookies() {
  return (
    <LegalLayout
      eyebrow="ÇEREZLER"
      title="Çerez Politikası"
      description="Kütahya Şehir Otel internet sitesinde kullanılabilecek çerezler ve tercihlerinize ilişkin bilgilendirme."
    >
      <LegalSection title="Çerez Nedir?">
        <p>
          Çerezler, ziyaret edilen internet siteleri tarafından tarayıcı veya cihaz üzerinde saklanabilen küçük veri dosyalarıdır. İnternet sitesinin düzgün çalışması, tercihlerin hatırlanması ve gerekli olması halinde kullanım istatistiklerinin oluşturulması amacıyla kullanılabilir.
        </p>
      </LegalSection>

      <LegalSection title="Zorunlu Çerezler">
        <p>
          Web sitesinin temel fonksiyonlarının çalışması ve güvenliğin sağlanması amacıyla kullanılan çerezlerdir. Bu çerezler olmadan internet sitesinin veya rezervasyon sisteminin bazı fonksiyonları düzgün çalışmayabilir.
        </p>
      </LegalSection>

      <LegalSection title="İşlevsel Çerezler">
        <p>
          Dil veya kullanıcı tercihleri gibi ziyaretçi tarafından seçilen ayarların hatırlanmasına yardımcı olan çerezlerdir.
        </p>
      </LegalSection>

      <LegalSection title="Analitik Çerezler">
        <p>
          Ziyaretçilerin siteyi nasıl kullandığını anlamak ve internet sitesinin performansını geliştirmek amacıyla kullanılabilir. Hukuken gerekli olduğu durumlarda kullanıcı tercihi alınmadan etkinleştirilmez.
        </p>
      </LegalSection>

      <LegalSection title="Reklam ve Pazarlama Çerezleri">
        <p>
          Reklam gösterimi veya kampanya performansı ölçümü amacıyla kullanılabilecek çerezlerdir. Bu tür çerezler kullanılması halinde gerekli izin ve tercih mekanizmaları uygulanır.
        </p>
      </LegalSection>

      <LegalSection title="Çerez Tercihleri">
        <p>
          Zorunlu olmayan çerezler kullanılması halinde ziyaretçiye kabul, reddetme ve tercihlerini yönetme seçenekleri sunulabilir. Zorunlu olmayan ve açık rızaya dayanan çerezler, kullanıcı izin verinceye kadar varsayılan olarak devre dışı tutulmalıdır.
        </p>
      </LegalSection>

      <LegalSection title="Tarayıcı Ayarları">
        <p>
          Çerezler kullanılan tarayıcının ayarlarından silinebilir veya engellenebilir. Zorunlu çerezlerin engellenmesi sitenin bazı özelliklerinin çalışmasını etkileyebilir.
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

export default Cookies;
