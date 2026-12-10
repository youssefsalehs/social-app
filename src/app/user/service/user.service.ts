import { Types } from "mongoose";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { ICacheProvider } from "../../../pkg/cache/cache.interface";
import { ICloudProvider } from "../../../pkg/cloud/cloud.interface";
import { AppError } from "../../../pkg/error/error";
import { GetProfilesDto } from "../dto/user.dto";
import * as userErrors from "../errors";
import { IUser } from "../interface/user.interface";
import { UserRepository } from "./../repository/user.repo";
import { FriendListRepository } from "../repository/friend-list.repo";
import { RequestRepository } from "../repository/request.repo";
import { BlockListRepository } from "../repository/block-list.repo";
import { QueryFilter } from "mongoose";
import {
  PaginatedData,
  PaginateDto,
} from "../../../lib/interface/pagination.interface";

type FriendStatus = "friends" | "sent_request" | "received_request" | "none";

@injectable()
export class UserService {
  constructor(
    @inject(TOKENS.UserRepository)
    private readonly userRepository: UserRepository,
    @inject(TOKENS.S3CloudProvider)
    private readonly cloudProvider: ICloudProvider,
    @inject(TOKENS.CacheProvider)
    private readonly cacheProvider: ICacheProvider,
    @inject(TOKENS.FriendListRepository)
    private readonly friendListRepository: FriendListRepository,
    @inject(TOKENS.RequestRepository)
    private requestRepository: RequestRepository,
    @inject(TOKENS.BlockListRepository)
    private blockListRepository: BlockListRepository,
  ) {}
  private async paginate(
    filter: Record<string, unknown>,
    { page = 1, limit = 10 }: PaginateDto,
    newestFirst: boolean = false,
    excludedIds: Types.ObjectId[],
  ): Promise<PaginatedData<IUser>> {
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Number(limit) || 10);
    const { users: data, total } = await this.userRepository.findPaginated(
      filter,
      page,
      limit,
      newestFirst,
      excludedIds,
    );
    return {
      data,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / limit),
    };
  }
  getProfiles = async (filters: GetProfilesDto, viewerId: string) => {
    const filter: QueryFilter<IUser> = {};
    const query = filters?.q ?? "";
    filter._id = { $ne: viewerId };
    filter.$or = [
      { bio: { $regex: query, $options: "i" } },
      { username: { $regex: query, $options: "i" } },
      { email: { $regex: query, $options: "i" } },
    ];
    const excludedIds =
      await this.userRepository.excludedUserIdsSearch(viewerId);
    const { data, total, page, limit, totalPages } = await this.paginate(
      filter,
      { page: filters?.page ?? 1, limit: filters?.limit ?? 10 },
      false,
      excludedIds,
    );
    const metaData = {
      total,
      page,
      limit,
      totalPages,
    };
    return { data, metaData };
  };

  getSuggestions = async (viewerId: string, query: PaginateDto) => {
    const excludedIds =
      await this.userRepository.exludedUserIdsSuggest(viewerId);

    const { data, total, page, limit, totalPages } = await this.paginate(
      {},
      query,
      false,
      excludedIds,
    );
    const metaData = {
      total,
      page,
      limit,
      totalPages,
    };
    return { data, metaData };
  };

  toggleProfileVisibility = async (userId: string) => {
    const existingUser = await this.findActiveUserOrThrow(userId);
    const newIsPrivate = !existingUser.isPrivate;

    await this.userRepository.update(
      { _id: new Types.ObjectId(userId) },
      { isPrivate: newIsPrivate },
    );

    return newIsPrivate;
  };

  getMe = async (userId: string) => {
    const user = await this.findActiveUserOrThrow(userId);
    user.password = undefined;
    return user;
  };

  updateProfile = async (userId: string, dto: Partial<IUser>) => {
    const existingUser = await this.findActiveUserOrThrow(userId);

    if (dto.username && dto.username !== existingUser.username) {
      const usernameTaken = await this.userRepository.getOne({
        username: dto.username,
      });
      if (usernameTaken) {
        throw new AppError("Username is already taken", 409);
      }
    }
    if (dto.email && dto.email !== existingUser.email) {
      const emailTaken = await this.userRepository.getOne({
        email: dto.email,
      });
      if (emailTaken) {
        throw new AppError("email is already taken", 409);
      }
    }

    const updatedUser = await this.userRepository.update(
      { _id: new Types.ObjectId(userId) },
      dto,
      { returnDocument: "after" },
    );

    return updatedUser;
  };

  uploadProfilePicture = (file: Express.Multer.File, userId: string) =>
    this.uploadUserImage(file, userId, "profile-pictures", "profilePicture");

  getProfilePicPresignedUrl = async (
    file: Partial<Express.Multer.File>,
    userId: string,
  ) => {
    return await this.cloudProvider.generatePresignedUrl(
      file,
      `users/${userId}/profile-pictures`,
    );
  };
  getCoverPicPresignedUrl = async (
    file: Partial<Express.Multer.File>,
    userId: string,
  ) => {
    return await this.cloudProvider.generatePresignedUrl(
      file,
      `users/${userId}/cover-pictures`,
    );
  };
  uploadCoverPicture = (file: Express.Multer.File, userId: string) =>
    this.uploadUserImage(file, userId, "cover-pictures", "coverPicture");

  deleteProfilePicture = (userId: string) =>
    this.deleteUserMedia(userId, "profilePicture");

  deleteCoverPicture = (userId: string) =>
    this.deleteUserMedia(userId, "coverPicture");

  deactivate = async (userId: string) => {
    await this.findActiveUserOrThrow(userId);
    await this.cacheProvider.del(`refreshToken:${userId}`);
    await this.userRepository.update({ _id: userId }, { isDeleted: true });
  };

  getProfileByUsername = async (username: string, viewerId: string) => {
    const targetUser = await this.userRepository.findByUsername(username);
    if (!targetUser) {
      throw userErrors.userNotFound;
    }

    const targetUserId = targetUser._id.toString();
    const isOwnProfile = viewerId ? viewerId === targetUserId : false;

    const viewerContext: {
      friendStatus?: FriendStatus;
    } = {};

    if (viewerId && !isOwnProfile) {
      const blockDoc = await this.blockListRepository.getOne({
        $or: [
          { userId: targetUserId, blockedUserId: viewerId },
          { userId: viewerId, blockedUserId: targetUserId },
        ],
      });
      if (blockDoc) {
        if (blockDoc.userId.toString() === viewerId) {
          return {
            _id: targetUser._id,
            username: targetUser.username,
            profilePicture: targetUser.profilePicture,
            viewerContext: {
              isBlocked: true,
            },
          };
        }
        throw userErrors.userNotFound;
      }
      const friendStatus = await this.resolveFriendStatus(
        viewerId,
        targetUserId,
      );
      viewerContext.friendStatus = friendStatus;
    }

    const userObj = targetUser.toObject();

    return {
      ...userObj,
      ...(Object.keys(viewerContext).length > 0 && { viewerContext }),
    };
  };

  private resolveFriendStatus = async (
    viewerId: string,
    targetUserId: string,
  ): Promise<FriendStatus> => {
    const isFriend = await this.checkFriendshipCached(viewerId, targetUserId);
    if (isFriend) {
      return "friends";
    }

    const pendingRequest = await this.requestRepository.getOne({
      $or: [
        { senderId: viewerId, receiverId: targetUserId },
        { senderId: targetUserId, receiverId: viewerId },
      ],
    });

    if (!pendingRequest) {
      return "none";
    }

    return pendingRequest.senderId.toString() === viewerId
      ? "sent_request"
      : "received_request";
  };
  private checkFriendshipCached = async (
    viewerId: string,
    targetUserId: string,
  ): Promise<boolean> => {
    const key = `friends:${viewerId}`;
    const isCached = await this.cacheProvider.exists(key);

    if (isCached) {
      return Boolean(await this.cacheProvider.sIsMember(key, targetUserId));
    }

    const friendships = await this.friendListRepository.getMany({
      $or: [{ userId: viewerId }, { friendId: viewerId }],
    });

    if (friendships.length == 0) {
      return false;
    }

    const friendIds = friendships.map((doc) =>
      doc.userId.toString() === viewerId
        ? doc.friendId.toString()
        : doc.userId.toString(),
    );
    friendIds.forEach(async (id) => await this.cacheProvider.sAdd(key, id));
    return friendIds.includes(targetUserId);
  };

  private async findActiveUserOrThrow(userId: string) {
    const user = await this.userRepository.getOne({
      _id: new Types.ObjectId(userId),
      isDeleted: false,
    });

    if (!user) {
      throw userErrors.userNotFound;
    }

    return user;
  }

  private async uploadUserImage(
    file: Express.Multer.File,
    userId: string,
    folder: "profile-pictures" | "cover-pictures",
    field: "profilePicture" | "coverPicture",
  ) {
    const key = await this.cloudProvider.uploadFile(
      file,
      `users/${userId}/${folder}`,
    );
    await this.userRepository.update({ _id: userId }, { [field]: key });
    return key;
  }
  private async deleteUserMedia(
    userId: string,
    field: "profilePicture" | "coverPicture",
  ) {
    const user = await this.userRepository.getOne({ _id: userId });
    const fileUrl = user?.[field];

    if (!fileUrl) {
      throw new AppError("No picture found to delete", 404);
    }

    await this.cloudProvider.deleteFile(fileUrl);
    await this.userRepository.update(
      { _id: userId },
      { $unset: { [field]: "" } },
    );
  }
}
