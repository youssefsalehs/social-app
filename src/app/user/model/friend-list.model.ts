import { model, Schema, Types } from "mongoose";
import { IFriendList } from "./../interface/friend-list.interface";

const friendListSchema = new Schema<IFriendList>(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    friendId: { type: Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: {
      createdAt: true,
    },
  },
);

const FriendList = model<IFriendList>("FriendList", friendListSchema);
export default FriendList;
