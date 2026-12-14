import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { CreateReactionDto } from "../dto/reaction.dto";
import { ReactionService } from "../service/reaction.service";

@injectable()
export class ReactionController {
  constructor(
    @inject(TOKENS.ReactionService)
    private readonly reactionService: ReactionService,
  ) {}

  react = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.reactionService.react(
        req.body as CreateReactionDto,
        req.user!.id,
      );
      const messages = {
        added: "reaction added successfully",
        removed: "reaction removed successfully",
        updated: "reaction updated successfully",
      };
      return res.status(200).json({
        success: true,
        message: messages[result.action],
        data: result,
      });
    } catch (err) {
      return next(err);
    }
  };

  getReactionsForPost = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.reactionService.getReactions(
        req.params.postId as string,
        "Post",
        req.user?.id,
      );
      return res.status(200).json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  };

  getReactionsForComment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.reactionService.getReactions(
        req.params.commentId as string,
        "Comment",
        req.user?.id,
      );
      return res.status(200).json({ success: true, data });
    } catch (err) {
      return next(err);
    }
  };
}
