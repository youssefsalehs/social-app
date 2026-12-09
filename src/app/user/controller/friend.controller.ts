import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { FriendListService } from "../service/friend.service";
import { PaginateDto } from "../dto/friend.dto";

@injectable()
export class FriendListController {
  constructor(
    @inject(TOKENS.FriendListService)
    private readonly friendListService: FriendListService,
  ) {}

  getFriendList = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("here in friend list");
      const targetUserId = (req?.params?.userId as string) || req?.user?.id;
      console.log(targetUserId);
      const { friends, metaData } = await this.friendListService.getFriendsList(
        targetUserId,
        req.query as unknown as PaginateDto,
      );

      res.status(200).json({ success: true, data: friends, metaData });
    } catch (error) {
      next(error);
    }
  };
  getFriends = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const targetUserId = (req?.params?.userId as string) || req?.user?.id;

      const friends = await this.friendListService.getFriends(targetUserId);

      res.status(200).json({ success: true, data: friends });
    } catch (error) {
      next(error);
    }
  };
  unfriendUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.friendListService.unfriendUser(
        req?.user?.id as string,
        req?.params?.friendId as string,
      );
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  };
}
