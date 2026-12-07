import { useSiteCopy } from "../i18n/siteCopy";
import LegalLayout, {
  CompanyBlock,
  LegalItem,
  LegalList,
  LegalSection,
} from "../components/LegalLayout";

function Kvkk() {
  const siteCopy = useSiteCopy();

  return (
    <LegalLayout
      eyebrow={siteCopy("KİŞİSEL VERİLERİN KORUNMASI")}
      title={siteCopy("KVKK Aydınlatma Metni")}
      description={siteCopy("Kütahya Şehir Otel tarafından kişisel verilerin hangi amaçlarla ve hangi hukuki sebeplerle işlendiğine ilişkin bilgilendirme.")}
    >
      <LegalSection title={siteCopy("1. Veri Sorumlusu")}>
        <p>{siteCopy("6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamında kişisel verileriniz, veri sorumlusu sıfatıyla GİMİ Turizm İnşaat Ltd. Şti. tarafından işlenebilmektedir.")}</p>
        <CompanyBlock />
      </LegalSection>

      <LegalSection title={siteCopy("2. İşlenen Kişisel Veriler")}>
        <LegalList>
          <LegalItem>{siteCopy("Ad ve soyad")}</LegalItem>
          <LegalItem>{siteCopy("Telefon numarası")}</LegalItem>
          <LegalItem>{siteCopy("E-posta adresi")}</LegalItem>
          <LegalItem>{siteCopy("Rezervasyon giriş ve çıkış tarihleri")}</LegalItem>
          <LegalItem>{siteCopy("Oda tercihleri")}</LegalItem>
          <LegalItem>{siteCopy("Yetişkin ve çocuk sayısı")}</LegalItem>
          <LegalItem>{siteCopy("Rezervasyon kapsamında iletilen özel talepler")}</LegalItem>
          <LegalItem>{siteCopy("Rezervasyon kodu ve rezervasyon durumu")}</LegalItem>
          <LegalItem>{siteCopy("İnternet sitesi kullanımına ilişkin teknik kayıtlar ve zorunlu çerez bilgileri")}</LegalItem>
          <LegalItem>{siteCopy("İletişim veya rezervasyon formlarında kullanıcı tarafından paylaşılan diğer bilgiler")}</LegalItem>
        </LegalList>
        <p>{siteCopy("Özel talep alanına sağlık bilgisi veya diğer özel nitelikli kişisel verilerin yazılmaması tavsiye edilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("3. Kişisel Verilerin İşlenme Amaçları")}>
        <LegalList>
          <LegalItem>{siteCopy("Rezervasyon taleplerinin alınması ve yönetilmesi")}</LegalItem>
          <LegalItem>{siteCopy("Rezervasyonun oluşturulması, onaylanması, değiştirilmesi veya iptal edilmesi")}</LegalItem>
          <LegalItem>{siteCopy("Konaklama hizmetlerinin planlanması ve sunulması")}</LegalItem>
          <LegalItem>{siteCopy("Misafirlerle iletişim kurulması")}</LegalItem>
          <LegalItem>{siteCopy("Rezervasyon bildirimlerinin SMS ve benzeri iletişim kanallarıyla gerçekleştirilmesi")}</LegalItem>
          <LegalItem>{siteCopy("Misafir taleplerinin ve iletişim başvurularının cevaplandırılması")}</LegalItem>
          <LegalItem>{siteCopy("Finans, muhasebe ve vergisel yükümlülüklerin yerine getirilmesi")}</LegalItem>
          <LegalItem>{siteCopy("Bilgi güvenliği süreçlerinin yürütülmesi")}</LegalItem>
          <LegalItem>{siteCopy("Yetkili kamu kurum ve kuruluşlarının taleplerinin karşılanması")}</LegalItem>
          <LegalItem>{siteCopy("Olası uyuşmazlıklarda hakların tesisi, kullanılması veya korunması")}</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title={siteCopy("4. Hukuki Sebepler")}>
        <p>{siteCopy("Kişisel verileriniz KVKK’nın 5. maddesinde düzenlenen; sözleşmenin kurulması veya ifasıyla doğrudan ilgili olma, veri sorumlusunun hukuki yükümlülüğünü yerine getirebilmesi, bir hakkın tesisi, kullanılması veya korunması ve meşru menfaat gibi hukuki sebeplere dayanılarak işlenebilir.")}</p>
        <p>{siteCopy("Açık rızanın gerekli olduğu ayrı bir veri işleme faaliyeti bulunması halinde ilgili kişiden ayrıca açık rıza alınır.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("5. Kişisel Verilerin Toplanma Yöntemi")}>
        <p>{siteCopy("Kişisel veriler; internet sitesi, online rezervasyon formu, iletişim formu, telefon, e-posta ve konaklama süreçlerinde kullanılan dijital sistemler aracılığıyla otomatik veya kısmen otomatik yöntemlerle toplanabilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("6. Kişisel Verilerin Aktarılması")}>
        <p>{siteCopy("Kişisel verileriniz yalnızca ilgili işlemin gerektirdiği ölçüde ve mevzuata uygun olarak aşağıdaki taraflara aktarılabilir:")}</p>
        <LegalList>
          <LegalItem>{siteCopy("Yetkili kamu kurum ve kuruluşları")}</LegalItem>
          <LegalItem>{siteCopy("Hukuken yetkili merciler")}</LegalItem>
          <LegalItem>{siteCopy("Muhasebe ve mali müşavirlik hizmet sağlayıcıları")}</LegalItem>
          <LegalItem>{siteCopy("Bilişim, sunucu, yazılım, güvenlik ve teknik altyapı hizmet sağlayıcıları")}</LegalItem>
          <LegalItem>{siteCopy("Rezervasyon bildirimlerinde kullanılan SMS ve e-posta hizmet sağlayıcıları")}</LegalItem>
        </LegalList>
        <p>{siteCopy("Kişisel veriler yetkisiz üçüncü kişilere ticari amaçla satılmaz.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("7. Saklama Süresi")}>
        <p>{siteCopy("Kişisel veriler, işlendikleri amaç için gerekli süre boyunca ve ilgili mevzuatta öngörülen yasal saklama süreleri dikkate alınarak muhafaza edilir. Saklama süresinin sona ermesi ve verilerin işlenmesini gerektiren başka bir hukuki sebebin kalmaması halinde veriler mevzuata uygun biçimde silinir, yok edilir veya anonim hale getirilir.")}</p>
      </LegalSection>

      <LegalSection title={siteCopy("8. KVKK Kapsamındaki Haklarınız")}>
        <LegalList>
          <LegalItem>{siteCopy("Kişisel verilerinizin işlenip işlenmediğini öğrenme")}</LegalItem>
          <LegalItem>{siteCopy("İşlenmişse buna ilişkin bilgi talep etme")}</LegalItem>
          <LegalItem>{siteCopy("İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme")}</LegalItem>
          <LegalItem>{siteCopy("Verilerin aktarıldığı üçüncü kişileri bilme")}</LegalItem>
          <LegalItem>{siteCopy("Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme")}</LegalItem>
          <LegalItem>{siteCopy("Kanuni şartlar kapsamında silinmesini veya yok edilmesini isteme")}</LegalItem>
          <LegalItem>{siteCopy("Düzeltme, silme veya yok etme işlemlerinin üçüncü kişilere bildirilmesini isteme")}</LegalItem>
          <LegalItem>{siteCopy("Otomatik sistemlerle analiz sonucu aleyhe bir sonucun ortaya çıkmasına itiraz etme")}</LegalItem>
          <LegalItem>{siteCopy("Kanuna aykırı işleme nedeniyle zararın giderilmesini talep etme")}</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title={siteCopy("9. Başvuru")}>
        <p>{siteCopy("KVKK kapsamındaki taleplerinizi kimliğinizi ve talebinizi açıkça belirterek aşağıdaki iletişim bilgileri üzerinden iletebilirsiniz.")}</p>
        <CompanyBlock />
        <p className="text-[11px] text-black/40">{siteCopy("Son Güncelleme: Aralık 2026")}</p>
      </LegalSection>
    </LegalLayout>
  );
}

export default Kvkk;
