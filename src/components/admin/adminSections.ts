import {
  BarChart3,
  Briefcase,
  CalendarDays,
  Clock,
  Hammer,
  Handshake,
  Image,
  Link2,
  Mail,
  Newspaper,
  Palette,
  PanelsTopLeft,
  Presentation,
  UserCog,
  Users,
} from "lucide-react";

/** Admin sections, grouped as they appear in the sidebar. */
export const SECTION_GROUPS = [
  {
    label: "Overview",
    items: [{ id: "analytics", label: "Analytics", icon: BarChart3 }],
  },
  {
    label: "Programme",
    items: [
      { id: "exhibitions", label: "Exhibitions", icon: CalendarDays },
      { id: "conferences", label: "Conferences", icon: Presentation },
      { id: "workshops", label: "Workshops", icon: Hammer },
      { id: "articles", label: "Articles", icon: Newspaper },
      { id: "artists", label: "Artists", icon: Users },
      { id: "board", label: "Board", icon: Briefcase },
      { id: "artworks", label: "Artworks", icon: Palette },
    ],
  },
  {
    label: "Website",
    items: [
      { id: "pages", label: "Pages", icon: PanelsTopLeft },
      { id: "logo", label: "Logo", icon: Image },
      { id: "contact", label: "Contact & hours", icon: Clock },
      { id: "partners", label: "Partners", icon: Handshake },
    ],
  },
  {
    label: "Audience",
    items: [{ id: "newsletter", label: "Newsletter", icon: Mail }],
  },
  {
    label: "Settings",
    items: [
      { id: "users", label: "Admin users", icon: UserCog },
      { id: "links", label: "Useful links", icon: Link2 },
    ],
  },
] as const;

export type SectionId = (typeof SECTION_GROUPS)[number]["items"][number]["id"];
