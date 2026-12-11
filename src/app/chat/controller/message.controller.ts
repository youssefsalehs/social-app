import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { FriendListService } from "../../user/service/friend.service";

@injectable()
export class MessageController {
  constructor(
    @inject(TOKENS.FriendListService)
    private readonly friendListService: FriendListService,
  ) {}
}
