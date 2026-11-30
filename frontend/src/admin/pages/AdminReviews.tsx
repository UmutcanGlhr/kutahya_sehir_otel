import GoogleReviewSyncPanel from "../components/GoogleReviewSyncPanel";

function AdminReviews() {
  return (
    <div>
      <div className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-px w-8 bg-[#a17d4c]" />

          <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
            YORUM YÖNETİMİ
          </span>
        </div>

        <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">
          Misafir
          <span className="italic text-[#9d7b4e]">
            {" "}
            yorumları.
          </span>
        </h1>

        <p className="mt-5 max-w-[760px] text-sm leading-7 text-[#77736b]">
          Google Business Profile&apos;daki gerçek misafir yorumlarını
          senkronize edin. Google puanı ve toplam yorum sayısı sistem
          tarafından otomatik olarak güncellenir.
        </p>
      </div>

      <GoogleReviewSyncPanel />
    </div>
  );
}

export default AdminReviews;
