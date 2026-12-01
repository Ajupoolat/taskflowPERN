import type { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { normalizeError, notFoundError } from "../utils/app-error.js";

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(notFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const normalized = normalizeError(err);

  if (!normalized.isOperational || env.NODE_ENV === "development") {
    console.error("[Error]", err);
  }

  res.status(normalized.statusCode).json({
    success: false,
    message: normalized.message,
    ...(normalized.details !== undefined ? { details: normalized.details } : {}),
  });
};

