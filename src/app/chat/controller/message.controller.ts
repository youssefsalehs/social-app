import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { MessageService } from "../service/message.service";
import { PaginateDto } from "../../../lib/interface/pagination.interface";
import { IMessage } from "../interface/message.interface";

@injectable()
export class MessageController {
  constructor(
    @inject(TOKENS.MessageService)
    private readonly messageService: MessageService,
  ) {}
  getPrivateMessages = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { data, metaData } = await this.messageService.getPrivateMessages(
        req.user?.id as string,
        req.params.friendId as string,
        req.query as unknown as PaginateDto,
      );
      return res.status(200).json({
        success: true,
        data,
        metaData,
      });
    } catch (err) {
      return next(err);
    }
  };
  getGroupMessages = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { data, metaData } = await this.messageService.getGroupMessages(
        req.user?.id as string,
        req.params.groupId as string,
        req.query as unknown as PaginateDto,
      );
      return res.status(200).json({
        success: true,
        data,
        metaData,
      });
    } catch (err) {
      return next(err);
    }
  };
  // createMsg = async (req: Request, res: Response, next: NextFunction) => {
  //   try {
  //     await this.messageService.saveMessge(req.user?.id, req.body as IMessage);
  //     return res.status(201).json({
  //       success: true,
  //       message: "group created successfully",
  //     });
  //   } catch (err) {
  //     return next(err);
  //   }
  // };
}
