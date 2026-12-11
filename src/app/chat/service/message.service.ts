import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { IMessage } from "../interface/message.interface";
import { MessageRepository } from "../repository/message.repository";
import {
  PaginatedData,
  PaginateDto,
} from "../../../lib/interface/pagination.interface";
@injectable()
export class MessageService {
  constructor(
    @inject(TOKENS.MessageRepository)
    private messageRepository: MessageRepository,
  ) {}

  private async paginate(
    filter: Record<string, unknown>,
    { page = 1, limit = 10 }: PaginateDto,
  ): Promise<PaginatedData<IMessage>> {
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Number(limit) || 10);
    const { messages: data, total } =
      await this.messageRepository.findPaginated(filter, page, limit);
    return {
      data,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async saveMessge(data: Partial<IMessage>) {
    const createdMsg = await this.messageRepository.create({
      from: data.from,
      to: data.to,
      text: data.text,
      onModel: data.onModel,
    });
    const msg = await this.messageRepository.getOne(
      { _id: createdMsg?._id },
      {},
      {
        path: "from",
        select: "_id username profilePicture",
      },
    );
    return msg;
  }
  async getPrivateMessages(
    userId: string,
    friendId: string,
    query: PaginateDto,
  ) {
    const { data, total, totalPages, limit, page } = await this.paginate(
      {
        $or: [
          { to: friendId, from: userId },
          { to: userId, from: friendId },
        ],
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
  }
  async getGroupMessages(userId: string, groupId: string, query: PaginateDto) {
    const { data, total, totalPages, limit, page } = await this.paginate(
      { to: groupId },
      query,
    );
    const metaData = {
      total,
      page,
      limit,
      totalPages,
    };
    return { data, metaData };
  }
}
