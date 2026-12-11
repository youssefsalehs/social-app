import { Types } from "mongoose";
import { z } from "zod";
const objectIdOrString = z.union([
  z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId"),
  z.instanceof(Types.ObjectId),
]);
export const CreateGroupDto = z.object({
  name: z.string("name is required").min(6),
  members: z.array(objectIdOrString).optional(),
  admins: z.array(objectIdOrString).optional(),
});
export const UpdateGroupNameDto = z.object({
  name: z
    .string("name is required")
    .min(6, "min length must be of 6 characters"),
});
