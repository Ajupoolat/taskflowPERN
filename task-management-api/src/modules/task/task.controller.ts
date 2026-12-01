import type { Request, Response } from "express";
import { getValidated } from "../../middleware/validate.middleware.js";
import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  updateTask,
} from "./task.service.js";
import type {
  CreateTaskValidated,
  GetTasksQueryValidated,
  TaskIdParamValidated,
  UpdateTaskValidated,
} from "./task.validation.js";

export const createTaskHandler = async (_req: Request, res: Response): Promise<void> => {
  const { body } = getValidated<CreateTaskValidated>(res);
  const task = await createTask(body);

  res.status(201).json({
    success: true,
    data: task,
  });
};

export const getAllTasksHandler = async (_req: Request, res: Response): Promise<void> => {
  const { query } = getValidated<GetTasksQueryValidated>(res);
  const tasks = await getAllTasks(query);

  res.status(200).json({
    success: true,
    data: tasks,
  });
};

export const getTaskByIdHandler = async (_req: Request, res: Response): Promise<void> => {
  const { params } = getValidated<TaskIdParamValidated>(res);
  const task = await getTaskById(params.id);

  res.status(200).json({
    success: true,
    data: task,
  });
};

export const updateTaskHandler = async (_req: Request, res: Response): Promise<void> => {
  const { params, body } = getValidated<UpdateTaskValidated>(res);
  const task = await updateTask(params.id, body);

  res.status(200).json({
    success: true,
    data: task,
  });
};

export const deleteTaskHandler = async (_req: Request, res: Response): Promise<void> => {
  const { params } = getValidated<TaskIdParamValidated>(res);
  const deletedTask = await deleteTask(params.id);

  res.status(200).json({
    success: true,
    message: "Task deleted successfully",
    data: deletedTask,
  });
};

