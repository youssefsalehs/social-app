import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository.js";
import { IFriendRequest } from "../interface/request.interface.js";
import FriendRequest from "../model/request.model.js";
import { QueryFilter } from "mongoose";
const userPopulate = [
  { path: "senderId", select: "username profilePicture" },
  { path: "receiverId", select: "username profilePicture" },
];
@injectable()
export class RequestRepository extends AbstractRepository<IFriendRequest> {
  constructor() {
    super(FriendRequest);
  }
  async findPaginated(
    filter: QueryFilter<IFriendRequest>,
    page: number,
    limit: number,
    newestFirst: boolean = true,
  ) {
    const [requests, total] = await Promise.all([
      this.getMany(filter, {
        skip: (page - 1) * limit,
        limit,
        sort: { createdAt: newestFirst ? -1 : 1 },
        populate: userPopulate,
      }),
      FriendRequest.countDocuments(filter),
    ]);
    return { requests, total };
  }
}
