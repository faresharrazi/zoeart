// The kinds of events and people on the site. Every kind of event is stored in
// the `events` table and every kind of person in `people`, told apart by
// their `type` column (the keys below).
//
//   label    used in messages ("Workshop not found")
//   title    page title when none is set in the admin
//   section  the list page (/workshops), its API (/api/workshops) and its
//            page_content name
//   detail   path of a single one (/workshop/<slug>)
//
// The website keeps the same lists in src/lib/events.ts and src/lib/people.ts,
// and vercel.json names the paths for link previews.

const EVENT_TYPES = {
  exhibition: {
    label: "Exhibition",
    title: "Exhibitions",
    section: "exhibitions",
    detail: "exhibition",
  },
  conference: {
    label: "Conference",
    title: "Conferences",
    section: "conferences",
    detail: "conference",
  },
  workshop: {
    label: "Workshop",
    title: "Workshops",
    section: "workshops",
    detail: "workshop",
  },
};

const PERSON_TYPES = {
  artist: {
    label: "Artist",
    title: "Artists",
    section: "artists",
    detail: "artist",
  },
  board_member: {
    label: "Board member",
    title: "Board",
    section: "board",
    detail: "board",
  },
};

module.exports = { EVENT_TYPES, PERSON_TYPES };
