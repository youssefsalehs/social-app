import { Types } from "mongoose";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { ICacheProvider } from "../../../pkg/cache/cache.interface";
import { AppError } from "../../../pkg/error/error";
import * as userErrors from "../errors";
import { BlockListRepository } from "../repository/block-list.repo";
import { FriendListRepository } from "../repository/friend-list.repo";
import { RequestRepository } from "../repository/request.repo";
import { UserRepository } from "./../repository/user.repo";
import { IBlockList } from "../interface/block.interface";
import {
  PaginatedData,
  PaginateDto,
} from "../../../lib/interface/pagination.interface";
@injectable()
export class BlockListService {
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
    @inject(TOKENS.BlockListRepository)
    private blockListRepository: BlockListRepository,
  ) {}
  private async paginate(
    filter: Record<string, unknown>,
    { page = 1, limit = 10 }: PaginateDto,
  ): Promise<PaginatedData<IBlockList>> {
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Number(limit) || 10);
    const { blocks:data, total } = await this.blockListRepository.findPaginated(
      filter,
      page,
      limit,
    );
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
      _id: userId,
      isDeleted: false,
    });

    if (!user) {
      throw userErrors.userNotFound;
    }

    return user;
  }
  blockUser = async (userId: string, blockedUserId: string) => {
    const key = `${this.friendsKey}:${userId}`;
    if (userId == blockedUserId) {
      throw new AppError("You can't block yourself", 400);
    }
    await this.findActiveUserOrThrow(blockedUserId);
    const isFriend = await this.cacheProvider.sIsMember(key, blockedUserId);

    if (isFriend) {
      await this.friendListRepository.delete({
        $or: [
          { userId, friendId: blockedUserId },
          { userId: blockedUserId, friendId: userId },
        ],
      });
      const key1 = `${this.friendsKey}:${userId}`;
      const key2 = `${this.friendsKey}:${blockedUserId}`;
      await this.cacheProvider.sRem(key1, blockedUserId);
      await this.cacheProvider.sRem(key2, userId);
    }
    const isExisting = await this.blockListRepository.getOne({
      $or: [
        { userId, blockedUserId },
        { userId: blockedUserId, blockedUserId: userId },
      ],
    });
    if (isExisting) {
      throw new AppError("there's a block already exists", 409);
    }

    const friendRequest = await this.requestRepository.getOne({
      $or: [
        { senderId: userId, receiverId: blockedUserId },
        { senderId: blockedUserId, receiverId: userId },
      ],
    });
    if (friendRequest) {
      this.requestRepository.delete({
        $or: [
          { senderId: userId, receiverId: blockedUserId },
          { senderId: blockedUserId, receiverId: userId },
        ],
      });
    }

    await this.blockListRepository.create({
      userId,
      blockedUserId,
    });
  };
  unblockUser = async (userId: string, blockedUserId: string) => {
    if (userId == blockedUserId) {
      throw new AppError("You aren't authorized to do this action", 403);
    }
    await this.findActiveUserOrThrow(blockedUserId);

    const isExisting = await this.blockListRepository.getOne({
      userId,
      blockedUserId,
    });
    if (!isExisting) {
      throw new AppError("block isn't found", 404);
    }

    await this.blockListRepository.delete({
      userId,
      blockedUserId,
    });
  };
  getBlockList = async (userId: string, query: PaginateDto) => {
    const { data, total, page, limit, totalPages } = await this.paginate(
      {
        userId,
      },
      query,
    );
    const metaData = {
      total,
      page,
      limit,
      totalPages,
    };
    return {data, metaData };
  };
}
