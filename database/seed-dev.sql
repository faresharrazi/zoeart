-- Sample content for local development only. Never run this against
-- production. Images are Cloudinary's public demo assets.

TRUNCATE articles, events, artworks, people, board_sections, hero_images, about_blocks RESTART IDENTITY CASCADE;

INSERT INTO people (type, name, slug, bio, specialty, profile_image, social_media, assigned_artworks, is_visible) VALUES
('artist', 'Eleni Markou', 'eleni-markou', 'Athens-based painter working with layered pigment and light.', 'Painting',
 'https://res.cloudinary.com/demo/image/upload/samples/people/smiling-man.jpg', '{"instagram": "elenimarkou", "website": "https://example.com"}', '["1","2"]', TRUE),
('artist', 'Kenji Sato', 'kenji-sato', 'Sculptor exploring form and void.', 'Sculpture',
 'https://res.cloudinary.com/demo/image/upload/samples/people/boy-snow-hoodie.jpg', '{"instagram": "kenjisato"}', '["3"]', TRUE),
('artist', 'Hidden Artist', 'hidden-artist', 'Not yet announced.', 'Mixed media', '', '{}', '["4"]', FALSE),
('board_member', 'Maria Ioannou', 'maria-ioannou', 'Leads the board and the gallery''s partnerships.', 'Chair', '', '{"linkedin": "https://linkedin.com/in/example"}', '[]', TRUE),
('board_member', 'Nikos Pappas', 'nikos-pappas', 'Looks after the gallery''s finances.', 'Treasurer', '', '{}', '[]', TRUE);

INSERT INTO board_sections (title, sort_order) VALUES ('Board of Trustees', 1), ('Advisory Board', 2);
INSERT INTO board_section_members (section_id, person_id)
SELECT s.id, p.id FROM board_sections s JOIN people p
  ON (s.title, p.slug) IN (('Board of Trustees', 'maria-ioannou'), ('Board of Trustees', 'nikos-pappas'), ('Advisory Board', 'nikos-pappas'));

INSERT INTO artworks (title, slug, artist_id, year, medium, size, description, images, featured_image, is_visible) VALUES
('Urban Light', 'urban-light', 1, 2024, 'Oil on canvas', '100 x 80 cm', 'A study of evening light.',
 '["https://res.cloudinary.com/demo/image/upload/samples/landscapes/girl-urban-view.jpg", "https://res.cloudinary.com/demo/image/upload/cld-sample-2.jpg"]',
 'https://res.cloudinary.com/demo/image/upload/samples/landscapes/girl-urban-view.jpg', TRUE),
('Shoreline', 'shoreline', 1, 2023, 'Acrylic on linen', '60 x 60 cm', 'Boats at rest.',
 '["https://res.cloudinary.com/demo/image/upload/samples/landscapes/beach-boat.jpg"]',
 'https://res.cloudinary.com/demo/image/upload/samples/landscapes/beach-boat.jpg', TRUE),
('Signs', 'signs', 2, 2022, 'Bronze', '40 x 20 x 20 cm', 'Cast bronze.',
 '["https://res.cloudinary.com/demo/image/upload/samples/landscapes/architecture-signs.jpg"]',
 'https://res.cloudinary.com/demo/image/upload/samples/landscapes/architecture-signs.jpg', TRUE),
('Unreleased Work', 'unreleased-work', 3, 2025, 'Mixed media', '', 'Should not appear publicly.',
 '["https://res.cloudinary.com/demo/image/upload/samples/sheep.jpg"]',
 'https://res.cloudinary.com/demo/image/upload/samples/sheep.jpg', FALSE);

INSERT INTO events (type, title, slug, description, start_date, end_date, location, curator, status, featured_image, gallery_images, assigned_artists, assigned_artworks, call_for_artists, cta_link, press_media_name, press_media_link, is_visible) VALUES
('exhibition', 'Aether Now', 'aether-now', 'Our current group show.', CURRENT_DATE - 10, CURRENT_DATE + 30, 'Glyfada', 'Zoe', 'current',
 'https://res.cloudinary.com/demo/image/upload/cld-sample.jpg',
 '["https://res.cloudinary.com/demo/image/upload/cld-sample-3.jpg", "https://res.cloudinary.com/demo/image/upload/cld-sample-4.jpg", "https://res.cloudinary.com/demo/image/upload/cld-sample-5.jpg"]',
 '["1","2"]', '["1","3"]', FALSE, '', 'Press release', 'https://example.com/press.pdf', TRUE),
