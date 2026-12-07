import { useSiteCopy } from "../i18n/siteCopy";
import {
  MessageCircle,
} from "lucide-react";

import {
  useLocation,
} from "react-router-dom";

function WhatsAppButton() {
  const siteCopy = useSiteCopy();

  const location =
    useLocation();

  const isAdmin =
    location.pathname ===
      "/admin" ||
    location.pathname.startsWith(
      "/admin/"
    );

  if (isAdmin) {
    return null;
  }

  const phone =
    "905052710272";

  const message =
    siteCopy("Merhaba, Kütahya Şehir Otel hakkında bilgi almak istiyorum.");

  const whatsappUrl =
    `https://wa.me/${phone}?text=${encodeURIComponent(
      message
    )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={siteCopy("Kütahya Şehir Otel WhatsApp")}
      className="group fixed bottom-5 right-5 z-[90] flex items-center gap-3 rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_14px_40px_rgba(0,0,0,0.24)] transition duration-300 hover:-translate-y-1 hover:bg-[#20bd5a] sm:bottom-7 sm:right-7 sm:px-5 sm:py-3.5"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 sm:h-9 sm:w-9">
        <MessageCircle
          size={21}
          strokeWidth={2}
        />
      </span>

      <span className="hidden pr-1 sm:block">
        <span className="block text-[9px] font-semibold tracking-[0.14em] text-white/75">{siteCopy("BİZE YAZIN")}</span>

        <span className="mt-0.5 block text-[13px] font-semibold">
          WhatsApp
        </span>
      </span>
    </a>
  );
}

export default WhatsAppButton;
