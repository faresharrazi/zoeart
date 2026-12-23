-- Exhibitions, conferences and workshops are all events, and artists and
-- board members are all people: one table for each, with a type.

ALTER TABLE exhibitions RENAME TO events;
ALTER TABLE events ADD COLUMN type VARCHAR(20) NOT NULL DEFAULT 'exhibition'
    CONSTRAINT events_type_check CHECK (type IN ('exhibition', 'conference', 'workshop'));
-- The default was only for the existing rows: new ones must say what they are
ALTER TABLE events ALTER COLUMN type DROP DEFAULT;

ALTER TABLE artists RENAME TO people;
ALTER TABLE people ADD COLUMN type VARCHAR(20) NOT NULL DEFAULT 'artist'
    CONSTRAINT people_type_check CHECK (type IN ('artist', 'board_member'));
ALTER TABLE people ALTER COLUMN type DROP DEFAULT;

-- An article belongs to an event of any type
ALTER TABLE articles RENAME COLUMN exhibition_id TO event_id;

-- Web addresses are unique within a type, so /artist/zoe and /board/zoe can
-- both exist
ALTER TABLE events DROP CONSTRAINT IF EXISTS exhibitions_slug_key;
ALTER TABLE events ADD CONSTRAINT events_type_slug_key UNIQUE (type, slug);
ALTER TABLE people DROP CONSTRAINT IF EXISTS artists_slug_key;
ALTER TABLE people ADD CONSTRAINT people_type_slug_key UNIQUE (type, slug);

ALTER SEQUENCE IF EXISTS exhibitions_id_seq RENAME TO events_id_seq;
ALTER SEQUENCE IF EXISTS artists_id_seq RENAME TO people_id_seq;
ALTER INDEX IF EXISTS idx_exhibitions_status RENAME TO idx_events_status;

-- The new pages start hidden, so they can be filled in before visitors see
-- them. They are switched on in the admin, under Pages.
INSERT INTO page_content (page_name, title, description, content, is_visible) VALUES
('conferences', 'Conferences', '', '{}', FALSE),
('workshops', 'Workshops', '', '{}', FALSE),
('board', 'Board', '', '{}', FALSE)
ON CONFLICT (page_name) DO NOTHING;

-- The old names keep working for the version of the site that is still online
-- while the new one is being deployed (and if the deploy is rolled back).
-- A later migration can drop the two views, articles.exhibition_id and its
-- trigger and function once the new version is live.
CREATE VIEW exhibitions AS SELECT * FROM events WHERE type = 'exhibition';
ALTER VIEW exhibitions ALTER COLUMN type SET DEFAULT 'exhibition';
CREATE VIEW artists AS SELECT * FROM people WHERE type = 'artist';
ALTER VIEW artists ALTER COLUMN type SET DEFAULT 'artist';
-- Filled in as a generated column, so the articles' updated_at doesn't change,
-- then made a normal one that the old version can write to
ALTER TABLE articles ADD COLUMN exhibition_id INTEGER GENERATED ALWAYS AS (event_id) STORED;
ALTER TABLE articles ALTER COLUMN exhibition_id DROP EXPRESSION;
CREATE FUNCTION sync_article_exhibition_id() RETURNS TRIGGER AS $$
BEGIN
    NEW.event_id = COALESCE(NEW.event_id, NEW.exhibition_id);
    NEW.exhibition_id = NEW.event_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER sync_article_exhibition_id BEFORE INSERT OR UPDATE ON articles
    FOR EACH ROW EXECUTE FUNCTION sync_article_exhibition_id();
