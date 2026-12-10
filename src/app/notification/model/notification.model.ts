import { HydratedDocument, model, Schema, Types } from "mongoose";
import {
  INotification,
  NOTIFICATION_TYPES,
  OnModel,
} from "../interface/notification.interface";

export type NotificationDocument = HydratedDocument<INotification>;

const schema = new Schema<INotification>(
  {
    recipientId: { type: Types.ObjectId, ref: "User", required: true },
    senderId: { type: Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    targetId: { type: Types.ObjectId, refPath: "onModel", required: true },
    isRead: { type: Boolean, default: false },
    onModel: { type: String, required: true, enum: OnModel },
  },
  {
    timestamps: {
      createdAt: true,
    },
  },
);

schema.index({ recipientId: 1, createdAt: -1 });
schema.index({ recipientId: 1, isRead: 1, createdAt: -1 });

const Notification = model<INotification>("Notification", schema);
export default Notification;
