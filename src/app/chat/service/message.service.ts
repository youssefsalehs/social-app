import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { IMessage } from "../interface/message.interface";
import { MessageRepository } from "../repository/message.repository";
@injectable()
export class MessageService {
  constructor(
    @inject(TOKENS.MessageRepository)
    private messageRepository: MessageRepository,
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
  async saveMessge(data: IMessage) {
    return await this.messageRepository.create({
      from: data.from,
      to: data.to,
      text: data.text,
      onModel: data.onModel,
    });
  }
}