('exhibition', 'Mountains', 'mountains', 'Upcoming solo show.', CURRENT_DATE + 40, CURRENT_DATE + 80, 'Glyfada', 'Zoe', 'upcoming',
 'https://res.cloudinary.com/demo/image/upload/samples/landscapes/nature-mountains.jpg', '[]', '["2"]', '[]', TRUE, 'https://example.com/apply', '', '', TRUE),
('exhibition', 'Earlier Show', 'earlier-show', 'A past exhibition.', CURRENT_DATE - 200, CURRENT_DATE - 150, 'Glyfada', '', 'past',
 'https://res.cloudinary.com/demo/image/upload/sample.jpg', '[]', '["1"]', '["2"]', FALSE, '', '', '', TRUE),
('exhibition', 'Draft Exhibition', 'draft-exhibition', 'Hidden draft.', CURRENT_DATE + 100, CURRENT_DATE + 120, '', '', 'upcoming',
 '', '[]', '[]', '[]', FALSE, '', '', '', FALSE),
('conference', 'Art Between Two Seas', 'art-between-two-seas', 'A day of talks on Greek and Asian art.', CURRENT_DATE + 20, CURRENT_DATE + 21, 'Athens', 'Zoe', 'upcoming',
 'https://res.cloudinary.com/demo/image/upload/samples/landscapes/architecture-signs.jpg', '[]', '["1"]', '[]', FALSE, '', '', '', TRUE),
('workshop', 'Introduction to Ink Painting', 'introduction-to-ink-painting', 'Brushes, ink and paper for beginners.', CURRENT_DATE, CURRENT_DATE + 2, 'Glyfada', '', 'current',
 'https://res.cloudinary.com/demo/image/upload/cld-sample-5.jpg', '[]', '["2"]', '[]', FALSE, '', '', '', TRUE);

INSERT INTO articles (event_id, title, content, author, is_published, published_at) VALUES
(1, 'About Aether Now', '<p>An essay on the show.</p>', 'Zoe', TRUE, NOW()),
(2, 'Draft essay', '<p>Not published yet.</p>', 'Zoe', FALSE, NULL),
(5, 'Notes from the conference', '<p>What the speakers will talk about.</p>', 'Zoe', TRUE, NOW());

-- These pages start hidden
UPDATE page_content SET is_visible = TRUE WHERE page_name IN ('conferences', 'workshops', 'board');

INSERT INTO hero_images (cloudinary_url, cloudinary_public_id, original_name, display_order, is_active) VALUES
('https://res.cloudinary.com/demo/image/upload/cld-sample-2.jpg', 'cld-sample-2', 'hero-1.jpg', 0, TRUE),
('https://res.cloudinary.com/demo/image/upload/samples/landscapes/nature-mountains.jpg', 'samples/landscapes/nature-mountains', 'hero-2.jpg', 1, TRUE);

INSERT INTO about_blocks (block_id, title, content, is_visible, sort_order) VALUES
('block1', 'Our Mission', '<p>Creating a living bridge between cultures.</p>', TRUE, 1),
('block2', 'History', '<p>Hidden block.</p>', FALSE, 2),
('block3', 'Our Vision', '<p>Art as a shared language.</p>', TRUE, 3);

UPDATE contact_info SET email = 'info@example.com', phone = '+30 210 000 0000', instagram = 'aetherartspace', address = 'Glyfada, Athens, Greece';

INSERT INTO newsletter_subscribers (email, name) VALUES
('reader@example.com', 'Reader'),
('=cmd()@example.com', '=HYPERLINK("http://evil.example","click")')
ON CONFLICT (email) DO NOTHING;
