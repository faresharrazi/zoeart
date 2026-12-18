import { useMemo } from "react";
import { useApi } from "@/hooks/useApi";
import { apiClient, normalizeImageUrl } from "@/lib/apiClient";
import { PageDataContext, type PageDataValue } from "./pageDataContextValue";
import { DEFAULT_LOGO, DEFAULT_LOGO_LIGHT } from "@/lib/logo";
import type { ContactInfo } from "@/types/api";

// The API returns {} when no contact info has been saved yet
const uploadedImage = (value: unknown) =>
  typeof value === "string" && value ? normalizeImageUrl(value) : null;

const isContactInfo = (value: unknown): value is ContactInfo =>
  typeof value === "object" && value !== null && "id" in value;

/** Loads page settings and contact info once for the whole app. */
export const PageDataProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { data, loading, error, refetch } = useApi(
    () => apiClient.getPageContent(),
    []
  );

  const value = useMemo<PageDataValue>(() => {
    const pages = data?.pages ?? {};
    const contact = data?.contactInfo;
    const homeContent = pages.home?.content ?? {};
    const logo = uploadedImage(homeContent.logoUrl);
    const logoLight = uploadedImage(homeContent.logoLightUrl);
    return {
      pageData: pages,
      contactInfo: isContactInfo(contact) ? contact : null,
      openingHours: data?.openingHours ?? [],
      partners: (data?.partners ?? []).map((partner) => ({
        ...partner,
        logo_url: normalizeImageUrl(partner.logo_url),
      })),
      homeSettings: pages.home
        ? {
            ...pages.home.content,
            title: pages.home.title,
            description: pages.home.description,
          }
        : null,
      siteLogo: {
        main: logo ?? DEFAULT_LOGO,
        // An uploaded logo without its own white version is whitened instead
        light: logoLight ?? (logo ? null : DEFAULT_LOGO_LIGHT),
        pending: loading && !data,
      },
      loading,
      error: error ? "Failed to fetch page data" : null,
      refreshPageData: refetch,
    };
  }, [data, loading, error, refetch]);

  return (
    <PageDataContext.Provider value={value}>
      {children}
    </PageDataContext.Provider>
  );
};
