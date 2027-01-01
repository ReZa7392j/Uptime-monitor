import express from "express";
import helmet from "helmet";
import { errorHandler } from "./lib/errors.js";
import { monitorsRouter } from "./routes/monitors.js";

export const app = express();

app.use(helmet());
app.use(express.json({ limit: "10kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/monitors", monitorsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});
app.use(errorHandler);
const x: number = "salam";
const x: number = "salam";
