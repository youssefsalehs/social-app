import { Router } from "express";
import { guard } from "../../lib/auth/guard";
import container from "../../lib/di/container";
import { TOKENS } from "../../lib/di/tokens";
import { NotificationController } from "./controller/notification.controller";

const notificationController = container.resolve<NotificationController>(
  TOKENS.NotificationController,
);
const notificationRouter = Router();

notificationRouter.get("/", guard, notificationController.getNotifications);
notificationRouter.get(
  "/unread-count",
  guard,
  notificationController.getUnreadCount,
);
notificationRouter.patch("/:id/read", guard, notificationController.markAsRead);
notificationRouter.patch(
  "/read-all",
  guard,
  notificationController.markAllAsRead,
);
notificationRouter.delete("/:id", guard, notificationController.deleteNotification);

export { notificationRouter };
