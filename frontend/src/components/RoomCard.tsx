import { useSiteCopy } from "../i18n/siteCopy";
import {
  ArrowUpRight,
  BedDouble,
  Maximize2,
  Users,
} from "lucide-react";

import { Link } from "react-router-dom";
import type { Room } from "../data/rooms";

type RoomCardProps = {
  room: Room;
};

function RoomCard({ room }: RoomCardProps) {
  const siteCopy = useSiteCopy();

  return (
    <article className="group">
      <Link to={`/odalar/${room.slug}`}>

        <div className="relative h-[460px] overflow-hidden bg-[#ddd]">
          <img
  src={room.image}
  alt={room.name}
  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {room.featured && (
            <div className="absolute left-6 top-6 bg-[#f5f1e9] px-4 py-2 text-[9px] font-semibold tracking-[0.18em] text-[#222]">{siteCopy("EN ÇOK TERCİH EDİLEN")}</div>
          )}

          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
            <div>
              <span className="text-[9px] tracking-[0.2em] text-white/60">
                KÜTAHYA ŞEHİR OTEL
              </span>

              <h3 className="font-display mt-2 text-4xl text-white">
                {room.name}
              </h3>
            </div>

            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/10 text-white backdrop-blur-md transition group-hover:bg-white group-hover:text-[#222]">
              <ArrowUpRight size={17} />
            </span>
          </div>
        </div>

        <div className="border border-black/10 border-t-0 bg-white p-7">
          <p className="min-h-[56px] text-sm leading-7 text-[#77736c]">
            {room.shortDescription}
          </p>

          <div className="mt-6 flex flex-wrap gap-6 border-t border-black/10 pt-6 text-[11px] text-[#77736c]">
            <span className="flex items-center gap-2">
              <Users size={15} />
              {room.capacity}{" " + siteCopy("Kişi")}</span>

            <span className="flex items-center gap-2">
              <Maximize2 size={15} />
              {room.size} m²
            </span>

            <span className="flex items-center gap-2">
              <BedDouble size={15} />
              {room.bed}
            </span>
          </div>
        </div>

      </Link>
    </article>
  );
}

export default RoomCard;