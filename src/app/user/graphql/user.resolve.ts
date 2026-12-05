import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { userNotFound } from "../errors";
import { UserRepository } from "../repository/user.repo";
import { UserService } from "../service/user.service";
const userRepository = container.resolve<UserRepository>(TOKENS.UserRepository);
const userService = container.resolve<UserService>(TOKENS.UserService);
export const userResolver = async function (parent: any, args: { id: string }) {
  const user = await userRepository.getOne({ _id: args.id });
  if (!user) {
    throw userNotFound;
  }
  return user;
};
export const usersResolver = async function (
  _parent: unknown,
  args: { q?: string; page?: number; limit?: number },
) {
  const q = args.q ?? "";
  const page = Math.max(args.page ?? 1, 1);
  const limit = Math.min(Math.max(args.limit ?? 20, 1), 100);

  const { users, metaData } = await userService.getProfiles(
    { q, page, limit },
    "6afa25abd2264095712e2297",
  );

  return { users, metaData };
};
