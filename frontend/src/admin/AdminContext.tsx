import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  adminLogin,
  adminLogout,
  getAdminMe,
  type AdminUser,
} from "../lib/api";

type AdminContextType = {
  admin: AdminUser | null;
  loading: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<void>;

  logout: () => Promise<void>;

  refreshAdmin: () => Promise<void>;
};

const AdminContext =
  createContext<
    AdminContextType | undefined
  >(undefined);

type AdminProviderProps = {
  children: ReactNode;
};

export function AdminProvider({
  children,
}: AdminProviderProps) {
  const [
    admin,
    setAdmin,
  ] =
    useState<AdminUser | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  async function refreshAdmin() {
    try {
      const currentAdmin =
        await getAdminMe();

      setAdmin(currentAdmin);
    } catch (error) {
      console.error(
        "Admin oturum kontrolü:",
        error
      );

      setAdmin(null);
    }
  }

  useEffect(() => {
    let mounted = true;

    async function loadAdmin() {
      try {
        const currentAdmin =
          await getAdminMe();

        if (mounted) {
          setAdmin(
            currentAdmin
          );
        }
      } catch (error) {
        console.error(
          "Admin bilgisi alınamadı:",
          error
        );

        if (mounted) {
          setAdmin(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadAdmin();

    return () => {
      mounted = false;
    };
  }, []);

  async function login(
    email: string,
    password: string
  ) {
    const result =
      await adminLogin(
        email,
        password
      );

    setAdmin(result.admin);
  }

  async function logout() {
    try {
      await adminLogout();
    } finally {
      setAdmin(null);
    }
  }

  return (
    <AdminContext.Provider
      value={{
        admin,
        loading,
        login,
        logout,
        refreshAdmin,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context =
    useContext(AdminContext);

  if (!context) {
    throw new Error(
      "useAdmin yalnızca AdminProvider içinde kullanılabilir."
    );
  }

  return context;
}
