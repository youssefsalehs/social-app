import { HydratedDocument, Types } from "mongoose";
import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IReaction, ReactionType } from "../interface/reaction.interface";
import Reaction from "../model/reaction.model";

export type ReactionDocument = HydratedDocument<IReaction>;

@injectable()
export class ReactionRepository extends AbstractRepository<IReaction> {
  constructor() {
    super(Reaction);
  }

  async findByUserAndTarget(
    userId: string,
    targetId: string,
    targetModel: "Post" | "Comment",
  ): Promise<ReactionDocument | null> {
    return this.getOne({
      userId: new Types.ObjectId(userId),
      targetId: new Types.ObjectId(targetId),
      targetModel,
    });
  }

  async countByTargetAndType(
    targetId: string,
    targetModel: "Post" | "Comment",
    type: ReactionType,
  ): Promise<number> {
    return this.count({
      targetId: new Types.ObjectId(targetId),
      targetModel,
      type,
    });
  }

  async getReactionSummary(
    targetId: string,
    targetModel: "Post" | "Comment",
  ): Promise<Record<string, number>> {
    const rows = await Reaction.aggregate([
      {
        $match: {
          targetId: new Types.ObjectId(targetId),
          targetModel,
        },
      },
      {
        $group: { _id: "$type", count: { $sum: 1 } },
      },
    ]);
    const summary: Record<string, number> = {};
    for (const row of rows) {
      summary[row._id as string] = row.count;
    }
    return summary;
  }
}
