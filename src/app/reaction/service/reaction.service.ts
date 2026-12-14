import { Types } from "mongoose";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { PostRepository } from "../../post/repository/post.repository";
import { CommentRepository } from "../../comment/repository/comment.repository";
import * as postErrors from "../../post/errors";
import * as commentErrors from "../../comment/errors";
import { NotificationService } from "../../notification/service/notification.service";
import { OnModel } from "../../notification/interface/notification.interface";
import { CreateReactionDto } from "../dto/reaction.dto";
import { ReactionRepository } from "../repository/reaction.repository";

type ReactionAction = "added" | "removed" | "updated";

@injectable()
export class ReactionService {
  constructor(
    @inject(TOKENS.ReactionRepository)
    private readonly reactionRepository: ReactionRepository,
    @inject(TOKENS.PostRepository)
    private readonly postRepository: PostRepository,
    @inject(TOKENS.CommentRepository)
    private readonly commentRepository: CommentRepository,
    @inject(TOKENS.NotificationService)
    private readonly notificationService: NotificationService,
  ) {}

  private assertTargetExists = async (
    targetId: string,
    targetModel: "Post" | "Comment",
  ) => {
    if (targetModel === "Post") {
      const post = await this.postRepository.getOne({
        _id: new Types.ObjectId(targetId),
        isDeleted: false,
      });
      if (!post) {
        throw postErrors.postNotFound;
      }
      return post;
    }
    const comment = await this.commentRepository.getOne({
      _id: new Types.ObjectId(targetId),
    });
    if (!comment) {
      throw commentErrors.commentNotFound;
    }
    return comment;
  };

  private incrementCounter = async (
    targetId: string,
    targetModel: "Post" | "Comment",
    by: number,
  ) => {
    if (targetModel === "Post") {
      await this.postRepository.incrementCounter(
        new Types.ObjectId(targetId),
        "reactionsCount",
        by,
      );
    } else {
      await this.commentRepository.incrementCounter(
        targetId,
        "reactionsCount",
        by,
      );
    }
  };

  private notify = async (
    recipientId: Types.ObjectId,
    senderId: string,
    targetId: Types.ObjectId,
  ) => {
    await this.notificationService.createNotification({
      recipientId,
      senderId: new Types.ObjectId(senderId),
      type: "reaction",
      targetId,
      onModel: OnModel.Reaction,
    });
  };

  react = async (
    dto: CreateReactionDto,
    userId: string,
  ): Promise<{ action: ReactionAction; reaction: any | null }> => {
    const target = await this.assertTargetExists(
      dto.targetId,
      dto.targetModel,
    );
    const ownerId = (target as { userId: Types.ObjectId }).userId;

    const existing = await this.reactionRepository.findByUserAndTarget(
      userId,
      dto.targetId,
      dto.targetModel,
    );

    if (existing) {
      if (existing.type === dto.type) {
        await this.reactionRepository.delete({ _id: existing._id });
        await this.incrementCounter(dto.targetId, dto.targetModel, -1);
        return { action: "removed", reaction: null };
      }
      const updated = await this.reactionRepository.update(
        { _id: existing._id },
        { type: dto.type },
        { returnDocument: "after" },
      );
      return { action: "updated", reaction: updated };
    }

    const reaction = await this.reactionRepository.create({
      userId: new Types.ObjectId(userId),
      targetId: new Types.ObjectId(dto.targetId),
      targetModel: dto.targetModel,
      type: dto.type,
    });
    if (!reaction) {
      throw new Error("failed to create reaction");
    }
    await this.incrementCounter(dto.targetId, dto.targetModel, 1);

    if (ownerId.toString() !== userId) {
      await this.notify(ownerId, userId, reaction._id);
    }

    return { action: "added", reaction };
  };

  getReactions = async (
    targetId: string,
    targetModel: "Post" | "Comment",
    viewerId?: string,
  ) => {
    await this.assertTargetExists(targetId, targetModel);
    const counts = await this.reactionRepository.getReactionSummary(
      targetId,
      targetModel,
    );
    let viewerReaction = null;
    if (viewerId) {
      viewerReaction = await this.reactionRepository.findByUserAndTarget(
        viewerId,
        targetId,
        targetModel,
      );
    }
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    return { counts, total, viewerReaction };
  };
}
