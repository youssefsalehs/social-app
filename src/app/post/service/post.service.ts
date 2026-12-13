import { Types } from "mongoose";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { ICloudProvider } from "../../../pkg/cloud/cloud.interface";
import { CreatePostDto, UpdatePostDto } from "../dto/post.dto";
import * as postErrors from "../errors";
import { IPost } from "../interface/post.interface";
import { PostDocument, PostRepository } from "../repository/post.repository";
import { UserRepository } from "../../user/repository/user.repo";
import * as userErrors from "../../user/errors";
import { ICacheProvider } from "../../../pkg/cache/cache.interface";
import { BlockListRepository } from "../../user/repository/block-list.repo";
import {
  PaginatedData,
  PaginateDto,
} from "../../../lib/interface/pagination.interface";
type FeedVisibilityStatus = "OK" | "PRIVATE_NOT_FRIEND" | "BLOCKED";

@injectable()
export class PostService {
  private readonly friendsKey = "friends";
  constructor(
    @inject(TOKENS.PostRepository)
    private readonly postRepository: PostRepository,
    @inject(TOKENS.CacheProvider)
    private readonly cacheProvider: ICacheProvider,
    @inject(TOKENS.UserRepository)
    private readonly userRepository: UserRepository,
    @inject(TOKENS.S3CloudProvider)
    private readonly cloudProvider: ICloudProvider,
    @inject(TOKENS.BlockListRepository)
    private blockListRepository: BlockListRepository,
  ) {}
  private getOwenedPost = async (postId: string, userId: string) => {
    const post = await this.postRepository.getOne({
      _id: new Types.ObjectId(postId),
      isDeleted: false,
    });
    if (!post) {
      throw postErrors.postNotFound;
    }
    this.assertOwnership(post, userId);
    return post;
  };
  private assertOwnership = (post: PostDocument, userId: string) => {
    if (post.userId.toString() !== userId) {
      throw postErrors.postNotAuthorized;
    }
  };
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
  private paginate = async (
    filter: Record<string, unknown>,
    { page = 1, limit = 10 }: PaginateDto,
  ): Promise<PaginatedData<IPost>> => {
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Number(limit) || 10);
    const { posts: data, total } = await this.postRepository.findPostsPaginated(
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
  };

  createPost = async (
    dto: CreatePostDto,
    userId: string,
    files: Express.Multer.File[] = [],
  ) => {
    const mediaKeys: string[] = [];
    for (const file of files) {
      const key = await this.cloudProvider.uploadFile(
        file,
        `users/${userId}/posts`,
      );
      mediaKeys.push(key);
    }

    const post = await this.postRepository.create({
      ...dto,
      userId: new Types.ObjectId(userId),
      media: mediaKeys,
    });
    const returnedPost = await this.postRepository.getOne(
      { _id: post?._id },
      {},
      { path: "userId", select: "username _id profilePicture" },
    );
    return returnedPost;
  };

  getPost = async (viewerId: string, postId: string) => {
    const post = await this.postRepository.getOne(
      {
        _id: new Types.ObjectId(postId),
        isDeleted: false,
      },
      {},
      {
        path: "userId",
        select: "_id username profilePicture",
      },
    );

    if (!post) {
      throw postErrors.postNotFound;
    }
    if (post.userId._id.toString() !== viewerId) {
      const friendsKey = `${this.friendsKey}:${viewerId}`;
      const [isFriends, isBlocked, author] = await Promise.all([
        this.cacheProvider.sIsMember(friendsKey, post.userId._id.toString()),
        this.blockListRepository.getOne({
          $or: [
            { userId: viewerId, blockedUserId: post.userId._id.toString() },
            { userId: post.userId._id.toString(), blockedUserId: viewerId },
          ],
        }),
        this.userRepository.getOne({
          _id: post.userId._id.toString(),
          isDeleted: false,
        }),
      ]);

      if (isBlocked) {
        throw postErrors.postNotFound;
      }

      if (author?.isPrivate && !isFriends) {
        throw postErrors.postNotFound;
      }
    }
    return post;
  };

  //feed -> latestposts from all people you follow or not
  getPosts = async (viewerId: string, query: PaginateDto) => {
    const friendsKey = `${this.friendsKey}:${viewerId}`;
    const friendIds = await this.cacheProvider.sMembers(friendsKey);
    friendIds.push(viewerId);
    const { data, total, page, limit, totalPages } = await this.paginate(
      {
        userId: { $in: friendIds.map((id) => new Types.ObjectId(id)) },
        isDeleted: false,
      },
      query,
    );

    const metaData = {
      total,
      page,
      limit,
      totalPages,
    };
    return { data, metaData };
  };

  getActivePosts = async (
    viewerId: string,
    userId: string,
    query: PaginateDto,
  ) => {
    const user = await this.findActiveUserOrThrow(userId);

    if (userId !== viewerId) {
      const friendsKey = `${this.friendsKey}:${viewerId}`;

      const [isFriendFlag, blockRecord] = await Promise.all([
        this.cacheProvider.sIsMember(friendsKey, userId),
        this.blockListRepository.getOne({
          $or: [
            { userId: viewerId, blockedUserId: userId },
            { userId: userId, blockedUserId: viewerId },
          ],
        }),
      ]);

      if (blockRecord) {
        return {
          posts: [],
          visibility: "BLOCKED" as FeedVisibilityStatus,
          metaData: {
            total: 0,
            page: 1,
            limit: query.limit ?? 10,
            totalPages: 0,
          },
        };
      }

      const isFriend = Boolean(isFriendFlag);

      if (user.isPrivate && !isFriend) {
        return {
          posts: [],
          visibility: "PRIVATE_NOT_FRIEND" as FeedVisibilityStatus,
          metaData: {
            total: 0,
            page: 1,
            limit: query.limit ?? 10,
            totalPages: 0,
          },
        };
      }
    }

    const { data, total, page, limit, totalPages } = await this.paginate(
      {
        userId,
        isDeleted: false,
      },
      query,
    );

    return {
      data,
      visibility: "OK" as FeedVisibilityStatus,
      metaData: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  };

  getMyHiddenPosts = async (userId: string, query: PaginateDto) => {
    const { data, total, page, limit, totalPages } = await this.paginate(
      {
        userId,
        isDeleted: true,
      },
      query,
    );

    const metaData = {
      total,
      page,
      limit,
      totalPages,
    };

    return { data, metaData };
  };
  updatePost = async (postId: string, userId: string, dto: UpdatePostDto) => {
    await this.getOwenedPost(postId, userId);

    const updated = await this.postRepository.update(
      { _id: new Types.ObjectId(postId) },
      dto,
      { returnDocument: "after" },
    );
    return updated;
  };

  softDeletePost = async (postId: string, userId: string) => {
    await this.getOwenedPost(postId, userId);

    await this.postRepository.update(
      { _id: new Types.ObjectId(postId) },
      { isDeleted: true },
    );
  };
  hardDeletePost = async (postId: string, userId: string) => {
    const post = await this.getOwenedPost(postId, userId);
    if (post.media && post.media.length > 0) {
      await Promise.all(
        post.media.map((key) => this.cloudProvider.deleteFile(key)),
      );
    }
    await this.postRepository.delete({ _id: new Types.ObjectId(postId) });
  };
}
