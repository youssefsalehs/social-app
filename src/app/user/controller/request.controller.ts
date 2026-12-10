import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { RequestService } from "../service/request.service";
import { NextFunction, Request, Response } from "express";
import { PaginateDto } from "../../../lib/interface/pagination.interface";

@injectable()
export class RequestController {
  constructor(
    @inject(TOKENS.RequestService)
    private readonly requestService: RequestService,
  ) {}

  createRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.requestService.createRequest(
        req?.user?.id as string,
        req?.params?.friendId as string,
      );
      return res.status(200).json({
        success: true,
        message: "Friend request sent",
      });
    } catch (err) {
      return next(err);
    }
  };

  getPendingRequests = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { data, metaData } = await this.requestService.getPendingRequests(
        req?.user?.id,
        req.query as unknown as PaginateDto,
      );
      res.status(200).json({ success: true, data, metaData });
    } catch (error) {
      next(error);
    }
  };

  acceptRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.requestService.acceptRequest(
        req?.user?.id as string,
        req?.params?.requestId as string,
      );
      res.status(200).json({
        success: true,
        message: "request got accepted",
      });
    } catch (error) {
      next(error);
    }
  };
  declineRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.requestService.declineRequest(
        req?.user?.id as string,
        req?.params?.requestId as string,
      );
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
