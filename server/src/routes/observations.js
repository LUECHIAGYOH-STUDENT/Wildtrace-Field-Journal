import { Router } from "express";
import mongoose from "mongoose";
import Observation, { habitats } from "../models/Observation.js";
import { validateObservation } from "../validation/observation.js";

const router = Router();
const sortOptions = {
  newest: { dateObserved: -1, createdAt: -1 },
  oldest: { dateObserved: 1, createdAt: 1 },
  most: { count: -1, dateObserved: -1 },
  name: { commonName: 1 },
};

function escapeExpression(value) {
  const special = new Set([
    ".",
    "*",
    "+",
    "?",
    "^",
    "$",
    "{",
    "}",
    "(",
    ")",
    "|",
    "[",
    "]",
    String.fromCharCode(92),
  ]);
  return value
    .split("")
    .map((character) =>
      special.has(character) ? String.fromCharCode(92) + character : character,
    )
    .join("");
}

function isCalendarDate(value) {
  if (
    typeof value !== "string" ||
    value.length !== 10 ||
    value[4] !== "-" ||
    value[7] !== "-"
  )
    return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function requireDatabase(res) {
  if (mongoose.connection.readyState === 1) return true;
  res.status(503).json({
    message:
      "MongoDB is not connected yet. Check the Atlas URI and network access, then restart the API.",
  });
  return false;
}

router.get("/", async (req, res) => {
  if (!requireDatabase(res)) return;

  const search = String(req.query.search ?? "")
    .trim()
    .slice(0, 80);
  const habitat = String(req.query.habitat ?? "");
  const from = String(req.query.from ?? "");
  const to = String(req.query.to ?? "");
  const requestedSort = String(req.query.sort ?? "newest");
  const pageValue = Number(req.query.page);
  const limitValue = Number(req.query.limit);
  const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit =
    Number.isInteger(limitValue) && limitValue > 0
      ? Math.min(limitValue, 100)
      : 12;

  if (habitat && !habitats.includes(habitat))
    return res.status(400).json({ message: "Choose a valid habitat filter." });
  if (from && !isCalendarDate(from))
    return res
      .status(400)
      .json({ message: "The start date must be a valid calendar date." });
  if (to && !isCalendarDate(to))
    return res
      .status(400)
      .json({ message: "The end date must be a valid calendar date." });
  if (from && to && from > to)
    return res
      .status(400)
      .json({ message: "The start date must not be after the end date." });

  const filter = {};
  if (habitat) filter.habitat = habitat;
  if (from || to) {
    filter.dateObserved = {};
    if (from) filter.dateObserved.$gte = new Date(`${from}T00:00:00.000Z`);
    if (to) filter.dateObserved.$lte = new Date(`${to}T23:59:59.999Z`);
  }
  if (search) {
    const expression = new RegExp(escapeExpression(search), "i");
    filter.$or = [
      { commonName: expression },
      { scientificName: expression },
      { location: expression },
      { notes: expression },
    ];
  }

  const total = await Observation.countDocuments(filter);
  const pages = Math.ceil(total / limit);
  const actualPage = pages > 0 ? Math.min(page, pages) : 1;
  const items = await Observation.find(filter)
    .sort(
      Object.hasOwn(sortOptions, requestedSort)
        ? sortOptions[requestedSort]
        : sortOptions.newest,
    )
    .skip((actualPage - 1) * limit)
    .limit(limit)
    .lean();

  res.json({ items, total, page: actualPage, pages, limit });
});

router.post("/", async (req, res) => {
  if (!requireDatabase(res)) return;
  const { errors, value } = validateObservation(req.body);
  if (Object.keys(errors).length)
    return res
      .status(400)
      .json({ message: "Check the highlighted fields and try again.", errors });

  const item = await Observation.create(value);
  res.status(201).json({ item });
});

router.put("/:id", async (req, res) => {
  if (!requireDatabase(res)) return;
  if (!mongoose.isValidObjectId(req.params.id))
    return res
      .status(400)
      .json({ message: "That field note ID is not valid." });

  const { errors, value } = validateObservation(req.body);
  if (Object.keys(errors).length)
    return res
      .status(400)
      .json({ message: "Check the highlighted fields and try again.", errors });

  const item = await Observation.findByIdAndUpdate(req.params.id, value, {
    new: true,
    runValidators: true,
  });
  if (!item)
    return res
      .status(404)
      .json({ message: "That field note no longer exists." });
  res.json({ item });
});

router.delete("/:id", async (req, res) => {
  if (!requireDatabase(res)) return;
  if (!mongoose.isValidObjectId(req.params.id))
    return res
      .status(400)
      .json({ message: "That field note ID is not valid." });

  const item = await Observation.findByIdAndDelete(req.params.id);
  if (!item)
    return res
      .status(404)
      .json({ message: "That field note no longer exists." });
  res.json({ deleted: true, id: item._id });
});

export default router;
