import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { INotification } from "../interface/notification.interface";
import Notification from "../model/notification.model";

@injectable()
export class NotificationRepository extends AbstractRepository<INotification> {
  constructor() {
    super(Notification);
  }
}
