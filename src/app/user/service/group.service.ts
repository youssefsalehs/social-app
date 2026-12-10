import crypto from "node:crypto";
import { inject, injectable } from "tsyringe";
import { TOKENS } from "../../../lib/di/tokens";
import { ICacheProvider } from "../../../pkg/cache/cache.interface";
import { AppError } from "../../../pkg/error/error";
import { IGroup } from "../interface/group.interface";
import { FriendListRepository } from "../repository/friend-list.repo";
import { GroupRepository } from "../repository/group.repository";
import { RequestRepository } from "../repository/request.repo";
import { UserRepository } from "./../repository/user.repo";
import {
  PaginatedData,
  PaginateDto,
} from "../../../lib/interface/pagination.interface";

@injectable()
export class GroupService {
  private readonly friendsKey = "friends";
  constructor(
    @inject(TOKENS.UserRepository)
    private readonly userRepository: UserRepository,
    @inject(TOKENS.CacheProvider)
    private readonly cacheProvider: ICacheProvider,
    @inject(TOKENS.RequestRepository)
    private requestRepository: RequestRepository,
    @inject(TOKENS.FriendListRepository)
    private friendListRepository: FriendListRepository,
    @inject(TOKENS.GroupRepository)
    private groupRepository: GroupRepository,
  ) {}
  private async paginate(
    filter: Record<string, unknown>,
    { page = 1, limit = 10 }: PaginateDto,
  ): Promise<PaginatedData<IGroup>> {
    const parsedPage = Math.max(1, Number(page) || 1);
    const parsedLimit = Math.min(50, Number(limit) || 10);
    const { groups: data, total } = await this.groupRepository.findPaginated(
      filter,
      page,
      limit,
    );
    return {
      data,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages: Math.ceil(total / limit),
    };
  }

