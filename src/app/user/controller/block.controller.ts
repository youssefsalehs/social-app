import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { BlockListService } from "../service/block.service";
import { PaginateDto } from "../../../lib/interface/pagination.interface";


@injectable()
export class BlockListController {
  constructor(
    @inject(TOKENS.BlockListService)
    private readonly blockListService: BlockListService,
  ) {}
  blockUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.blockListService.blockUser(
        req?.user?.id as string,
        req?.params?.blockedUserId as string,
      );
      return res.status(200).json({
        success: true,
        message: "user blocked successfully",
      });
    } catch (err) {
      return next(err);
    }
  };
  unblockUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.blockListService.unblockUser(
        req?.user?.id as string,
        req?.params?.blockedUserId as string,
      );
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  };
  getBlockList = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {data, metaData } = await this.blockListService.getBlockList(
        req?.user?.id,
        req.query as unknown as PaginateDto,
      );
      res.status(200).json({ success: true,data, metaData });
    } catch (error) {
      next(error);
    }
  };
}
