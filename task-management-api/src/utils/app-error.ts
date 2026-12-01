import { ZodError } from "zod";
import { Prisma } from "../generated/prisma/client.js";

export type ErrorDetails = Record<string, unknown> | Array<{ field: string; message: string }>;

export interface NormalizedError {
  statusCode: number;
  message: string;
  details?: ErrorDetails;
  isOperational: boolean;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly details?: ErrorDetails;

  constructor(message: string, statusCode = 500, details?: ErrorDetails, isOperational = true) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    if (details !== undefined) {
      this.details = details;
    }
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const createAppError = (
  message: string,
  statusCode = 500,
  details?: ErrorDetails,
): AppError => new AppError(message, statusCode, details);

export const badRequestError = (message: string, details?: ErrorDetails): AppError =>
  createAppError(message, 400, details);

export const notFoundError = (message: string): AppError => createAppError(message, 404);

export const conflictError = (message: string): AppError => createAppError(message, 409);

export const isAppError = (error: unknown): error is AppError => error instanceof AppError;

export const isZodError = (error: unknown): error is ZodError => error instanceof ZodError;

export const isPrismaKnownError = (
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError =>
  error instanceof Prisma.PrismaClientKnownRequestError;

export const isPrismaValidationError = (
  error: unknown,
): error is Prisma.PrismaClientValidationError =>
  error instanceof Prisma.PrismaClientValidationError;

export const isJsonSyntaxError = (error: unknown): error is SyntaxError =>
  error instanceof SyntaxError && "body" in error;

const mapPrismaKnownError = (
  error: Prisma.PrismaClientKnownRequestError,
): NormalizedError => {
  switch (error.code) {
    case "P2002":
      return {
        statusCode: 409,
        message: "A record with this unique value already exists",
        isOperational: true,
      };
    case "P2003":
      return {
        statusCode: 400,
        message: "Referenced record does not exist",
        isOperational: true,
      };
    case "P2025":
      return {
        statusCode: 404,
        message: "Requested record was not found",
        isOperational: true,
      };
    default:
      return {
        statusCode: 400,
        message: "Database request error",
        isOperational: true,
      };
  }
};

export const normalizeError = (error: unknown): NormalizedError => {
  if (isAppError(error)) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      isOperational: error.isOperational,
      ...(error.details !== undefined ? { details: error.details } : {}),
    };
  }

  if (isZodError(error)) {
    return {
      statusCode: 400,
      message: "Validation failed",
      isOperational: true,
      details: error.issues.map((issue) => ({
        field: issue.path.join(".") || "request",
        message: issue.message,
      })),
    };
  }

  if (isPrismaKnownError(error)) {
    return mapPrismaKnownError(error);
  }

  if (isPrismaValidationError(error)) {
    return {
      statusCode: 400,
      message: "Invalid database query parameters",
      isOperational: true,
    };
  }

  if (isJsonSyntaxError(error)) {
    return {
      statusCode: 400,
      message: "Invalid JSON payload",
      isOperational: true,
    };
  }

  if (error instanceof Error) {
    return {
      statusCode: 500,
      message: "Internal server error",
      isOperational: false,
    };
  }

  return {
    statusCode: 500,
    message: "Internal server error",
    isOperational: false,
  };
};

