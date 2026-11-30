import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getHotelInfo,
  type HotelInfo,
} from "../lib/api";

type HotelContextType = {
  hotel: HotelInfo | null;
  loading: boolean;

  refreshHotel:
    () => Promise<void>;
};

const HotelContext =
  createContext<HotelContextType>({
    hotel: null,
    loading: true,
    refreshHotel:
      async () => {},
  });

type HotelProviderProps = {
  children: ReactNode;
};

export function HotelProvider({
  children,
}: HotelProviderProps) {
  const [
    hotel,
    setHotel,
  ] =
    useState<HotelInfo | null>(
      null
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const refreshHotel =
    useCallback(
      async () => {
        try {
          const result =
            await getHotelInfo();

          setHotel(result);
        } catch (error) {
          console.error(
            "Otel bilgileri alınamadı:",
            error
          );
        }
      },
      []
    );

  useEffect(() => {
    let mounted = true;

    async function loadHotel() {
      try {
        const result =
          await getHotelInfo();

        if (mounted) {
          setHotel(result);
        }
      } catch (error) {
        console.error(
          "Otel bilgileri alınamadı:",
          error
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadHotel();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <HotelContext.Provider
      value={{
        hotel,
        loading,
        refreshHotel,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
}

export function useHotel() {
  return useContext(
    HotelContext
  );
}