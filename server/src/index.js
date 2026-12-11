import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import healthRouter from "./routes/health.js";
import insightsRouter from "./routes/insights.js";
import observationsRouter from "./routes/observations.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "16kb" }));
app.use("/api/health", healthRouter);
app.use("/api/observations", observationsRouter);
app.use("/api/insights", insightsRouter);
app.use((_req, res) =>
  res.status(404).json({ message: "That API route does not exist." }),
);
app.use((error, _req, res, _next) => {
  const status =
    Number.isInteger(error.status) && error.status >= 400 && error.status < 500
      ? error.status
      : 500;
  const message =
    status === 413
      ? "The request is too large."
      : status === 400
        ? "The request body could not be read."
        : "Something went wrong on the server.";
  if (status === 500) console.error("Request failed:", error.message);
  res.status(status).json({ message });
});

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`Wildtrace API listening on port ${port}`);
});

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 })
    .then(() => console.log("MongoDB Atlas connection established"))
    .catch((error) =>
      console.error("MongoDB connection failed:", error.message),
    );
} else {
  console.error(
    "MONGODB_URI is missing. Add the Atlas connection string to server/.env and restart the API.",
  );
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    server.close(() => mongoose.disconnect().finally(() => process.exit(0)));
  });
}