  createGroup = async (userId: string, data: Partial<IGroup>) => {
    if (data.members) data.members?.push(userId);
    const group = await this.groupRepository.create({
      name: data.name,
      roomId: crypto.randomUUID(),
      admins: data?.admins ? data.admins : [userId],
      members: data?.members ? data.members : [userId],
      createdBy: userId,
    });

    return group;
  };
  //for ui
  getGroupsList = async (userId: string, query: PaginateDto) => {
    const { data, total, totalPages, limit, page } = await this.paginate(
      {
        members: { $in: [userId] },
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
  };
  removeGroup = async (userId: string, roomId: string) => {
    const group = await this.groupRepository.getOne({ roomId });
    if (!group) {
      throw new AppError("group not found", 404);
    }

    if (group.createdBy.toString() !== userId) {
      throw new AppError("you're not authorize to delete this group", 403);
    }
    await this.groupRepository.delete({ roomId });
    //will delete all msgs related to this group later
  };
  updateGroupName = async (
    userId: string,
    roomId: string,
    data: Partial<IGroup>,
  ) => {
    const group = await this.groupRepository.getOne({ roomId });
    if (!group) {
      throw new AppError("group not found", 404);
    }
    const isAdmin = group.admins.some((id) => id.toString() === userId);
    if (!isAdmin) {
      throw new AppError("you're not authorize to change group's name", 403);
    }
    const updatedGroup = await this.groupRepository.update(
      { roomId },
      { $set: { name: data.name } },
      { returnDocument: "after" },
    );
    return updatedGroup;
  };
  addMemberToGroup = async (
    userId: string,
    memberId: string,
    roomId: string,
  ) => {
    const group = await this.groupRepository.getOne({ roomId });
    if (!group) {
      throw new AppError("group not found", 404);
    }
    const isAdmin = group.admins.some((id) => id.toString() === userId);
    if (!isAdmin) {
      throw new AppError("you're not authorize to add member", 403);
    }
    const isMember = group.members.some((id) => id.toString() === memberId);
    if (isMember) throw new AppError("this user is already a member", 409);
    const updated = await this.groupRepository.update(
      { roomId },
      { $addToSet: { members: memberId } },
      {
        returnDocument: "after",
      },
    );

    return updated;
  };
  addNewAdminToGroup = async (
    userId: string,
    memberId: string,
    roomId: string,
  ) => {
    const group = await this.groupRepository.getOne({ roomId });
    if (!group) {
      throw new AppError("group not found", 404);
    }
    const isAdmin = group.admins.some((id) => id.toString() === userId);
    if (!isAdmin) {
      throw new AppError("you're not authorize to add new admin", 403);
    }
    const isMemberExist = group.members.some(
      (id) => id.toString() === memberId,
    );
    if (!isMemberExist)
      throw new AppError(
        "you can't add an admin that is not a member in the group",
        404,
      );
    const isAlreadyAdmin = group.admins.some(
      (id) => id.toString() === memberId,
    );
    if (isAlreadyAdmin)
      throw new AppError("this user is already an admin", 409);

    const updated = await this.groupRepository.update(
      { roomId },
      { $addToSet: { admins: memberId } },
      {
        returnDocument: "after",
      },
    );

    return updated;
  };
  removeMember = async (userId: string, memberId: string, roomId: string) => {
    const group = await this.groupRepository.getOne({ roomId });
    if (!group) {
      throw new AppError("group not found", 404);
    }

    const isAdmin = group.admins.some((id) => id.toString() === userId);
    if (!isAdmin) {
      throw new AppError("you're not authorize to remove member", 403);
    }

    if (memberId === group.createdBy.toString()) {
      throw new AppError("you can't remove the group creator", 403);
    }

    const isAlreadyAdmin = group.admins.some(
      (id) => id.toString() === memberId,
    );
    const isMemberExist = group.members.some(
      (id) => id.toString() === memberId,
    );
    if (!isMemberExist)
      throw new AppError(
        "you can't delete a member that doesn't exist in the group",
        404,
      );
    const pullFields: {
      members: string;
      admins?: string;
    } = {
      members: memberId,
    };

    if (isAlreadyAdmin) {
      pullFields.admins = memberId;
    }
    const updated = await this.groupRepository.update(
      { roomId },
      { $pull: pullFields },
      {
        returnDocument: "after",
      },
    );

    return updated;
  };
  removeAdmin = async (userId: string, memberId: string, roomId: string) => {
    const group = await this.groupRepository.getOne({ roomId });
    if (!group) {
      throw new AppError("group not found", 404);
    }
    if (memberId === group.createdBy.toString()) {
      throw new AppError("you can't remove the group creator", 403);
    }
    const isAdmin = group.admins.some((id) => id.toString() === userId);
    if (!isAdmin) {
      throw new AppError("you're not authorized to remove an admin", 403);
    }
    const isMemberExist = group.members.some(
      (id) => id.toString() === memberId,
    );
    if (!isMemberExist)
      throw new AppError(
        "you can't delete an admin that is not a member in the group",
        404,
      );

    const isAlreadyAdmin = group.admins.some(
      (id) => id.toString() === memberId,
    );
    if (!isAlreadyAdmin) {
      throw new AppError("this user is not an admin", 400);
    }

    if (group.admins.length <= 1) {
      throw new AppError("cannot remove the last admin from the group", 400);
    }

    const updated = await this.groupRepository.update(
      {
        roomId,
      },
      { $pull: { admins: memberId } },
      { new: true },
    );

    return updated;
  };
  leaveGroup = async (userId: string, roomId: string) => {
    const group = await this.groupRepository.getOne({ roomId });
    if (!group) {
      throw new AppError("group not found", 404);
    }
    const isMember = group.members.some((id) => id.toString() === userId);
    if (!isMember) {
      throw new AppError("you're not a member", 400);
    }

    const isAlreadyAdmin = group.admins.some((id) => id.toString() === userId);
    const pullFields: {
      members: string;
      admins?: string;
    } = {
      members: userId,
    };

    if (isAlreadyAdmin) {
      pullFields.admins = userId;
    }

    await this.groupRepository.update(
      { roomId },
      { $pull: pullFields },
      {
        returnDocument: "after",
      },
    );
  };

  getGroups = async (userId: string) => {
    const groups = await this.groupRepository.getMany({
      members: { $in: [userId] },
    });

    return groups;
  };
}
