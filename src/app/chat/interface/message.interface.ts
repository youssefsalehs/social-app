import { ObjectId } from "mongoose";
export enum OnModel {
  User = "User",
  Group = "Group",
}
export interface IMessage {
  text: string;
  from: string | ObjectId;
  to: string | ObjectId;
  onModel: OnModel;
}
