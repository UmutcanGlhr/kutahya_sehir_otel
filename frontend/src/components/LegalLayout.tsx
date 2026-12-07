import { useSiteCopy } from "../i18n/siteCopy";
import type {
  ReactNode,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  ArrowLeft,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";

type LegalLayoutProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

function LegalLayout({
  eyebrow,
  title,
  description,
  children,
}: LegalLayoutProps) {
  const siteCopy = useSiteCopy();

  return (
    <div className="min-h-screen bg-[#f4f0e8]">
      <Header />

      <main>
        <section className="bg-[#1d1e1b] px-6 py-16 text-white sm:py-20 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1180px]">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[9px] font-semibold tracking-[0.18em] text-white/45 transition hover:text-[#c5a36d]"
            >
              <ArrowLeft
                size={14}
              />{siteCopy("ANA SAYFAYA DÖN")}</Link>

            <div className="mt-10 max-w-[820px]">
              <p className="text-[9px] font-semibold tracking-[0.28em] text-[#c5a36d]">
                {eyebrow}
              </p>

              <h1 className="font-display mt-5 text-[48px] leading-[0.98] tracking-[-0.02em] text-[#f7f3eb] sm:text-[66px] lg:text-[78px]">
                {title}
              </h1>

              <p className="mt-6 max-w-[700px] text-[13px] leading-7 text-white/50 sm:text-sm">
                {description}
              </p>
            </div>
          </div>
        </section>

        <section className="px-6 py-14 sm:py-18 lg:px-12 lg:py-20">
          <article className="mx-auto max-w-[980px] rounded-[28px] border border-black/[0.07] bg-white px-6 py-8 shadow-[0_24px_70px_rgba(35,28,20,0.06)] sm:px-10 sm:py-12 lg:px-14">
            <div className="legal-content">
              {children}
            </div>
          </article>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-black/[0.07] py-7 first:pt-0 last:border-b-0 last:pb-0">
      <h2 className="font-display text-[30px] leading-tight text-[#242521] sm:text-[34px]">
        {title}
      </h2>

      <div className="mt-4 space-y-4 text-[13px] leading-7 text-[#615d56] sm:text-[14px]">
        {children}
      </div>
    </section>
  );
}

export function LegalList({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ul className="space-y-2 pl-5">
      {children}
    </ul>
  );
}

export function LegalItem({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <li className="list-disc pl-1">
      {children}
    </li>
  );
}

export function CompanyBlock() {
  const siteCopy = useSiteCopy();

  return (
    <div className="rounded-[18px] border border-[#b4915c]/20 bg-[#f8f4ed] p-5 text-[13px] leading-7 text-[#514d46]">
      <strong className="text-[#272824]">
        GİMİ Turizm İnşaat Ltd. Şti. – Kütahya Şehir Otel
      </strong>
      <br />
      Meydan Mahallesi, Gümüşdere Sokak No: 25/1, Merkez / Kütahya
      <br />{siteCopy("Vergi Dairesi: Çinili Vergi Dairesi")}<br />
      Vergi No: 6131211435
      <br />
      MERSİS No: 0613121143500001
      <br />
      E-posta: info@kutahyasehirotel.com
    </div>
  );
}

export default LegalLayout;
