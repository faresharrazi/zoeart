const express = require("express");
const { DatabaseService } = require("../services/database.cjs");
const { query } = require("../config/database.cjs");
const { EVENT_TYPES } = require("../config/contentTypes.cjs");
const imageService = require("../services/imageService.cjs");
const { uniqueSlug } = require("../services/slug.cjs");
const { statusFromDates } = require("../services/eventStatus.cjs");
const { authenticateToken } = require("../middleware/auth.cjs");
const {
  asyncHandler,
  ValidationError,
  NotFoundError,
} = require("../middleware/errorHandler.cjs");

const STATUSES = ["upcoming", "current", "past"];

const toEvent = (event) => ({
  id: event.id,
  type: event.type,
  title: event.title,
  slug: event.slug,
  description: event.description || "",
  start_date: event.start_date,
  end_date: event.end_date,
  location: event.location || "",
  curator: event.curator || "",
  status: statusFromDates(event),
  featured_image: event.featured_image || "",
  gallery_images: event.gallery_images || [],
  assigned_artists: event.assigned_artists || [],
  assigned_artworks: event.assigned_artworks || [],
  call_for_artists: event.call_for_artists || false,
  cta_link: event.cta_link || "",
  press_media_name: event.press_media_name || "",
  press_media_link: event.press_media_link || "",
  is_visible: event.is_visible !== false,
  created_at: event.created_at,
  updated_at: event.updated_at,
});

// Empty date inputs arrive as "" and must be stored as NULL.
const normalizeDates = (data) => {
  for (const field of ["start_date", "end_date"]) {
    if (data[field] === "") data[field] = null;
  }
  if (data.status !== undefined && !STATUSES.includes(data.status)) {
    throw new ValidationError(`Status must be one of: ${STATUSES.join(", ")}`);
  }
  return data;
};

/**
 * Routes for one type of event, e.g. "workshop" at /api/workshops. They only
 * ever read or change events of that type.
 */
const eventRoutes = (type) => {
  const { label } = EVENT_TYPES[type];
  const router = express.Router();

  const findEvent = async (id) => {
    const event = await DatabaseService.findOne("events", { id, type });
    if (!event) throw new NotFoundError(`${label} not found`);
    return event;
  };

  // List events. Hidden ones are only included for admin requests.
  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const { rows } = await query(
        `SELECT * FROM events
         WHERE type = $1 ${req.isAdminRequest ? "" : "AND is_visible = TRUE"}
         ORDER BY start_date DESC NULLS LAST, created_at DESC`,
        [type]
      );
      res.json(rows.map(toEvent));
    })
  );

  // Single event by id or slug, with its visible artists.
  router.get(
    "/:key",
    asyncHandler(async (req, res) => {
      const { key } = req.params;
      const event = await DatabaseService.findOne("events", {
        [/^\d+$/.test(key) ? "id" : "slug"]: key,
        type,
      });

      if (!event || (!event.is_visible && !req.isAdminRequest)) {
        throw new NotFoundError(`${label} not found`);
      }

      const artistIds = (event.assigned_artists || []).map(String);
      const artists = artistIds.length
        ? (
            await query(
              `SELECT id, name, slug, specialty, profile_image FROM people
               WHERE id::text = ANY($1) AND type = 'artist' AND is_visible = TRUE`,
              [artistIds]
            )
          ).rows.sort(
            (a, b) =>
              artistIds.indexOf(String(a.id)) - artistIds.indexOf(String(b.id))
          )
        : [];

      res.json({ ...toEvent(event), artists });
    })
  );

  // Create event (admin only)
  router.post(
    "/",
    authenticateToken,
    asyncHandler(async (req, res) => {
      const data = normalizeDates({ ...req.body });

      if (!data.title) {
        throw new ValidationError("Title is required");
      }

      const event = await DatabaseService.create("events", {
        ...data,
        type,
        slug: await uniqueSlug("events", data.slug || data.title, { type }),
        status: data.status || "upcoming",
        gallery_images: data.gallery_images || [],
        assigned_artists: data.assigned_artists || [],
        assigned_artworks: data.assigned_artworks || [],
        call_for_artists: data.call_for_artists || false,
        is_visible: data.is_visible !== false,
      });
      res.status(201).json(toEvent(event));
    })
  );

  // Update event (admin only)
  router.put(
    "/:id",
    authenticateToken,
    asyncHandler(async (req, res) => {
      const before = await findEvent(req.params.id);

      const data = normalizeDates({ ...req.body, type });
      if (data.slug !== undefined) {
        data.slug = await uniqueSlug(
          "events",
          data.slug || data.title || before.title,
          { type, excludeId: before.id }
        );
      }

      const event = await DatabaseService.update("events", before.id, data);
      await imageService.deleteUnusedImages(
        imageService.removedImageUrls(before, event)
      );
      res.json(toEvent(event));
    })
  );

  // Delete event (admin only). Its article is deleted by the database
  // (ON DELETE CASCADE); images no other record uses are removed.
  router.delete(
    "/:id",
    authenticateToken,
    asyncHandler(async (req, res) => {
      const { id } = await findEvent(req.params.id);
      const event = await DatabaseService.delete("events", id);

      await imageService.deleteUnusedImages(imageService.imageUrlsOf(event));
      res.json({ message: `${label} deleted successfully` });
    })
  );

  // Toggle event visibility (admin only)
  router.patch(
    "/:id/visibility",
    authenticateToken,
    asyncHandler(async (req, res) => {
      const { id } = await findEvent(req.params.id);
      const event = await DatabaseService.update("events", id, {
        is_visible: req.body.is_visible !== false,
      });

      res.json({
        message: `${label} visibility updated successfully`,
        event: toEvent(event),
      });
    })
  );

  return router;
};

module.exports = eventRoutes;
