import {
  useState,
} from "react";

import {
  BedDouble,
  Camera,
  Clock,
  Mail,
  MapPin,
  ShieldCheck,
  Menu,
  Wifi,
  Home,
  Star,
  X,
} from "lucide-react";

import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import {
  useAdmin,
} from "../AdminContext";

import {
  useHotel,
} from "../../context/HotelContext";

const menuItems = [
  {
    to: "/admin",
    end: true,
    label: "Dashboard",
    icon: Clock,
  },

  {
  to:
    "/admin/ana-sayfa",

  label:
    "Ana Sayfa",

  icon:
    Home,
},


{
  to:
    "/admin/yorumlar",
  label:
    "Yorumlar",
  icon:
    Star,
},

  {
    to: "/admin/otel-bilgileri",
    label: "Otel Bilgileri",
    icon: MapPin,
  },
  {
    to: "/admin/odalar",
    label: "Odalar",
    icon: BedDouble,
  },

  {
  to:
    "/admin/hizmetler",

  label:
    "Hizmetler",

  icon:
    Wifi,
},

  {
    to: "/admin/galeri",
    label: "Galeri",
    icon: Camera,
  },
  {
    to: "/admin/mesajlar",
    label: "Mesajlar",
    icon: Mail,
  },
  {
    to: "/admin/rezervasyonlar",
    label: "Rezervasyonlar",
    icon: Clock,
  },
  {
    to: "/admin/guvenlik",
    label: "Güvenlik",
    icon: ShieldCheck,
  },
];

function AdminLayout() {
  const {
    admin,
    logout,
  } = useAdmin();

  const {
    hotel,
  } = useHotel();

  const navigate =
    useNavigate();

  const [
    mobileOpen,
    setMobileOpen,
  ] = useState(false);

  const hotelName =
    hotel?.hotel_name ||
    "Kütahya Şehir Otel";

  async function handleLogout() {
    await logout();

    navigate(
      "/admin/giris",
      {
        replace: true,
      }
    );
  }

  const sidebar = (
    <>
      <div className="border-b border-white/10 px-7 py-8">
        <Link
          to="/admin"
          onClick={() =>
            setMobileOpen(false)
          }
        >
          <div className="font-display text-[26px] tracking-[0.07em] text-white">
            KÜTAHYA
          </div>

          <div className="mt-2 flex items-center gap-3">
            <span className="h-px w-5 bg-[#b4915c]" />

            <span className="text-[8px] tracking-[0.35em] text-[#c9a874]">
              ŞEHİR OTEL
            </span>
          </div>
        </Link>

        <p className="mt-6 text-[8px] font-semibold tracking-[0.23em] text-white/25">
          YÖNETİM PANELİ
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-7">
        <p className="mb-4 px-4 text-[8px] font-semibold tracking-[0.24em] text-white/25">
          ANA MENÜ
        </p>

        <div className="space-y-1">
          {menuItems.map(
            ({
              to,
              label,
              icon: Icon,
              end,
            }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() =>
                  setMobileOpen(
                    false
                  )
                }
                className={({
                  isActive,
                }) =>
                  `flex items-center gap-4 px-4 py-4 text-[11px] transition ${
                    isActive
                      ? "bg-[#b4915c] text-white"
                      : "text-white/45 hover:bg-white/[0.05] hover:text-white"
                  }`
                }
              >
                <Icon
                  size={17}
                  strokeWidth={
                    1.5
                  }
                />

                {label}
              </NavLink>
            )
          )}
        </div>
      </nav>

      <div className="border-t border-white/10 p-5">
        <div className="mb-5 px-2">
          <p className="text-[8px] font-semibold tracking-[0.18em] text-[#b4915c]">
            OTURUM
          </p>

          <p className="mt-2 truncate text-sm text-white/70">
            {admin?.fullName}
          </p>

          <p className="mt-1 truncate text-[10px] text-white/30">
            {admin?.email}
          </p>
        </div>

        <button
          type="button"
          onClick={
            handleLogout
          }
          className="flex h-12 w-full items-center justify-center border border-white/10 text-[9px] font-semibold tracking-[0.18em] text-white/50 transition hover:border-[#b4915c] hover:text-white"
        >
          ÇIKIŞ YAP
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f3f0e9]">
      <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-[280px] flex-col bg-[#171815] lg:flex">
        {sidebar}
      </aside>

      {mobileOpen && (
        <>
          <button
            type="button"
            aria-label="Menüyü kapat"
            onClick={() =>
              setMobileOpen(false)
            }
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          />

          <aside className="fixed bottom-0 left-0 top-0 z-50 flex w-[290px] flex-col bg-[#171815] lg:hidden">
            {sidebar}
          </aside>
        </>
      )}

      <div className="min-h-screen lg:pl-[280px]">
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-black/[0.07] bg-[#f3f0e9]/95 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                setMobileOpen(
                  true
                )
              }
              className="flex h-11 w-11 items-center justify-center border border-black/10 text-[#222] lg:hidden"
              aria-label="Menüyü aç"
            >
              {mobileOpen ? (
                <X
                  size={19}
                />
              ) : (
                <Menu
                  size={20}
                />
              )}
            </button>

            <div>
              <p className="text-[8px] font-semibold tracking-[0.2em] text-[#9d7b4e]">
                {hotelName}
              </p>

              <p className="mt-1 text-xs text-black/40">
                Yönetim Merkezi
              </p>
            </div>
          </div>

          <Link
            to="/"
            target="_blank"
            className="hidden text-[9px] font-semibold tracking-[0.16em] text-black/40 transition hover:text-[#9d7b4e] sm:block"
          >
            SİTEYİ GÖRÜNTÜLE →
          </Link>
        </header>

        <main className="p-5 sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;