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
import { PaginatedRequests, PaginateDto } from "../dto/request.dto";
import { IFriendRequest } from "../interface/request.interface";
@injectable()
export class RequestService {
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
  private async paginate(
    filter: Record<string, unknown>,
    { page = 1, limit = 10 }: PaginateDto,
  ): Promise<PaginatedRequests<IFriendRequest>> {
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Number(limit) || 10);
    const { requests, total } = await this.requestRepository.findPaginated(
      filter,
      page,
      limit,
    );
    return {
      requests,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / limit),
    };
  }

  createRequest = async (senderId: string, receiverId: string) => {
    const key = `${this.friendsKey}:${senderId}`;
    if (senderId == receiverId) {
      throw new AppError("You can't friend yourself", 400);
    }
    await this.findActiveUserOrThrow(receiverId);
    const isFriend = await this.cacheProvider.sIsMember(key, receiverId);
    if (isFriend) {
      throw new AppError("Already friends", 400);
    }
    const isBlocked = await this.blockListRepository.getOne({
      $or: [
        { userId: senderId, blockedUserId: receiverId },
        { userId: receiverId, blockedUserId: senderId },
      ],
    });
    if (isBlocked) {
      throw new AppError("Action not permitted", 403);
    }

    const isExisting = await this.requestRepository.getOne({
      $or: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId },
      ],
    });
    if (isExisting) {
      throw new AppError("There's an already pending Request", 409);
    }

    await this.requestRepository.create({
      senderId,
      receiverId,
    });
  };

  acceptRequest = async (userId: string, requestId: string) => {
    const friendRequest = await this.requestRepository.getOne({
      _id: requestId,
    });
    if (!friendRequest) throw new AppError("Request not found.", 404);
    if (userId !== friendRequest.receiverId.toString()) {
      throw new AppError("unnauthorized to do this action", 403);
    }
    await this.findActiveUserOrThrow(friendRequest.senderId);
    await this.requestRepository.delete({ _id: requestId });

    await this.friendListRepository.create({
      userId: userId,
      friendId: friendRequest.senderId,
    });
    const key1 = `${this.friendsKey}:${userId}`;
    const key2 = `${this.friendsKey}:${friendRequest.senderId.toString()}`;
    await this.cacheProvider.sAdd(key1, friendRequest.senderId.toString());
    await this.cacheProvider.sAdd(key2, userId);
  };

  declineRequest = async (userId: string, requestId: string) => {
    const friendRequest = await this.requestRepository.getOne({
      _id: requestId,
    });
    if (!friendRequest) throw new AppError("Request not found.", 404);

    if (userId !== friendRequest.receiverId.toString()) {
      throw new AppError("unnauthorized to do this action", 403);
    }
    await this.findActiveUserOrThrow(friendRequest.senderId);
    await this.requestRepository.delete({ _id: requestId });
  };

  getPendingRequests = async (userId: string, query: PaginateDto) => {
    const { requests, total, page, limit, totalPages } = await this.paginate(
      {
        receiverId: userId,
      },
      query,
    );
    const metaData = {
      total,
      page,
      limit,
      totalPages,
    };
    return { requests, metaData };
  };
}
