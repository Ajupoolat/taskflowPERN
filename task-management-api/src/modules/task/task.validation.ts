import { z } from "zod";
import { TaskStatus } from "../../generated/prisma/enums.js";

export const createTaskSchema = z.object({
  body: z.object({
    title: z
      .string({ error: "Title is required" })
      .trim()
      .min(1, "Title cannot be empty")
      .max(200, "Title cannot exceed 200 characters"),
    description: z
      .string()
      .trim()
      .max(1000, "Description cannot exceed 1000 characters")
      .nullable()
      .optional(),
    status: z.enum(TaskStatus).optional(),
  }),
});

export const getTasksQuerySchema = z.object({
  query: z.object({
    status: z.enum(TaskStatus).optional(),
  }),
});

export const taskIdParamSchema = z.object({
  params: z.object({
    id: z.coerce
      .number({ error: "Task ID must be a number" })
      .int("Task ID must be an integer")
      .positive("Task ID must be a positive integer"),
  }),
});

export const updateTaskSchema = z.object({
  params: taskIdParamSchema.shape.params,
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, "Title cannot be empty")
        .max(200, "Title cannot exceed 200 characters")
        .optional(),
      description: z
        .string()
        .trim()
        .max(1000, "Description cannot exceed 1000 characters")
        .nullable()
        .optional(),
      status: z.enum(TaskStatus).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided to update",
    }),
});

export type CreateTaskValidated = z.infer<typeof createTaskSchema>;
export type GetTasksQueryValidated = z.infer<typeof getTasksQuerySchema>;
export type TaskIdParamValidated = z.infer<typeof taskIdParamSchema>;
export type UpdateTaskValidated = z.infer<typeof updateTaskSchema>;
