// The logos that ship with the site, used until one is uploaded in the admin
export const DEFAULT_LOGO = "/logo/logo-menu.png";
export const DEFAULT_LOGO_LIGHT = "/logo/logo-menu-white.png";

export interface SiteLogo {
  /** Dark logo, for light backgrounds (header, footer, admin) */
  main: string;
  /** White logo for the home page photos, or null to whiten `main` */
  light: string | null;
  /** True until the page settings have loaded, to avoid a flash of the old logo */
  pending: boolean;
}
