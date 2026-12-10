import { AppError } from "../../pkg/error/error";

export const notificationNotFound = new AppError("notification not found", 404);
export const notificationNotAuthorized = new AppError(
  "not authorized to access this notification",
  403,
);
