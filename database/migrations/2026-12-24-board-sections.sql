-- Titled groups on the Board page ("Board of Trustees", "Advisory Board"...),
-- created in the admin. A board member can be in several of them.
CREATE TABLE board_sections (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE board_section_members (
    section_id INTEGER NOT NULL REFERENCES board_sections(id) ON DELETE CASCADE,
    person_id INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
    PRIMARY KEY (section_id, person_id)
);
CREATE INDEX idx_board_section_members_person ON board_section_members (person_id);
