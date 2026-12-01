import cors from "cors";
import express, { type Express, type Request, type Response } from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";
import taskRouter from "./modules/task/task.routes.js";

const app: Express = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    message: "Task Management API is running",
  });
});

app.use("/api/tasks", taskRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

