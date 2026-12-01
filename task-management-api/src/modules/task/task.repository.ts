import { prisma } from "../../config/prisma.js";
import type { TaskStatus } from "../../generated/prisma/enums.js";

export interface CreateTaskInput {
  title: string;
  description?: string | null | undefined;
  status?: TaskStatus | undefined;
}

export interface TaskFilterInput {
  status?: TaskStatus | undefined;
}

export interface UpdateTaskInput {
  title?: string | undefined;
  description?: string | null | undefined;
  status?: TaskStatus | undefined;
}

export const createTaskRecord = (data: CreateTaskInput) =>
  prisma.task.create({
    data: {
      title: data.title,
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
    },
  });

export const findAllTaskRecords = (filters: TaskFilterInput = {}) =>
  prisma.task.findMany({
    where: {
      ...(filters.status !== undefined ? { status: filters.status } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

export const findTaskRecordById = (id: number) =>
  prisma.task.findUnique({
    where: { id },
  });

export const updateTaskRecordById = (id: number, data: UpdateTaskInput) =>
  prisma.task.update({
    where: { id },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
    },
  });

export const deleteTaskRecordById = (id: number) =>
  prisma.task.delete({
    where: { id },
  });
