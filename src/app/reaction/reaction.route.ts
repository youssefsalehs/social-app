import { Router } from "express";
import { guard } from "../../lib/auth/guard";
import container from "../../lib/di/container";
import { TOKENS } from "../../lib/di/tokens";
import { validate } from "../../lib/validation/validate";
import { ReactionController } from "./controller/reaction.controller";
import { CreateReactionDto } from "./validation/reaction.validation";

const reactionController = container.resolve<ReactionController>(
  TOKENS.ReactionController,
);
const reactionRouter = Router();

reactionRouter.post(
  "/",
  guard,
  validate(CreateReactionDto),
  reactionController.react,
);

reactionRouter.get(
  "/post/:postId",
  guard,
  reactionController.getReactionsForPost,
);

reactionRouter.get(
  "/comment/:commentId",
  guard,
  reactionController.getReactionsForComment,
);

export { reactionRouter };
