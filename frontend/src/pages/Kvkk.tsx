import LegalLayout, {
  CompanyBlock,
  LegalItem,
  LegalList,
  LegalSection,
} from "../components/LegalLayout";

function Kvkk() {
  return (
    <LegalLayout
      eyebrow="KİŞİSEL VERİLERİN KORUNMASI"
      title="KVKK Aydınlatma Metni"
      description="Kütahya Şehir Otel tarafından kişisel verilerin hangi amaçlarla ve hangi hukuki sebeplerle işlendiğine ilişkin bilgilendirme."
    >
      <LegalSection title="1. Veri Sorumlusu">
        <p>
          6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamında kişisel verileriniz, veri sorumlusu sıfatıyla GİMİ Turizm İnşaat Ltd. Şti. tarafından işlenebilmektedir.
        </p>
        <CompanyBlock />
      </LegalSection>

      <LegalSection title="2. İşlenen Kişisel Veriler">
        <LegalList>
          <LegalItem>Ad ve soyad</LegalItem>
          <LegalItem>Telefon numarası</LegalItem>
          <LegalItem>E-posta adresi</LegalItem>
          <LegalItem>Rezervasyon giriş ve çıkış tarihleri</LegalItem>
          <LegalItem>Oda tercihleri</LegalItem>
          <LegalItem>Yetişkin ve çocuk sayısı</LegalItem>
          <LegalItem>Rezervasyon kapsamında iletilen özel talepler</LegalItem>
          <LegalItem>Rezervasyon kodu ve rezervasyon durumu</LegalItem>
          <LegalItem>İnternet sitesi kullanımına ilişkin teknik kayıtlar ve zorunlu çerez bilgileri</LegalItem>
          <LegalItem>İletişim veya rezervasyon formlarında kullanıcı tarafından paylaşılan diğer bilgiler</LegalItem>
        </LegalList>
        <p>
          Özel talep alanına sağlık bilgisi veya diğer özel nitelikli kişisel verilerin yazılmaması tavsiye edilir.
        </p>
      </LegalSection>

      <LegalSection title="3. Kişisel Verilerin İşlenme Amaçları">
        <LegalList>
          <LegalItem>Rezervasyon taleplerinin alınması ve yönetilmesi</LegalItem>
          <LegalItem>Rezervasyonun oluşturulması, onaylanması, değiştirilmesi veya iptal edilmesi</LegalItem>
          <LegalItem>Konaklama hizmetlerinin planlanması ve sunulması</LegalItem>
          <LegalItem>Misafirlerle iletişim kurulması</LegalItem>
          <LegalItem>Rezervasyon bildirimlerinin SMS ve benzeri iletişim kanallarıyla gerçekleştirilmesi</LegalItem>
          <LegalItem>Misafir taleplerinin ve iletişim başvurularının cevaplandırılması</LegalItem>
          <LegalItem>Finans, muhasebe ve vergisel yükümlülüklerin yerine getirilmesi</LegalItem>
          <LegalItem>Bilgi güvenliği süreçlerinin yürütülmesi</LegalItem>
          <LegalItem>Yetkili kamu kurum ve kuruluşlarının taleplerinin karşılanması</LegalItem>
          <LegalItem>Olası uyuşmazlıklarda hakların tesisi, kullanılması veya korunması</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title="4. Hukuki Sebepler">
        <p>
          Kişisel verileriniz KVKK’nın 5. maddesinde düzenlenen; sözleşmenin kurulması veya ifasıyla doğrudan ilgili olma, veri sorumlusunun hukuki yükümlülüğünü yerine getirebilmesi, bir hakkın tesisi, kullanılması veya korunması ve meşru menfaat gibi hukuki sebeplere dayanılarak işlenebilir.
        </p>
        <p>
          Açık rızanın gerekli olduğu ayrı bir veri işleme faaliyeti bulunması halinde ilgili kişiden ayrıca açık rıza alınır.
        </p>
      </LegalSection>

      <LegalSection title="5. Kişisel Verilerin Toplanma Yöntemi">
        <p>
          Kişisel veriler; internet sitesi, online rezervasyon formu, iletişim formu, telefon, e-posta ve konaklama süreçlerinde kullanılan dijital sistemler aracılığıyla otomatik veya kısmen otomatik yöntemlerle toplanabilir.
        </p>
      </LegalSection>

      <LegalSection title="6. Kişisel Verilerin Aktarılması">
        <p>
          Kişisel verileriniz yalnızca ilgili işlemin gerektirdiği ölçüde ve mevzuata uygun olarak aşağıdaki taraflara aktarılabilir:
        </p>
        <LegalList>
          <LegalItem>Yetkili kamu kurum ve kuruluşları</LegalItem>
          <LegalItem>Hukuken yetkili merciler</LegalItem>
          <LegalItem>Muhasebe ve mali müşavirlik hizmet sağlayıcıları</LegalItem>
          <LegalItem>Bilişim, sunucu, yazılım, güvenlik ve teknik altyapı hizmet sağlayıcıları</LegalItem>
          <LegalItem>Rezervasyon bildirimlerinde kullanılan SMS ve e-posta hizmet sağlayıcıları</LegalItem>
        </LegalList>
        <p>
          Kişisel veriler yetkisiz üçüncü kişilere ticari amaçla satılmaz.
        </p>
      </LegalSection>

      <LegalSection title="7. Saklama Süresi">
        <p>
          Kişisel veriler, işlendikleri amaç için gerekli süre boyunca ve ilgili mevzuatta öngörülen yasal saklama süreleri dikkate alınarak muhafaza edilir. Saklama süresinin sona ermesi ve verilerin işlenmesini gerektiren başka bir hukuki sebebin kalmaması halinde veriler mevzuata uygun biçimde silinir, yok edilir veya anonim hale getirilir.
        </p>
      </LegalSection>

      <LegalSection title="8. KVKK Kapsamındaki Haklarınız">
        <LegalList>
          <LegalItem>Kişisel verilerinizin işlenip işlenmediğini öğrenme</LegalItem>
          <LegalItem>İşlenmişse buna ilişkin bilgi talep etme</LegalItem>
          <LegalItem>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme</LegalItem>
          <LegalItem>Verilerin aktarıldığı üçüncü kişileri bilme</LegalItem>
          <LegalItem>Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme</LegalItem>
          <LegalItem>Kanuni şartlar kapsamında silinmesini veya yok edilmesini isteme</LegalItem>
          <LegalItem>Düzeltme, silme veya yok etme işlemlerinin üçüncü kişilere bildirilmesini isteme</LegalItem>
          <LegalItem>Otomatik sistemlerle analiz sonucu aleyhe bir sonucun ortaya çıkmasına itiraz etme</LegalItem>
          <LegalItem>Kanuna aykırı işleme nedeniyle zararın giderilmesini talep etme</LegalItem>
        </LegalList>
      </LegalSection>

      <LegalSection title="9. Başvuru">
        <p>
          KVKK kapsamındaki taleplerinizi kimliğinizi ve talebinizi açıkça belirterek aşağıdaki iletişim bilgileri üzerinden iletebilirsiniz.
        </p>
        <CompanyBlock />
        <p className="text-[11px] text-black/40">
          Son Güncelleme: Aralık 2026
        </p>
      </LegalSection>
    </LegalLayout>
  );
}

export default Kvkk;
