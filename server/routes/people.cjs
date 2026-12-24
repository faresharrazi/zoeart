const express = require("express");
const { DatabaseService } = require("../services/database.cjs");
const { query, transaction } = require("../config/database.cjs");
const { PERSON_TYPES } = require("../config/contentTypes.cjs");
const imageService = require("../services/imageService.cjs");
const { uniqueSlug } = require("../services/slug.cjs");
const { authenticateToken } = require("../middleware/auth.cjs");
const {
  asyncHandler,
  ValidationError,
  NotFoundError,
} = require("../middleware/errorHandler.cjs");

const toPerson = (person) => ({
  id: person.id,
  type: person.type,
  name: person.name,
  slug: person.slug,
  specialty: person.specialty || "",
  bio: person.bio || "",
  profile_image: person.profile_image || "",
  social_media: person.social_media || {},
  assigned_artworks: person.assigned_artworks || [],
  is_visible: person.is_visible !== false,
  created_at: person.created_at,
  updated_at: person.updated_at,
});

// Puts a board member in exactly these sections of the Board page
const setBoardSections = (personId, sectionIds) =>
  transaction(async (client) => {
    await client.query(
      "DELETE FROM board_section_members WHERE person_id = $1",
      [personId]
    );
    await client.query(
      `INSERT INTO board_section_members (section_id, person_id)
       SELECT id, $1 FROM board_sections WHERE id = ANY($2)`,
      [personId, sectionIds]
    );
  });

/**
 * Routes for one type of person, e.g. "board_member" at /api/board. They only
 * ever read or change people of that type.
 */
const personRoutes = (type) => {
  const { label } = PERSON_TYPES[type];
  const router = express.Router();

  // `section_ids` in a request, or undefined when it isn't sent
  const sectionIdsOf = ({ section_ids: ids }) => {
    if (type !== "board_member" || ids === undefined) return undefined;
    if (!Array.isArray(ids) || !ids.every((id) => Number.isInteger(id))) {
      throw new ValidationError("section_ids must be a list of ids");
    }
    return ids;
  };

  // List people. Hidden ones are only included for admin requests.
  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const { rows } = await query(
        `SELECT * FROM people
         WHERE type = $1 ${req.isAdminRequest ? "" : "AND is_visible = TRUE"}
         ORDER BY name ASC`,
        [type]
      );
      res.json(rows.map(toPerson));
    })
  );

  // Single person by id or slug
  router.get(
    "/:key",
    asyncHandler(async (req, res) => {
      const { key } = req.params;
      const person = await DatabaseService.findOne("people", {
        [/^\d+$/.test(key) ? "id" : "slug"]: key,
        type,
      });

      if (!person || (!person.is_visible && !req.isAdminRequest)) {
        throw new NotFoundError(`${label} not found`);
      }

      res.json(toPerson(person));
    })
  );

  // Create person (admin only)
  router.post(
    "/",
    authenticateToken,
    asyncHandler(async (req, res) => {
      const data = { ...req.body };

      if (!data.name) {
        throw new ValidationError("Name is required");
      }
      const sectionIds = sectionIdsOf(data);

      const person = await DatabaseService.create("people", {
        ...data,
        type,
        slug: await uniqueSlug("people", data.slug || data.name, { type }),
        social_media: data.social_media || {},
        assigned_artworks: data.assigned_artworks || [],
        is_visible: data.is_visible !== false,
      });
      if (sectionIds) await setBoardSections(person.id, sectionIds);
      res.status(201).json(toPerson(person));
    })
  );

  // Update person (admin only)
  router.put(
    "/:id",
    authenticateToken,
    asyncHandler(async (req, res) => {
      const before = await DatabaseService.findOne("people", {
        id: req.params.id,
        type,
      });
      if (!before) {
        throw new NotFoundError(`${label} not found`);
      }

      const data = { ...req.body, type };
      const sectionIds = sectionIdsOf(data);
      if (data.slug !== undefined) {
        data.slug = await uniqueSlug(
          "people",
          data.slug || data.name || before.name,
          { type, excludeId: before.id }
        );
      }

      const person = await DatabaseService.update("people", before.id, data);
      if (sectionIds) await setBoardSections(person.id, sectionIds);
      await imageService.deleteUnusedImages(
        imageService.removedImageUrls(before, person)
      );
      res.json(toPerson(person));
    })
  );

  // Delete person (admin only). An artist's artworks stay, without an artist.
  router.delete(
    "/:id",
    authenticateToken,
    asyncHandler(async (req, res) => {
      const { id } = req.params;

      const person = await transaction(async (client) => {
        const { rows } = await client.query(
          "DELETE FROM people WHERE id = $1 AND type = $2 RETURNING *",
          [id, type]
        );
        if (rows[0]) {
          await DatabaseService.removeIdFromLists(
            "events",
            "assigned_artists",
            id,
            client
          );
        }
        return rows[0];
      });

      if (!person) {
        throw new NotFoundError(`${label} not found`);
      }

      await imageService.deleteUnusedImages(imageService.imageUrlsOf(person));
      res.json({ message: `${label} deleted successfully` });
    })
  );

  return router;
};

module.exports = personRoutes;
