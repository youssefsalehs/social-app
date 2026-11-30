import { QueryFilter, Types } from "mongoose";
import { AbstractRepository } from "../../../lib/db/abstract.repository.js";
import { IUser } from "../interface/user.interface.js";
import User, { type UserDocument } from "../model/user.model";
import { injectable } from "tsyringe";
import { HydratedDocument } from "mongoose";
export type UserCounter = "followersCount" | "followingCount";
@injectable()
export class UserRepository extends AbstractRepository<IUser> {
  constructor() {
    super(User);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return User.findOne({ email });
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return User.findOne({
      username: username.toLowerCase(),
      isDeleted: false,
    }).select("-password -__v");
  }
  async getProfiles(
    viewerId: string,
    q: string = "",
    { skip, limit }: { skip: number; limit: number },
  ): Promise<[HydratedDocument<IUser>[], number]> {
    const filter: QueryFilter<IUser> = {};

    ((filter._id = { $ne: viewerId }),
      (filter.$or = [
        { bio: { $regex: q, $options: "i" } },
        { username: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ]));
    filter.isDeleted = false;
    const [data, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-password -__v"),
      User.countDocuments(filter),
    ]);

    return [data, total];
  }

  async getUsers(
    filter: QueryFilter<IUser>,
    { skip, limit }: { skip: number; limit: number },
  ): Promise<[HydratedDocument<IUser>[], number]> {
    const [data, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-password -__v"),
      User.countDocuments(filter),
    ]);
    return [data, total];
  }
  async findPaginated(
    filter: QueryFilter<IUser>,
    page: number,
    limit: number,
    newestFirst: boolean = true,
  ) {
    const [users, total] = await Promise.all([
      this.getMany(filter, {
        skip: (page - 1) * limit,
        limit,
        sort: { createdAt: newestFirst ? -1 : 1 },
        select: "_id username profilePicture",
      }),
      User.countDocuments(filter),
    ]);
    return { users, total };
  }
}
