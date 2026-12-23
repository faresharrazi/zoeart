import type { PersonType } from "@/types/api";

interface PersonTypeInfo {
  label: string;
  /** In sentences: "an artist", "artist", "artists" */
  a: string;
  one: string;
  many: string;
  /** Menu label, and the page title when none is set in the admin */
  title: string;
  /** The list page (/artists), its API and its page_content name */
  section: string;
  /** Path of a single person: /artist/<slug> */
  detailPath: string;
  /** What the line under the name says about them */
  specialtyLabel: string;
  specialtyExample: string;
}

/**
 * Artists and board members are the same thing with another name (the server
 * has the matching list in server/config/contentTypes.cjs).
 */
export const PERSON_TYPES: Record<PersonType, PersonTypeInfo> = {
  artist: {
    label: "Artist",
    a: "an artist",
    one: "artist",
    many: "artists",
    title: "Artists",
    section: "artists",
    detailPath: "/artist",
    specialtyLabel: "Specialty",
    specialtyExample: "e.g. Painter, Sculptor",
  },
  board_member: {
    label: "Board member",
    a: "a board member",
    one: "board member",
    many: "board members",
    title: "Board",
    section: "board",
    detailPath: "/board",
    specialtyLabel: "Role",
    specialtyExample: "e.g. Chair, Treasurer",
  },
};

export const PERSON_TYPE_LIST = Object.keys(PERSON_TYPES) as PersonType[];

/** Address of a person's own page, e.g. /artist/eleni-markou */
export const personPath = ({
  type,
  slug,
}: {
  type: PersonType;
  slug: string;
}) => `${PERSON_TYPES[type].detailPath}/${slug}`;
