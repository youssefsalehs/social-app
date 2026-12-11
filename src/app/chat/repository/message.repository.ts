import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IMessage } from "../../chat/interface/message.interface";
import Message from "../../chat/model/message.model";

@injectable()
export class MessageRepository extends AbstractRepository<IMessage> {
  constructor() {
    super(Message);
  }
}
