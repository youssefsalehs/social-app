import { env } from "../../../lib/config/env";
import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { AppError } from "../../../pkg/error/error";
import { userNotAuthorized } from "../../user/errors";
import { PostService } from "../service/post.service";
import jwt, { JwtPayload } from "jsonwebtoken";
const postService = container.resolve<PostService>(TOKENS.PostService);

export const feedResolver = async function (
  _parent: any,
  args: { page?: number; limit?: number },
) {
  const page = Math.max(args.page ?? 1, 1);
  const limit = Math.min(Math.max(args.limit ?? 20, 1), 50);
  const currentUserId = "6afa2ce8d2264095712e2298";
  const { data, metaData } = await postService.getPosts(currentUserId, {
    page,
    limit,
  });

  return { data, metaData };
};

export async function addPostResolver(_parent: any, args: any, context: any) {
  try {
    const authorization = context.headers.authorization;
    const token = authorization.split(" ")[1];
    if (!token) throw new AppError("Authentication token missing.", 401);
    const payload = jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
    const post = await postService.createPost(args, payload.id);
    return { success: true, message: "successfully created posts", data: post };
  } catch (error) {}
}
