import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { ICacheProvider } from "../../../pkg/cache/cache.interface";
import { BlockListRepository } from "../../user/repository/block-list.repo";
import { FriendListRepository } from "../../user/repository/friend-list.repo";
import { RequestRepository } from "../../user/repository/request.repo";
import { UserRepository } from "../../user/repository/user.repo";
@injectable()
export class MessageService {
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

  //   private async paginate(
  //     filter: Record<string, unknown>,
  //     { page = 1, limit = 10 }: PaginateDto,
  //   ): Promise<PaginatedBlocks<IBlockList>> {
  //     const parsedPage = Math.max(1, Number(page) || 1);
  //     const parsedLimit = Math.min(50, Number(limit) || 10);
  //     const { blocks, total } = await this.blockListRepository.findPaginated(
  //       filter,
  //       page,
  //       limit,
  //     );
  //     return {
  //       blocks,
  //       total,
  //       page: parsedPage,
  //       limit: parsedLimit,
  //       totalPages: Math.ceil(total / limit),
  //     };
  //   }
  //   private async findActiveUserOrThrow(userId: Types.ObjectId | string) {
  //     const user = await this.userRepository.getOne({
  //       _id: userId,
  //       isDeleted: false,
  //     });

  //     if (!user) {
  //       throw userErrors.userNotFound;
  //     }

  //     return user;
  //   }
}
