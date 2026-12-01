import { Router } from "express";
import { validate } from "../../middleware/validate.middleware.js";
import {
  createTaskHandler,
  deleteTaskHandler,
  getAllTasksHandler,
  getTaskByIdHandler,
  updateTaskHandler,
} from "./task.controller.js";
import {
  createTaskSchema,
  getTasksQuerySchema,
  taskIdParamSchema,
  updateTaskSchema,
} from "./task.validation.js";

const taskRouter = Router();

taskRouter.post("/", validate(createTaskSchema), createTaskHandler);
taskRouter.get("/", validate(getTasksQuerySchema), getAllTasksHandler);
taskRouter.get("/:id", validate(taskIdParamSchema), getTaskByIdHandler);
taskRouter.patch("/:id", validate(updateTaskSchema), updateTaskHandler);
taskRouter.delete("/:id", validate(taskIdParamSchema), deleteTaskHandler);

export default taskRouter;

