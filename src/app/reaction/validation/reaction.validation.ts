import { Types } from "mongoose";
import z from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .refine((val) => Types.ObjectId.isValid(val), {
    message: "Invalid ObjectId",
  });

export const CreateReactionDto = z.object({
  targetId: objectIdSchema,
  targetModel: z.enum(["Post", "Comment"]),
  type: z.enum(["Like", "Love", "Care", "Angry"]),
});
