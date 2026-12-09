import { ObjectId } from "mongoose";

export interface IGroup {
  name: string;
  roomId: string;
  members: (string | ObjectId)[];
  admins: (string | ObjectId)[];
  createdBy: string | ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}
