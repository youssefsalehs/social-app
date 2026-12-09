import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository.js";
import { IFriendList } from "../interface/friend-list.interface.js";
import FriendList from "../model/friend-list.model.js";
import { QueryFilter } from "mongoose";
const userPopulate = [
  { path: "userId", select: "username profilePicture" },
  { path: "friendId", select: "username profilePicture" },
];
@injectable()
export class FriendListRepository extends AbstractRepository<IFriendList> {
  constructor() {
    super(FriendList);
  }
  async findPaginated(
    filter: QueryFilter<IFriendList>,
    page: number,
    limit: number,
    newestFirst: boolean = true,
  ) {
    const [friends, total] = await Promise.all([
      this.getMany(filter, {
        skip: (page - 1) * limit,
        limit,
        sort: { createdAt: newestFirst ? -1 : 1 },
        populate: userPopulate,
        lean: true,
      }),
      FriendList.countDocuments(filter),
    ]);
    return { friends, total };
  }
}
