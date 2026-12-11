import cors from "cors";
import express from "express";
import globalErrorHandler from "./pkg/error/globalErrorHandler";
import router from "./route";
import "./lib/db/connection";
import cookieParser from "cookie-parser";
import path from "node:path";

export default function createApp() {
  const app = express();
  app.use(cookieParser());
  app.use(express.static(path.join(__dirname, "..", "public"))); // FE pages

  app.use(cors({ origin: ["http://localhost:5000"], credentials: true }));
  app.use(express.json());
  app.use("/api/v1", router);

  app.use(globalErrorHandler);
  return app;
}
