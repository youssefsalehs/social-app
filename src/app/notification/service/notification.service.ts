import { Types } from "mongoose";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { PaginatedNotifications, PaginateDto } from "../dto/notification.dto";
import * as notificationErrors from "../error";
import {
  INotification,
  NOTIFICATION_TYPES,
  OnModel,
} from "../interface/notification.interface";
import { NotificationRepository } from "../repository/notification.repository";

type NotificationType = (typeof NOTIFICATION_TYPES)[number];

@injectable()
export class NotificationService {
  constructor(
    @inject(TOKENS.NotificationRepository)
    private readonly notificationRepository: NotificationRepository,
  ) {}
  private paginate = async (
    filter: Record<string, unknown>,
    { page = 1, limit = 10 }: PaginateDto,
  ): Promise<PaginatedNotifications<INotification>> => {
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Number(limit) || 10);
    const { notifications, total } =
      await this.notificationRepository.findPaginated(filter, page, limit);
    return {
      notifications,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / limit),
    };
  };

  createNotification = async (data: {
    recipientId: Types.ObjectId;
    senderId: Types.ObjectId;
    type: NotificationType;
    targetId: Types.ObjectId;
    onModel: OnModel;
  }) => {
    if (data.recipientId.toString() === data.senderId.toString()) {
      return null;
    }
    return this.notificationRepository.create(data);
  };

  getUserNotifications = async (
    userId: string,
    query: { page?: number; limit?: number },
  ) => {
    const { notifications, total, page, limit, totalPages } =
      await this.paginate({ recipientId: userId }, query);

    const metaData = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
    return {
      notifications,
      metaData,
    };
  };

  getUnreadCount = async (userId: string) => {
    return this.notificationRepository.count({
      recipientId: new Types.ObjectId(userId),
      isRead: false,
    });
  };

  markAsRead = async (notificationId: string, userId: string) => {
    const notification = await this.notificationRepository.update(
      {
        _id: new Types.ObjectId(notificationId),
        recipientId: new Types.ObjectId(userId),
      },
      { isRead: true },
      { returnDocument: "after" },
    );
    if (!notification) {
      throw notificationErrors.notificationNotFound;
    }
    return notification;
  };

  markAllAsRead = async (userId: string) => {
    return this.notificationRepository.updateMany(
      { recipientId: new Types.ObjectId(userId), isRead: false },
      { isRead: true },
    );
  };

  deleteNotification = async (notificationId: string, userId: string) => {
    const result = await this.notificationRepository.delete({
      _id: new Types.ObjectId(notificationId),
      recipientId: new Types.ObjectId(userId),
    });
    if (result.deletedCount === 0) {
      throw notificationErrors.notificationNotFound;
    }
  };

  deleteNotificationsByTarget = async (
    targetId: Types.ObjectId,
    onModel: OnModel,
  ) => {
    return this.notificationRepository.deleteMany({ targetId, onModel });
  };
}
