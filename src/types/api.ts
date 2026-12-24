// Shapes of the data returned by the API (see server/routes).

/** Kinds of events; they share one table, layout and form */
export type EventType = "exhibition" | "conference" | "workshop";
export type EventStatus = "upcoming" | "current" | "past";

/** Kinds of people; they share one table, layout and form */
export type PersonType = "artist" | "board_member";

export interface PersonSummary {
  id: number;
  name: string;
  slug: string;
  specialty?: string;
  profile_image: string | null;
}

/** An exhibition, conference or workshop */
export interface GalleryEvent {
  id: number;
  type: EventType;
  title: string;
  slug: string;
  description: string;
  /** "YYYY-MM-DD" */
  start_date: string | null;
  end_date: string | null;
  location: string;
  curator: string;
  status: EventStatus;
  featured_image: string | null;
  gallery_images: string[];
  /** Artist / artwork ids (as strings) */
  assigned_artists: string[];
  assigned_artworks: string[];
  call_for_artists: boolean;
  cta_link: string;
  press_media_name: string;
  press_media_link: string;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
  /** Visible assigned artists; only on single-event responses */
  artists?: PersonSummary[];
}

/** An artist or board member */
export interface Person {
  id: number;
  type: PersonType;
  name: string;
  slug: string;
  specialty: string;
  bio: string;
  profile_image: string | null;
  /** Platform name to handle or URL */
  social_media: Record<string, string>;
  assigned_artworks: string[];
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface Artwork {
  id: number;
  title: string;
  slug: string;
  artist_id: number | null;
  artist_name: string;
  /** Empty when the artist is hidden from the public */
  artist_slug: string;
  year: number | null;
  medium: string;
  size: string;
  description: string;
  images: string[];
  featured_image: string | null;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
  /** Only on single-artwork responses */
  artist?: PersonSummary | null;
}

export interface Article {
  id: number;
  event_id: number;
  title: string;
  content: string;
  featured_image?: string | null;
  media_files?: string[] | null;
  author?: string | null;
  published_at?: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  event_type?: EventType | null;
  event_title?: string | null;
  event_slug?: string | null;
  /** The event's main image; only in lists */
  event_image?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  location?: string | null;
  curator?: string | null;
}

export interface HeroImage {
  id: number;
  cloudinary_url: string;
  cloudinary_public_id: string;
  original_name: string;
  file_size?: number | null;
  mime_type?: string | null;
  width?: number | null;
  height?: number | null;
  format?: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface AboutBlock {
  id: number;
  block_id: string;
  title: string;
  content: string;
  is_visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PageEntry {
  page_name?: string;
  title: string;
  description: string;
  // Free-form settings saved by the page editors
  content: Record<string, unknown> & { description?: string };
  isVisible: boolean;
}

export interface ContactInfo {
  id: number;
  email: string;
  phone: string;
  instagram: string;
  /** Empty when no address should be shown */
  address: string;
  updated_at: string;
}

/** A row of opening hours, e.g. "Monday – Friday" / "10:00 – 18:00" */
export interface OpeningHour {
  id?: number;
  day: string;
  time_frame: string;
  /** Shown on the website */
  is_active?: boolean;
  sort_order?: number;
}

/** A logo in the footer's "Collaboration" section */
export interface Partner {
  id: number;
  name: string;
  logo_url: string;
  website_url: string | null;
  sort_order?: number;
  is_visible?: boolean;
}

/** A titled group of board members on the Board page */
export interface BoardSection {
  id: number;
  title: string;
  /** In alphabetical order; hidden members only in the admin */
  member_ids: number[];
}

export interface PageContentResponse {
  /** Visible partners, in display order */
  partners: Partner[];
  /** Opening hours shown on the site, in display order */
  openingHours: OpeningHour[];
  pages: Record<string, PageEntry>;
  /** {} when no contact info has been saved yet */
  contactInfo: ContactInfo | Record<string, never>;
}

export type UserRole = "admin" | "editor";

export interface SessionUser {
  id: number;
  username: string;
  role: UserRole;
}

export interface AdminUser extends SessionUser {
  email: string;
  created_at: string;
  updated_at: string;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  name: string | null;
  status: "active" | "unsubscribed";
  source: string | null;
  subscribed_at: string;
  unsubscribed_at: string | null;
}

export interface UploadedImage {
  id: number | string;
  url: string;
  originalName?: string;
  filename?: string;
  fileSize?: number;
  mimeType?: string;
  source?: "cloudinary" | "database";
  publicId?: string;
  width?: number;
  height?: number;
  format?: string;
}

/** Fields accepted when creating or updating a record */
export type EventInput = Partial<
  Omit<GalleryEvent, "id" | "type" | "created_at" | "updated_at" | "artists">
>;
export type PersonInput = Partial<
  Omit<Person, "id" | "type" | "created_at" | "updated_at"> & {
    /** Board members only: the Board page sections they are in */
    section_ids: number[];
  }
>;
export type ArtworkInput = Partial<
  Omit<
    Artwork,
    | "id"
    | "created_at"
    | "updated_at"
    | "artist"
    | "artist_name"
    | "artist_slug"
  >
>;

/** Fields edited in the page content forms (page text and contact details) */
export interface PageFormData {
  title?: string;
  description?: string;
  isVisible?: boolean;
  content?: Record<string, unknown>;
  email?: string;
  phone?: string;
  instagram?: string;
  address?: string;
}

export type AnalyticsRange = "7d" | "30d" | "90d" | "12m";

export interface AnalyticsSummary {
  range: AnalyticsRange;
  /** Size of each point in `series` */
  bucket: "day" | "week" | "month";
  totals: {
    views: number;
    /** Visitors are counted once per day, then summed over the range */
    visitors: number;
    previous_views: number;
    previous_visitors: number;
    newsletter_signups: number;
    /** Distinct visitors in the last 30 minutes */
    visitors_now: number;
  };
  /** One point per bucket; `date` is "YYYY-MM-DD", the bucket's first day */
  series: { date: string; views: number; visitors: number }[];
  pages: { path: string; title: string; views: number; visitors: number }[];
  sources: { source: string; views: number }[];
  devices: { device: "mobile" | "tablet" | "desktop"; views: number }[];
  countries: { country: string; views: number }[];
}
