import { HydratedDocument, Types } from "mongoose";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { ICacheProvider } from "../../../pkg/cache/cache.interface";
import { AppError } from "../../../pkg/error/error";
import * as userErrors from "../errors";
import { IFriendList } from "../interface/friend-list.interface";
import { FriendListRepository } from "../repository/friend-list.repo";
import { RequestRepository } from "../repository/request.repo";
import { UserRepository } from "./../repository/user.repo";
import { IUser } from "../interface/user.interface";
import {
  PaginatedData,
  PaginateDto,
} from "../../../lib/interface/pagination.interface";
@injectable()
export class FriendListService {
  private readonly friendsKey = "friends";
  constructor(
    @inject(TOKENS.UserRepository)
    private readonly userRepository: UserRepository,
    @inject(TOKENS.CacheProvider)
    private readonly cacheProvider: ICacheProvider,
    @inject(TOKENS.RequestRepository)
    private requestRepository: RequestRepository,
    @inject(TOKENS.FriendListRepository)
    private friendListRepository: FriendListRepository,
  ) {}
  private async paginate(
    filter: Record<string, unknown>,
    { page = 1, limit = 10 }: PaginateDto,
  ): Promise<PaginatedData<IFriendList>> {
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Number(limit) || 10);
    const { friends: data, total } =
      await this.friendListRepository.findPaginated(filter, page, limit);
    return {
      data,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / limit),
    };
  }
  private async findActiveUserOrThrow(userId: Types.ObjectId | string) {
    const user = await this.userRepository.getOne({
      _id: new Types.ObjectId(userId),
      isDeleted: false,
    });

    if (!user) {
      throw userErrors.userNotFound;
    }

    return user;
  }
  // get friends for frontend
  getFriendsList = async (userId: string, query: PaginateDto) => {
    const {
      data: rawFriends,
      total,
      page,
      limit,
      totalPages,
    } = await this.paginate(
      {
        $or: [{ userId: userId }, { friendId: userId }],
      },
      query,
    );

    const friends = rawFriends.map((friend) => {
      if (
        (friend.friendId as HydratedDocument<IUser>)._id.toString() === userId
      ) {
        const { friendId, ...rest } = friend;

        return { ...rest, userId: undefined, friend: rest.userId };
      }
      if (
        (friend.userId as HydratedDocument<IUser>)._id.toString() === userId
      ) {
        const { userId, ...rest } = friend;

        return { ...rest, friendId: undefined, friend: rest.friendId };
      }
    });

    const metaData = {
      total,
      page,
      limit,
      totalPages,
    };
    return { friends, metaData };
  };

  unfriendUser = async (userId: string, friendId: string) => {
    if (userId == friendId) {
      throw new AppError("You aren't autthorized to do this action", 403);
    }
    await this.findActiveUserOrThrow(friendId);
    const isExisting = await this.friendListRepository.getOne({
      $or: [
        {
          userId,
          friendId,
        },
        { userId: friendId, friendId: userId },
      ],
    });
    if (!isExisting) {
      throw new AppError("you both aren't friends", 404);
    }
    await this.friendListRepository.delete({
      _id: isExisting._id,
    });
    const key1 = `${this.friendsKey}:${userId}`;
    const key2 = `${this.friendsKey}:${friendId}`;
    await this.cacheProvider.sRem(key1, friendId);
    await this.cacheProvider.sRem(key2, userId);
  };

  getFriends = async (userId: string) => {
    const rawFriends = await this.friendListRepository.getMany(
      {
        $or: [{ userId: userId }, { friendId: userId }],
      },
      {
        lean: true,
        populate: [
          { path: "userId", select: "username profilePicture" },
          { path: "friendId", select: "username profilePicture" },
        ],
      },
    );

    const friends = rawFriends.map((friend) => {
      if (
        (friend.friendId as HydratedDocument<IUser>)._id.toString() === userId
      ) {
        const { friendId, ...rest } = friend;

        return { ...rest, userId: undefined, friend: rest.userId };
      }
      if (
        (friend.userId as HydratedDocument<IUser>)._id.toString() === userId
      ) {
        const { userId, ...rest } = friend;

        return { ...rest, friendId: undefined, friend: rest.friendId };
      }
    });
    return friends;
  };
}
