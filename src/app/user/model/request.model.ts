import { model, Schema, Types } from "mongoose";
import { IFriendRequest } from "../interface/request.interface";

const requestSchema = new Schema<IFriendRequest>(
  {
    senderId: { type: Types.ObjectId, ref: "User", required: true },
    receiverId: { type: Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: {
      createdAt: true,
    },
  },
);

const FriendRequest = model<IFriendRequest>("FriendRequest", requestSchema);
export default FriendRequest;
