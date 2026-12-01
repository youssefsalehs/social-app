import { Types } from "mongoose";

export const NOTIFICATION_TYPES = [
  "like",
  "comment",
  "follow",
  "mention",
  "system",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export interface INotification {
  recipientId: Types.ObjectId;
  senderId: Types.ObjectId;
  type: NotificationType;
  targetId: Types.ObjectId;
  isRead: boolean;
}
