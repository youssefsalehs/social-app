import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { NotificationService } from "../service/notification.service";
import { PaginateDto } from "../../../lib/interface/pagination.interface";

@injectable()
export class NotificationController {
  constructor(
    @inject(TOKENS.NotificationService)
    private readonly notificationService: NotificationService,
  ) {}

  getNotifications = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { data, metaData } =
        await this.notificationService.getUserNotifications(
          req.user!.id,
          req.query as unknown as PaginateDto,
        );
      return res.status(200).json({
        success: true,
        data,
        metaData,
      });
    } catch (err) {
      return next(err);
    }
  };

  getUnreadCount = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const count = await this.notificationService.getUnreadCount(req.user!.id);
      return res.status(200).json({ success: true, data: { count } });
    } catch (err) {
      return next(err);
    }
  };

  markAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const notification = await this.notificationService.markAsRead(
        req.params.id as string,
        req.user!.id,
      );
      return res.status(200).json({ success: true, data: notification });
    } catch (err) {
      return next(err);
    }
  };

  markAllAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      await this.notificationService.markAllAsRead(req.user!.id);
      return res.status(200).json({
        success: true,
        message: "All notifications marked as read",
      });
    } catch (err) {
      return next(err);
    }
  };

  deleteNotification = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      await this.notificationService.deleteNotification(
        req.params.id as string,
        req.user!.id,
      );
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  };
}
