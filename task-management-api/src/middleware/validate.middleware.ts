import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";

export interface ValidatedRequestData {
  body?: unknown;
  params?: Record<string, unknown>;
  query?: Record<string, unknown>;
}

export const validate =
  (schema: ZodType): RequestHandler =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const result = await schema.safeParseAsync({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      next(result.error);
      return;
    }

    const parsed = result.data as ValidatedRequestData;

    if (parsed.body !== undefined) {
      req.body = parsed.body;
    }

    res.locals["validated"] = parsed;
    next();
  };

export const getValidated = <T extends ValidatedRequestData>(res: Response): T =>
  res.locals["validated"] as T;

