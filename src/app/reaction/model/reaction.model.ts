import { model, Schema, Types } from "mongoose";
import { IReaction } from "../interface/reaction.interface";

const schema = new Schema<IReaction>(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true },
    targetId: { type: Types.ObjectId, required: true },
    targetModel: {
      type: String,
      enum: ["Post", "Comment"],
      required: true,
    },
    type: {
      type: String,
      enum: ["Like"],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

schema.index({ userId: 1, targetId: 1, targetModel: 1 }, { unique: true });
schema.index({ targetId: 1, targetModel: 1, type: 1 });

const Reaction = model<IReaction>("Reaction", schema);
export default Reaction;
