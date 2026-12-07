import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
  type ReactNode,
} from "react";

import {
  translations,
  type LanguageCode,
  type TranslationContent,
} from "../i18n/translations";

import {
  getHomeContent,
  getPublicLocalizations,
  type HomeContent,
  type PublicLocalizationRoom,
  type PublicLocalizationService,
} from "../lib/api";

export type LanguageItem = {
  code: LanguageCode;
  short: string;
  name: string;
};

const languages: LanguageItem[] = [
  {
    code: "tr",
    short: "TR",
    name: "Türkçe",
  },
  {
    code: "en",
    short: "EN",
    name: "English",
  },
  {
    code: "fa",
    short: "FA",
    name: "فارسی",
  },
  {
    code: "ru",
    short: "RU",
    name: "Русский",
  },
  {
    code: "fr",
    short: "FR",
    name: "Français",
  },
];

type RoomLocalizationMap =
  Record<
    string,
    PublicLocalizationRoom
  >;

type ServiceLocalizationMap =
  Record<
    string,
    PublicLocalizationService
  >;

type LanguageContextType = {
  language: LanguageCode;
  setLanguage: (
    code: LanguageCode
  ) => void;

  languages: LanguageItem[];
  activeLanguage: LanguageItem;
  texts: TranslationContent;

  cmsHome: HomeContent;
  cmsRooms: RoomLocalizationMap;
  cmsServices: ServiceLocalizationMap;
  cmsLoading: boolean;

  refreshCmsTranslations:
    () => Promise<void>;
};

const LanguageContext =
  createContext<
    LanguageContextType | null
  >(null);

function isLanguageCode(
  value: string | null
): value is LanguageCode {
  return (
    value === "tr" ||
    value === "en" ||
    value === "fa" ||
    value === "ru" ||
    value === "fr"
  );
}

function LanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [
    language,
    setLanguageState,
  ] =
    useState<LanguageCode>(
      () => {
        const saved =
          localStorage.getItem(
            "hotel-language"
          );

        return isLanguageCode(
          saved
        )
          ? saved
          : "tr";
      }
    );

  const [
    cmsHome,
    setCmsHome,
  ] =
    useState<HomeContent>(
      {}
    );

  const [
    cmsRooms,
    setCmsRooms,
  ] =
    useState<RoomLocalizationMap>(
      {}
    );

  const [
    cmsServices,
    setCmsServices,
  ] =
    useState<ServiceLocalizationMap>(
      {}
    );

  const [
    cmsLoading,
    setCmsLoading,
  ] =
    useState(false);

  useEffect(() => {
    localStorage.setItem(
      "hotel-language",
      language
    );

  }, [language]);

  const cmsVersion = useRef(0);
  const [cmsLanguage, setCmsLanguage] = useState<LanguageCode | null>(null);
  const refreshCmsTranslations =
    useCallback(
      async () => {
        const version = ++cmsVersion.current;
        try {
          setCmsLoading(
            true
          );

          const [
            home,
            localizations,
          ] =
            await Promise.all([
              getHomeContent(
                language
              ),

              getPublicLocalizations(
                language
              ),
            ]);

          if (version !== cmsVersion.current) return;
          setCmsLanguage(language);
          setCmsHome(home);

          const roomMap:
            RoomLocalizationMap =
              {};

          for (
            const room of
            localizations.rooms
          ) {
            roomMap[
              room.slug
            ] =
              room;
          }

          setCmsRooms(
            roomMap
          );

          const serviceMap:
            ServiceLocalizationMap =
              {};

          for (
            const service of
            localizations.services
          ) {
            serviceMap[
              service.service_key
            ] =
              service;
          }

          setCmsServices(
            serviceMap
          );
        } catch (error) {
          if (version !== cmsVersion.current) return;
          setCmsLanguage(language);
          console.error(
            "Dil içerikleri alınamadı:",
            error
          );

          /*
           * API geçici olarak çalışmazsa
           * translations.ts içindeki
           * sabit arayüz metinleri
           * çalışmaya devam eder.
           */
          setCmsHome(
            {}
          );
          setCmsRooms(
            {}
          );
          setCmsServices(
            {}
          );
        } finally {
          if (version === cmsVersion.current) setCmsLoading(false);
        }
      },
      [
        language,
      ]
    );

  useEffect(() => {
    void refreshCmsTranslations();
    return () => { cmsVersion.current++; };
  }, [
    refreshCmsTranslations,
  ]);

  function setLanguage(
    code: LanguageCode
  ) {
    setLanguageState(code);
  }

  const activeLanguage =
    languages.find(
      (item) =>
        item.code ===
        language
    ) ||
    languages[0];

  const value =
    useMemo<
      LanguageContextType
    >(
      () => ({
        language,
        setLanguage,
        languages,
        activeLanguage,

        texts:
          translations[
            language
          ],

        cmsHome: cmsLanguage === language ? cmsHome : {},
        cmsRooms: cmsLanguage === language ? cmsRooms : {},
        cmsServices: cmsLanguage === language ? cmsServices : {},
        cmsLoading: cmsLanguage !== language || cmsLoading,

        refreshCmsTranslations,
      }),
      [
        language,
        activeLanguage,
        cmsLanguage,
        cmsHome,
        cmsRooms,
        cmsServices,
        cmsLoading,
        refreshCmsTranslations,
      ]
    );

  return (
    <LanguageContext.Provider
      value={value}
    >
      {children}
    </LanguageContext.Provider>
  );
}

function useLanguage() {
  const context =
    useContext(
      LanguageContext
    );

  if (!context) {
    throw new Error(
      "useLanguage must be used inside LanguageProvider"
    );
  }

  return context;
}

export {
  LanguageProvider,
  useLanguage,
};
