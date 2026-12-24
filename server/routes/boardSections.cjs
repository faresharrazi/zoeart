const express = require("express");
const { query, transaction } = require("../config/database.cjs");
const { authenticateToken } = require("../middleware/auth.cjs");
const {
  asyncHandler,
  ValidationError,
  NotFoundError,
} = require("../middleware/errorHandler.cjs");

// Titled groups of board members on the Board page, in display order.
const router = express.Router();

const cleanTitle = (title) => {
  const value = String(title ?? "").trim();
  if (!value) throw new ValidationError("The section needs a title");
  return value;
};

const requireIds = (ids, name) => {
  if (!Array.isArray(ids) || !ids.every((id) => Number.isInteger(id))) {
    throw new ValidationError(`${name} must be a list of ids`);
  }
  return ids;
};

// Replaces the members of a section. Anyone who isn't a board member is
// left out.
const setMembers = async (client, sectionId, memberIds) => {
  await client.query(
    "DELETE FROM board_section_members WHERE section_id = $1",
    [sectionId]
  );
  await client.query(
    `INSERT INTO board_section_members (section_id, person_id)
     SELECT $1, id FROM people WHERE id = ANY($2) AND type = 'board_member'`,
    [sectionId, memberIds]
  );
};

// List sections with the ids of their members. Hidden members are only
// included for admin requests.
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `SELECT s.id, s.title,
              COALESCE(array_agg(p.id ORDER BY p.name) FILTER (WHERE p.id IS NOT NULL), '{}') AS member_ids
       FROM board_sections s
       LEFT JOIN board_section_members m ON m.section_id = s.id
       LEFT JOIN people p ON p.id = m.person_id
         ${req.isAdminRequest ? "" : "AND p.is_visible = TRUE"}
       GROUP BY s.id
       ORDER BY s.sort_order, s.id`
    );
    res.json(rows);
  })
);

// Add a section at the end (admin only)
router.post(
  "/",
  authenticateToken,
  asyncHandler(async (req, res) => {
    const title = cleanTitle(req.body.title);
    const memberIds = requireIds(req.body.member_ids ?? [], "member_ids");

    const id = await transaction(async (client) => {
      const { rows } = await client.query(
        `INSERT INTO board_sections (title, sort_order)
         VALUES ($1, (SELECT COALESCE(MAX(sort_order), 0) + 1 FROM board_sections))
         RETURNING id`,
        [title]
      );
      await setMembers(client, rows[0].id, memberIds);
      return rows[0].id;
    });
    res.status(201).json({ success: true, id });
  })
);

// Reorder sections (admin only). Declared before /:id routes.
router.patch(
  "/reorder",
  authenticateToken,
  asyncHandler(async (req, res) => {
    const ids = requireIds(req.body.ids, "ids"); // in their new order
    await transaction(async (client) => {
      for (const [index, id] of ids.entries()) {
        await client.query(
          "UPDATE board_sections SET sort_order = $2 WHERE id = $1",
          [id, index + 1]
        );
      }
    });
    res.json({ success: true });
  })
);

// Update a section (admin only); fields left out keep their value
router.put(
  "/:id",
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { title, member_ids } = req.body;
    const newTitle = title === undefined ? null : cleanTitle(title);
    if (member_ids !== undefined) requireIds(member_ids, "member_ids");

    await transaction(async (client) => {
      const { rows } = await client.query(
        `UPDATE board_sections
         SET title = COALESCE($2, title), updated_at = CURRENT_TIMESTAMP
         WHERE id = $1 RETURNING id`,
        [req.params.id, newTitle]
      );
      if (!rows[0]) throw new NotFoundError("Section not found");
      if (member_ids !== undefined) {
        await setMembers(client, rows[0].id, member_ids);
      }
    });
    res.json({ success: true });
  })
);

// Delete a section (admin only). Its members stay on the board.
router.delete(
  "/:id",
  authenticateToken,
  asyncHandler(async (req, res) => {
    const { rowCount } = await query(
      "DELETE FROM board_sections WHERE id = $1",
      [req.params.id]
    );
    if (rowCount === 0) throw new NotFoundError("Section not found");
    res.json({ success: true });
  })
);

module.exports = router;
