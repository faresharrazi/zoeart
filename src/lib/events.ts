import type { EventStatus, EventType, GalleryEvent } from "@/types/api";

interface EventTypeInfo {
  label: string;
  /** In sentences: "an exhibition", "exhibition", "exhibitions" */
  a: string;
  one: string;
  many: string;
  /** Menu label, and the page title when none is set in the admin */
  title: string;
  /** The list page (/exhibitions), its API and its page_content name */
  section: string;
  /** Path of a single event: /exhibition/<slug> */
  detailPath: string;
  /** What an event that is running now is called */
  current: string;
  /** Title suggested in the admin form */
  example: string;
  /** Kind of event for search engines (schema.org) */
  schemaType: string;
}

/**
 * Exhibitions, conferences and workshops are the same thing with another name
 * (the server has the matching list in server/config/contentTypes.cjs).
 */
export const EVENT_TYPES: Record<EventType, EventTypeInfo> = {
  exhibition: {
    label: "Exhibition",
    a: "an exhibition",
    one: "exhibition",
    many: "exhibitions",
    title: "Exhibitions",
    section: "exhibitions",
    detailPath: "/exhibition",
    current: "On view now",
    example: "e.g. Grace in Threads",
    schemaType: "ExhibitionEvent",
  },
  conference: {
    label: "Conference",
    a: "a conference",
    one: "conference",
    many: "conferences",
    title: "Conferences",
    section: "conferences",
    detailPath: "/conference",
    current: "Happening now",
    example: "e.g. Art between two seas",
    schemaType: "Event",
  },
  workshop: {
    label: "Workshop",
    a: "a workshop",
    one: "workshop",
    many: "workshops",
    title: "Workshops",
    section: "workshops",
    detailPath: "/workshop",
    current: "Happening now",
    example: "e.g. Introduction to ink painting",
    schemaType: "EducationEvent",
  },
};

export const EVENT_TYPE_LIST = Object.keys(EVENT_TYPES) as EventType[];

/** Address of an event's own page, e.g. /workshop/ink-painting */
export const eventPath = ({ type, slug }: { type: EventType; slug: string }) =>
  `${EVENT_TYPES[type].detailPath}/${slug}`;

/** "On view now", "Upcoming conference", "Past workshop"... */
export const statusLabel = ({
  type,
  status,
}: {
  type: EventType;
  status: EventStatus;
}) => {
  const { current, one } = EVENT_TYPES[type];
  if (status === "current") return current;
  return `${status === "upcoming" ? "Upcoming" : "Past"} ${one}`;
};

/** Layouts offered on the Exhibitions, Conferences and Workshops pages */
export const EVENT_VIEWS = {
  grid: "Grid",
  cards: "Cards",
  list: "List",
} as const;
export type EventView = keyof typeof EVENT_VIEWS;

export interface EventFilters {
  q: string;
  status: EventStatus | "";
  year: string; // "" for all
}

type Searchable = Pick<
  GalleryEvent,
  "title" | "description" | "location" | "curator" | "status" | "start_date"
>;

// Case- and accent-insensitive text ("Ψυχή" ~ "ψυχη", "café" ~ "cafe")
const fold = (text: string | null | undefined) =>
  (text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Years the events opened in, newest first. */
export const eventYears = (events: Searchable[]) =>
  [
    ...new Set(
      events.map((e) => e.start_date?.slice(0, 4)).filter(Boolean) as string[]
    ),
  ].sort((a, b) => b.localeCompare(a));

export const filterEvents = <T extends Searchable>(
  events: T[],
  { q, status, year }: EventFilters
): T[] => {
  const words = fold(q).split(/\s+/).filter(Boolean);
  return events.filter((e) => {
    if (status && e.status !== status) return false;
    if (year && e.start_date?.slice(0, 4) !== year) return false;
    if (words.length === 0) return true;
    const haystack = fold(
      [e.title, e.description, e.location, e.curator].join(" ")
    );
    return words.every((word) => haystack.includes(word));
  });
};

/** Today's date in Athens (the gallery's time zone) as YYYY-MM-DD. */
export const todayInAthens = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Athens",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

/**
 * Status from the dates, as the server works it out
 * (server/services/eventStatus.cjs): upcoming before the opening, on view
 * until the closing date (or for the opening day when there is none), then
 * past. Null when there is no opening date, so the chosen status applies.
 */
export const statusFromDates = (
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  today = todayInAthens()
): EventStatus | null => {
  const opens = startDate?.slice(0, 10);
  if (!opens) return null;
  const end = endDate?.slice(0, 10);
  const closes = end && end >= opens ? end : opens;
  if (today < opens) return "upcoming";
  if (today <= closes) return "current";
  return "past";
};
