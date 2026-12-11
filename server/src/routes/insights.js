import { Router } from "express";
import mongoose from "mongoose";
import Observation from "../models/Observation.js";

const router = Router();

router.get("/", async (_req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message:
        "MongoDB is not connected yet. Check the Atlas URI and network access, then restart the API.",
    });
  }

  const now = new Date();
  const firstMonth = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [result] = await Observation.aggregate([
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              entries: { $sum: 1 },
              individuals: { $sum: "$count" },
              speciesNames: { $addToSet: "$commonName" },
              confidence: { $avg: "$confidence" },
            },
          },
          {
            $project: {
              _id: 0,
              entries: 1,
              individuals: 1,
              species: { $size: "$speciesNames" },
              confidence: { $round: ["$confidence", 1] },
            },
          },
        ],
        habitats: [
          {
            $group: {
              _id: "$habitat",
              entries: { $sum: 1 },
              individuals: { $sum: "$count" },
            },
          },
          { $sort: { entries: -1, _id: 1 } },
        ],
        frequentSpecies: [
          {
            $group: {
              _id: "$commonName",
              scientificName: { $first: "$scientificName" },
              entries: { $sum: 1 },
              individuals: { $sum: "$count" },
            },
          },
          { $sort: { entries: -1, _id: 1 } },
          { $limit: 6 },
          {
            $project: {
              _id: 0,
              commonName: "$_id",
              scientificName: 1,
              entries: 1,
              individuals: 1,
            },
          },
        ],
        monthly: [
          { $match: { dateObserved: { $gte: firstMonth } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m", date: "$dateObserved" },
              },
              entries: { $sum: 1 },
              individuals: { $sum: "$count" },
            },
          },
          { $sort: { _id: 1 } },
        ],
      },
    },
  ]);

  res.json({
    summary: result?.summary?.[0] ?? {
      entries: 0,
      individuals: 0,
      species: 0,
      confidence: 0,
    },
    habitats: result?.habitats ?? [],
    frequentSpecies: result?.frequentSpecies ?? [],
    monthly: result?.monthly ?? [],
    monthWindow: 6,
  });
});

export default router;
