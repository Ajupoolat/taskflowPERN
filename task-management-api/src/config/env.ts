import dotenv from "dotenv";

dotenv.config();

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

const parsedPort = Number(process.env["PORT"] ?? 5000);

export const env = {
  NODE_ENV: process.env["NODE_ENV"] ?? "development",
  PORT: Number.isNaN(parsedPort) ? 5000 : parsedPort,
  DATABASE_URL: getRequiredEnv("DATABASE_URL"),
} as const;

