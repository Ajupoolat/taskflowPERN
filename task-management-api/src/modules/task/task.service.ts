import { notFoundError } from "../../utils/app-error.js";
import {
  createTaskRecord,
  deleteTaskRecordById,
  findAllTaskRecords,
  findTaskRecordById,
  updateTaskRecordById,
  type CreateTaskInput,
  type TaskFilterInput,
  type UpdateTaskInput,
} from "./task.repository.js";

export const createTask = (input: CreateTaskInput) => createTaskRecord(input);

export const getAllTasks = (filters?: TaskFilterInput) => findAllTaskRecords(filters);

export const getTaskById = async (id: number) => {
  const task = await findTaskRecordById(id);
  if (!task) {
    throw notFoundError(`Task with ID ${id} not found`);
  }

  return task;
};

export const updateTask = async (id: number, input: UpdateTaskInput) => {
  await getTaskById(id);
  return updateTaskRecordById(id, input);
};

export const deleteTask = async (id: number) => {
  await getTaskById(id);
  return deleteTaskRecordById(id);
};
