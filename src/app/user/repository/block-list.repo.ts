import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository.js";
import { IBlockList } from "../interface/block.interface.js";
import BlockList from "../model/block-list.model.js";
import { QueryFilter } from "mongoose";
const userPopulate = [
  { path: "userId", select: "username profilePicture" },
  { path: "blockedUserId", select: "username profilePicture" },
];
@injectable()
export class BlockListRepository extends AbstractRepository<IBlockList> {
  constructor() {
    super(BlockList);
  }
  async findPaginated(
    filter: QueryFilter<IBlockList>,
    page: number,
    limit: number,
    newestFirst: boolean = true,
  ) {
    const [blocks, total] = await Promise.all([
      this.getMany(filter, {
        skip: (page - 1) * limit,
        limit,
        sort: { createdAt: newestFirst ? -1 : 1 },
        populate: userPopulate,
      }),
      BlockList.countDocuments(filter),
    ]);
    return { blocks, total };
  }
}
