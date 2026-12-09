import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { FriendListService } from "../service/friend.service";
import { PaginateDto } from "../dto/friend.dto";

@injectable()
export class MessageController {
  constructor(
    @inject(TOKENS.FriendListService)
    private readonly friendListService: FriendListService,
  ) {}
}
