import {
  useState,
} from "react";

import {
  BedDouble,
  Camera,
  Home,
  LogOut,
  Mail,
  MapPin,
  Menu,
  ShieldCheck,
  Star,
  Wifi,
  X,
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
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
    icon: LayoutDashboard,
  },
  {
    to: "/admin/ana-sayfa",
    label: "Ana Sayfa",
    icon: Home,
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
    to: "/admin/hizmetler",
    label: "Hizmetler",
    icon: Wifi,
  },
  {
    to: "/admin/galeri",
    label: "Galeri",
    icon: Camera,
  },
  {
    to: "/admin/yorumlar",
    label: "Yorumlar",
    icon: Star,
  },
  {
    to: "/admin/mesajlar",
    label: "Mesajlar",
    icon: Mail,
  },
  {
    to: "/admin/rezervasyonlar",
    label: "Rezervasyonlar",
    icon: CalendarDays,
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
    try {
      await logout();
    } finally {
      navigate(
        "/admin/giris",
        {
          replace: true,
        }
      );
    }
  }

  const sidebar = (
    <>
      <div className="border-b border-slate-200 px-5 py-5">
        <Link
          to="/admin"
          onClick={() =>
            setMobileOpen(false)
          }
          className="block"
        >
          <div className="text-base font-semibold text-slate-900">
            {hotelName}
          </div>

          <div className="mt-1 text-xs text-slate-500">
            Yönetim Paneli
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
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
                  setMobileOpen(false)
                }
                className={({
                  isActive,
                }) =>
                  [
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-950",
                  ].join(" ")
                }
              >
                <Icon
                  size={18}
                  strokeWidth={1.8}
                />

                <span>
                  {label}
                </span>
              </NavLink>
            )
          )}
        </div>
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="mb-4 rounded-md bg-slate-50 px-3 py-3">
          <div className="truncate text-sm font-medium text-slate-900">
            {admin?.fullName ||
              "Yönetici"}
          </div>

          <div className="mt-1 truncate text-xs text-slate-500">
            {admin?.email || ""}
          </div>
        </div>

        <div className="space-y-2">
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center gap-3 rounded-md border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ExternalLink
              size={17}
            />

            Siteyi Görüntüle
          </Link>

          <button
            type="button"
            onClick={
              handleLogout
            }
            className="flex w-full items-center gap-3 rounded-md border border-red-200 px-3 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-50"
          >
            <LogOut
              size={17}
            />

            Çıkış Yap
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed bottom-0 left-0 top-0 z-40 hidden w-[240px] flex-col border-r border-slate-200 bg-white lg:flex">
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
            className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          />

          <aside className="fixed bottom-0 left-0 top-0 z-50 flex w-[260px] flex-col bg-white shadow-xl lg:hidden">
            <div className="absolute right-3 top-3">
              <button
                type="button"
                onClick={() =>
                  setMobileOpen(false)
                }
                className="flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
                aria-label="Menüyü kapat"
              >
                <X
                  size={19}
                />
              </button>
            </div>

            {sidebar}
          </aside>
        </>
      )}

      <div className="min-h-screen lg:pl-[240px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setMobileOpen(true)
              }
              className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Menüyü aç"
            >
              <Menu
                size={20}
              />
            </button>

            <div>
              <div className="text-sm font-semibold text-slate-900">
                Yönetim Paneli
              </div>

              <div className="text-xs text-slate-500">
                {hotelName}
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <span className="text-xs text-slate-500">
              {admin?.fullName ||
                "Yönetici"}
            </span>

            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Siteyi Aç
            </Link>
          </div>
        </header>

        <main className="p-4 sm:p-6">
          <div className="mx-auto max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
