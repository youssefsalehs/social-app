import { injectable } from "tsyringe";
import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { IGroup } from "../../chat/interface/group.interface";
import Group from "../../chat/model/group.model";
import { QueryFilter } from "mongoose";

@injectable()
export class GroupRepository extends AbstractRepository<IGroup> {
  constructor() {
    super(Group);
  }
  async findPaginated(
    filter: QueryFilter<IGroup>,
    page: number,
    limit: number,
    newestFirst: boolean = true,
  ) {
    const [groups, total] = await Promise.all([
      this.getMany(filter, {
        skip: (page - 1) * limit,
        limit,
        sort: { createdAt: newestFirst ? -1 : 1 },
      }),
      Group.countDocuments(filter),
    ]);
    return { groups, total };
  }
}
