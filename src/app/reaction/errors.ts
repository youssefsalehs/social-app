import { AppError } from "../../pkg/error/error";

export const reactionNotFound = new AppError("reaction not found", 404);
