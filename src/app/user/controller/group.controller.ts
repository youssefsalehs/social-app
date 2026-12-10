import { NextFunction, Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { IGroup } from "../interface/group.interface";
import { GroupService } from "../service/group.service";
import { PaginateDto } from "../../../lib/interface/pagination.interface";

@injectable()
export class GroupController {
  constructor(
    @inject(TOKENS.GroupService)
    private readonly groupService: GroupService,
  ) {}
  //only admins controllers
  getGroupsList = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { data, metaData } = await this.groupService.getGroupsList(
        req.user?.id as string,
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
  getGroups = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const groups = await this.groupService.getGroups(req.user?.id as string);
      return res.status(200).json({
        success: true,
        data: groups,
      });
    } catch (err) {
      return next(err);
    }
  };
  createGroup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.groupService.createGroup(
        req.user?.id,
        req.body as Partial<IGroup>,
      );
      return res.status(201).json({
        success: true,
        message: "group created successfully",
      });
    } catch (err) {
      return next(err);
    }
  };
  removeGroup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.groupService.removeGroup(
        req.user?.id,
        req.params.roomId as string,
      );
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  };
  updateGroupName = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.groupService.updateGroupName(
        req.user?.id,
        req.params.roomId as string,
        req.body as Partial<IGroup>,
      );
      return res.status(201).json({
        success: true,
        message: "group name updated successfully",
      });
    } catch (err) {
      return next(err);
    }
  };
  addMemberToGroup = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      await this.groupService.addMemberToGroup(
        req.user?.id as string,
        req.params.userId as string,
        req?.params?.roomId as string,
      );
      return res.status(200).json({
        success: true,
        message: "a new member is added",
      });
    } catch (err) {
      return next(err);
    }
  };
  addNewAdminToGroup = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      await this.groupService.addNewAdminToGroup(
        req.user?.id as string,
        req.params.userId as string,
        req?.params?.roomId as string,
      );
      return res.status(200).json({
        success: true,
        message: "a new admin is added",
      });
    } catch (err) {
      return next(err);
    }
  };
  removeMember = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.groupService.removeMember(
        req.user?.id as string,
        req.params.userId as string,
        req?.params?.roomId as string,
      );
      return res.status(200).json({
        success: true,
        message: "a member is removed",
      });
    } catch (err) {
      return next(err);
    }
  };
  removeAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.groupService.removeAdmin(
        req.user?.id as string,
        req.params.userId as string,
        req?.params?.roomId as string,
      );
      return res.status(200).json({
        success: true,
        message: "an admin is removed",
      });
    } catch (err) {
      return next(err);
    }
  };

  leaveGroup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.groupService.leaveGroup(
        req?.user?.id as string,
        req?.params?.roomId as string,
      );
      return res.status(200).json({
        success: true,
        message: "user left group successfully",
      });
    } catch (err) {
      return next(err);
    }
  };
}
