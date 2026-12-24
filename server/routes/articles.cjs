const express = require("express");
const { DatabaseService } = require("../services/database.cjs");
const { query } = require("../config/database.cjs");
const { authenticateToken } = require("../middleware/auth.cjs");
const {
  asyncHandler,
  ValidationError,
  NotFoundError,
} = require("../middleware/errorHandler.cjs");

const router = express.Router();

// The article with the details of the event it is about
const withEvent = async (article) => {
  const event = await DatabaseService.findById("events", article.event_id);
  return {
    ...article,
    event_type: event?.type || null,
    event_title: event?.title || null,
    event_slug: event?.slug || null,
    start_date: event?.start_date || null,
    end_date: event?.end_date || null,
    location: event?.location || null,
    curator: event?.curator || null,
  };
};

// GET /api/articles - Get all published articles (public)
router.get(
  "/",
  asyncHandler(async (req, res) => {
    // Drafts are only listed for logged-in requests through /api/admin
    const { rows: articles } = await query(
      `SELECT a.*, e.type AS event_type, e.title AS event_title,
              e.slug AS event_slug, e.featured_image AS event_image,
              e.start_date, e.end_date
       FROM articles a
       LEFT JOIN events e ON e.id = a.event_id
       ${req.isAdminRequest ? "" : "WHERE a.is_published = TRUE"}
       ORDER BY ${req.isAdminRequest ? "a.created_at" : "a.published_at"} DESC`
    );

    res.json({
      success: true,
      data: articles,
    });
  })
);

// GET /api/articles/:id - Get specific article (public)
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Find published article by ID
    const article = await DatabaseService.findOne("articles", {
      id: parseInt(id),
      is_published: true
    });

    if (!article) {
      throw new NotFoundError("Article not found");
    }

    res.json({
      success: true,
      data: await withEvent(article),
    });
  })
);

// GET /api/articles/event/:eventId - Get the article of an exhibition, conference or workshop (public)
router.get(
  "/event/:eventId",
  asyncHandler(async (req, res) => {
    const { eventId } = req.params;

    // Find published article for this event
    const article = await DatabaseService.findOne("articles", {
      event_id: parseInt(eventId),
      is_published: true
    });

    if (!article) {
      throw new NotFoundError("No article found for this event");
    }

    res.json({
      success: true,
      data: await withEvent(article),
    });
  })
);

// Admin routes (require authentication)

// POST /api/admin/articles - Create new article (admin)
router.post(
  "/",
  authenticateToken,
  asyncHandler(async (req, res) => {
    const {
      event_id,
      title,
      content,
      featured_image,
      media_files,
      author,
      is_published
    } = req.body;

    // Validate required fields
    if (!event_id || !title || !content) {
      throw new ValidationError("An event, a title and some content are required");
    }

    // Check if the event exists
    const event = await DatabaseService.findById("events", event_id);
    if (!event) {
      throw new NotFoundError("Event not found");
    }

    // Check if article already exists for this event
    const existingArticle = await DatabaseService.findOne("articles", { event_id });
    if (existingArticle) {
      throw new ValidationError(`“${event.title.trim()}” already has an article`);
    }

    const articleData = {
      event_id: parseInt(event_id),
      title,
      content,
      featured_image: featured_image || null,
      media_files: media_files || null,
      author: author || null,
      is_published: is_published || false,
      published_at: is_published ? new Date() : null
    };

    const newArticle = await DatabaseService.create("articles", articleData);

    res.status(201).json({
      success: true,
      data: newArticle,
      message: "Article created successfully",
    });
  })
);

// PUT /api/admin/articles/:id - Update article (admin)
router.put(
  "/:id",
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {
      title,
      content,
      featured_image,
      media_files,
      author,
      is_published
    } = req.body;

    // Check if article exists
    const existingArticle = await DatabaseService.findById("articles", id);
    if (!existingArticle) {
      throw new NotFoundError("Article not found");
    }

    // Set published_at when an article is published for the first time
    let publishedAt = existingArticle.published_at;
    if (!existingArticle.is_published && is_published === true && !publishedAt) {
      publishedAt = new Date();
    }

    // Fields left out keep their value; empty optional fields are cleared
    const updateData = {
      title: title || undefined,
      content: content || undefined,
      featured_image: featured_image === undefined ? undefined : featured_image || null,
      media_files: media_files === undefined ? undefined : media_files,
      author: author === undefined ? undefined : author || null,
      is_published,
      published_at: publishedAt,
    };

    const updatedArticle = await DatabaseService.update("articles", id, updateData);

    res.json({
      success: true,
      data: updatedArticle,
      message: "Article updated successfully",
    });
  })
);

// DELETE /api/admin/articles/:id - Delete article (admin)
router.delete(
  "/:id",
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Check if article exists
    const existingArticle = await DatabaseService.findById("articles", id);
    if (!existingArticle) {
      throw new NotFoundError("Article not found");
    }

    await DatabaseService.delete("articles", id);

    res.json({
      success: true,
      message: "Article deleted successfully",
    });
  })
);

module.exports = router;
