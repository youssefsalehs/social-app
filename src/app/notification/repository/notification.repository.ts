import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { INotification } from "../interface/notification.interface";
import Notification from "../model/notification.model";
import { HydratedDocument, QueryFilter } from "mongoose";

@injectable()
export class NotificationRepository extends AbstractRepository<INotification> {
  constructor() {
    super(Notification);
  }
  async findPaginated(
    filter: QueryFilter<INotification>,
    page: number,
    limit: number,
  ): Promise<{
    notifications: HydratedDocument<INotification>[];
    total: number;
  }> {
    const [notifications, total] = await Promise.all([
      this.getMany(filter, {
        skip: (page - 1) * limit,
        limit,
        sort: { createdAt: -1 },
        populate: [
          { path: "senderId", select: "_id username profilePicture" },
          { path: "targetId" },
        ],
      }),
      Notification.countDocuments(filter),
    ]);
    return { notifications, total };
  }
}
