import { Types } from "mongoose";

export const NOTIFICATION_TYPES = [
  "reaction",
  "comment",
  "follow",
  "mention",
  "system",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
export enum OnModel {
  User = "User",
  Comment = "Comment",
  FriendRequest = "FriendRequest",
  Reaction = "Reaction",
}
export interface INotification {
  recipientId: Types.ObjectId;
  senderId: Types.ObjectId;
  type: NotificationType;
  targetId: Types.ObjectId;
  isRead: boolean;
  onModel: OnModel;
}
