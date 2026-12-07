import {
  Link,
} from "react-router-dom";

function LegalFooterLinks() {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-3 text-[9px] font-medium tracking-[0.08em] text-white/35">
      <Link
        to="/kvkk"
        className="transition hover:text-[#c5a36d]"
      >
        KVKK
      </Link>

      <Link
        to="/gizlilik"
        className="transition hover:text-[#c5a36d]"
      >
        Gizlilik Politikası
      </Link>

      <Link
        to="/cerez-politikasi"
        className="transition hover:text-[#c5a36d]"
      >
        Çerez Politikası
      </Link>

      <Link
        to="/rezervasyon-kosullari"
        className="transition hover:text-[#c5a36d]"
      >
        Rezervasyon Koşulları
      </Link>
    </div>
  );
}

export default LegalFooterLinks;
