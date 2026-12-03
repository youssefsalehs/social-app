import { HydratedDocument, QueryFilter, Types } from "mongoose";
import { inject, injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository.js";
import { TOKENS } from "../../../lib/di/tokens.js";
import { IUser } from "../interface/user.interface.js";
import User, { type UserDocument } from "../model/user.model";
import { BlockListRepository } from "./block-list.repo.js";
import { FriendListRepository } from "./friend-list.repo.js";
import { RequestRepository } from "./request.repo.js";
export type UserCounter = "followersCount" | "followingCount";

@injectable()
export class UserRepository extends AbstractRepository<IUser> {
  constructor(
    @inject(TOKENS.BlockListRepository)
    private readonly blockListRepository: BlockListRepository,
    @inject(TOKENS.FriendListRepository)
    private readonly friendListRepository: FriendListRepository,
    @inject(TOKENS.RequestRepository)
    private readonly requestRepository: RequestRepository,
  ) {
    super(User);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return User.findOne({ email });
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return User.findOne({
      username: username.toLowerCase(),
      isDeleted: false,
    }).select("-password -__v");
  }

  async excludedUserIdsSearch(userId: string): Promise<Types.ObjectId[]> {
    const userObjectId = new Types.ObjectId(userId);
    const excludedIds: Types.ObjectId[] = [userObjectId];

    const [deactivatedUsers, blockedDocs] = await Promise.all([
      this.getMany({ _id: { $ne: userObjectId }, isDeleted: true }),
      this.blockListRepository.getMany({
        $or: [{ userId: userObjectId }, { blockedUserId: userObjectId }],
      }),
    ]);

    deactivatedUsers.forEach((user) => {
      if (user?._id) excludedIds.push(user._id as Types.ObjectId);
    });

    blockedDocs.forEach((doc) => {
      if (doc.userId.toString() === userId) {
        excludedIds.push(doc.blockedUserId as Types.ObjectId);
      } else {
        excludedIds.push(doc.userId as Types.ObjectId);
      }
    });

    return excludedIds;
  }
  async exludedUserIdsSuggest(userId: string): Promise<Types.ObjectId[]> {
    const userObjectId = new Types.ObjectId(userId);
    const excludedIds: Types.ObjectId[] = [userObjectId];

    const [deactivatedUsers, blockedDocs, friendsDocs, requestDocs] =
      await Promise.all([
        this.getMany({ _id: { $ne: userObjectId }, isDeleted: true }),
        this.blockListRepository.getMany({
          $or: [{ userId: userObjectId }, { blockedUserId: userObjectId }],
        }),
        this.friendListRepository.getMany({
          $or: [{ userId: userObjectId }, { friendId: userObjectId }],
        }),
        this.requestRepository.getMany({ senderId: userId }),
      ]);

    deactivatedUsers.forEach((user) => {
      if (user?._id) excludedIds.push(user._id as Types.ObjectId);
    });

    blockedDocs.forEach((doc) => {
      if (doc.userId.toString() === userId) {
        excludedIds.push(doc.blockedUserId as Types.ObjectId);
      } else {
        excludedIds.push(doc.userId as Types.ObjectId);
      }
    });
    requestDocs.forEach((doc) =>
      excludedIds.push(doc?.receiverId as Types.ObjectId),
    );

    friendsDocs.forEach((doc) => {
      if (doc.userId.toString() === userId) {
        excludedIds.push(doc.friendId as Types.ObjectId);
      } else {
        excludedIds.push(doc.userId as Types.ObjectId);
      }
    });
    return excludedIds;
  }

  async findPaginated(
    filter: QueryFilter<IUser>,
    page: number,
    limit: number,
    newestFirst: boolean = true,
    excludedIds: Types.ObjectId[] = [],
  ) {
    const combinedFilter: QueryFilter<IUser> =
      excludedIds.length > 0
        ? {
            $and: [filter, { _id: { $nin: excludedIds } }],
          }
        : filter;
    const [users, total] = await Promise.all([
      this.getMany(combinedFilter, {
        skip: (page - 1) * limit,
        limit,
        sort: { createdAt: newestFirst ? -1 : 1 },
        select: "_id username profilePicture",
      }),
      User.countDocuments(combinedFilter),
    ]);
    return { users, total };
  }
}
