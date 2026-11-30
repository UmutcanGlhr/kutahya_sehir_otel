import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAdmin } from "./AdminContext";

function ProtectedAdminRoute() {
  const {
    admin,
    loading,
  } = useAdmin();

  const location =
    useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#161714]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#b4915c]" />

          <p className="mt-5 text-[9px] font-semibold tracking-[0.22em] text-white/40">
            OTURUM KONTROL EDİLİYOR
          </p>
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <Navigate
        to="/admin/giris"
        replace
        state={{
          from:
            location.pathname,
        }}
      />
    );
  }

  return <Outlet />;
}

export default ProtectedAdminRoute;