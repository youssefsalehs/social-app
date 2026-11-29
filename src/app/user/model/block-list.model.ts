import { model, Schema, Types } from "mongoose";
import { IBlockList } from "../interface/block.interface";
import { IFriendList } from "./../interface/friend-list.interface";

const blockListSchema = new Schema<IBlockList>(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    blockedUserId: { type: Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: {
      createdAt: true,
    },
  },
);

const BlockList = model<IBlockList>("BlockList", blockListSchema);
export default BlockList;
