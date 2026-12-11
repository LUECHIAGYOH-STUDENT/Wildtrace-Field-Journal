import { Router } from "express";
import mongoose from "mongoose";

const router = Router();
router.get("/", (_req, res) =>
  res.json({
    ok: true,
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  }),
);

export default router;
