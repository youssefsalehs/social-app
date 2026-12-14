import { Types } from "mongoose";

export type ReactionType = "Like" | "Love" | "Care" | "Angry";
export type ReactionTargetModel = "Post" | "Comment";

export interface IReaction {
  userId: Types.ObjectId;
  targetId: Types.ObjectId;
  targetModel: ReactionTargetModel;
  type: ReactionType;
}
