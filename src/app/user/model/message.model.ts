import { model, Schema, Types } from "mongoose";
import { IMessage, OnModel } from "../interface/message.interface";

const schema = new Schema<IMessage>(
  {
    from: { type: Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true },
    to: { type: Types.ObjectId, refPath: "onModel", required: true },
    onModel: { type: String, required: true, enum: OnModel },
  },
  {
    timestamps: true,
  },
);

const Message = model<IMessage>("Message", schema);
export default Message;
