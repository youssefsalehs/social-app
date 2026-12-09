import { model, Schema, Types } from "mongoose";
import { IGroup } from "../interface/group.interface";

const schema = new Schema<IGroup>(
  {
    name: { type: String, required: true },
    roomId: { type: String, required: true },
    members: [{ type: Types.ObjectId, ref: "User" }],
    admins: [{ type: Types.ObjectId, ref: "User" }],
    createdBy: { type: Types.ObjectId, ref: "User", required: true },
  },
  {
    timestamps: true,
  },
);

const Group = model<IGroup>("Group", schema);
export default Group;
