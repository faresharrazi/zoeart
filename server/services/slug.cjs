const { query } = require("../config/database.cjs");

// Greek letters to Latin, so Greek titles produce readable URLs.
const GREEK = {
  α: "a",
  β: "v",
  γ: "g",
  δ: "d",
  ε: "e",
  ζ: "z",
  η: "i",
  θ: "th",
  ι: "i",
  κ: "k",
  λ: "l",
  μ: "m",
  ν: "n",
  ξ: "x",
  ο: "o",
  π: "p",
  ρ: "r",
  σ: "s",
  ς: "s",
  τ: "t",
  υ: "y",
  φ: "f",
  χ: "ch",
  ψ: "ps",
  ω: "o",
};

const slugify = (text) =>
  String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip accents (é -> e, ά -> α)
    .replace(/[α-ω]/g, (c) => GREEK[c] || "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 180);

// A slug for `table` that no other row uses: "title", then "title-2", ...
// With `type`, only rows of that type count (events and people).
// `table` is always a constant from our code, never user input.
const uniqueSlug = async (table, wanted, { excludeId = null, type } = {}) => {
  let base = slugify(wanted) || "item";
  // Only digits would be read as an id: "2027" becomes "workshop-2027"
  if (/^\d+$/.test(base))
    base = `${slugify(type || table.slice(0, -1))}-${base}`;
  const { rows } = await query(
    `SELECT slug FROM ${table}
     WHERE (slug = $1 OR slug LIKE $1 || '-%') AND id IS DISTINCT FROM $2::int
       ${type ? "AND type = $3" : ""}`,
    type ? [base, excludeId, type] : [base, excludeId]
  );
  const taken = new Set(rows.map((r) => r.slug));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
};

module.exports = { slugify, uniqueSlug };
