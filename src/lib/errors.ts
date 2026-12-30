import type { ErrorRequestHandler } from "express";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client.js";

export class NotFoundError extends Error {}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof z.ZodError) {
    res.status(400).json({ error: "Validation failed", details: z.flattenError(err) });
  } else if (
    err instanceof NotFoundError ||
    (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025")
  ) {
    res.status(404).json({ error: "Monitor not found" });
  } else if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON body" });
  } else {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
};
