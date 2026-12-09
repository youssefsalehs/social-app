import { HydratedDocument, Types } from "mongoose";
import { IUser } from "./user.interface";

export interface IFriendList {
  userId: string | Types.ObjectId | HydratedDocument<IUser>;
  friendId: string | Types.ObjectId | HydratedDocument<IUser>;
  createdAt?: Date;
}
