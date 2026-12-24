# Database

- `schema.sql` is the baseline schema for a new database. `npm run db:setup`
  skips it once the migrations below have been applied.
- `migrations/YYYY-MM-DD-name.sql` are changes on top of it, applied once each
  and in order by `npm run db:migrate`, which records them in the
  `schema_migrations` table. **Run it against production (with its
  `DATABASE_URL`) before deploying code that needs a new migration.**
  `npm run db:setup` runs the schema and the migrations together.
- The undated files in `migrations/` are the history that led to
  `schema.sql`; they are already part of it and are never run again.
- Exhibitions, conferences and workshops are rows of `events`; artists and
  board members are rows of `people`. Their `type` column tells them apart.
  `board_sections` are the titled groups of the Board page.
  The views `exhibitions` and `artists`, and `articles.exhibition_id` with its
  trigger, only exist for the version of the site from before December 2026; a
  later migration can drop them.
- `seed-dev.sql` is sample content for local development (`npm run db:seed`).
  Never run it in production: it empties the content tables first.
- `npm run db:import-live` copies the live site's public content into a local
  database instead (it refuses to run against anything but localhost).
