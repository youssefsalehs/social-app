import { JwtPayload } from "jsonwebtoken";
import { GQLguard } from "../../../lib/auth/guard";
import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { PostService } from "../service/post.service";
const postService = container.resolve<PostService>(TOKENS.PostService);

export const feedResolver = async function (
  _parent: any,
  args: { page?: number; limit?: number },
  context: any,
) {
  try {
    const page = Math.max(args.page ?? 1, 1);
    const limit = Math.min(Math.max(args.limit ?? 20, 1), 50);
    const payload: JwtPayload = await GQLguard(context);

    const { data, metaData } = await postService.getPosts(payload.id, {
      page,
      limit,
    });

    return { data, metaData };
  } catch (error) {
    throw error;
  }
};

export async function addPostResolver(_parent: any, args: any, context: any) {
  try {
    const payload: JwtPayload = await GQLguard(context);
    const post = await postService.createPost(args, payload?.id);
    return { success: true, message: "successfully created posts", data: post };
  } catch (error) {
    throw error;
  }
}
