import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IMessage } from "../../chat/interface/message.interface";
import Message from "../../chat/model/message.model";
import { QueryFilter } from "mongoose";

@injectable()
export class MessageRepository extends AbstractRepository<IMessage> {
  constructor() {
    super(Message);
  }
  async findPaginated(
    filter: QueryFilter<IMessage>,
    page: number,
    limit: number,
    newestFirst: boolean = true,
  ) {
    const [messages, total] = await Promise.all([
      this.getMany(filter, {
        skip: (page - 1) * limit,
        limit,
        sort: { createdAt: newestFirst ? -1 : 1 },
        populate: [{ path: "from", select: "username _id profilePicture" }],
      }),
      Message.countDocuments(filter),
    ]);
    return { messages, total };
  }
}
