import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { PostService } from "../service/post.service";
const postService = container.resolve<PostService>(TOKENS.PostService);
export const feedResolver = async function (
  _parent: unknown,
  args: { page?: number; limit?: number },
) {
  const page = Math.max(args.page ?? 1, 1);
  const limit = Math.min(Math.max(args.limit ?? 20, 1), 50);
  const currentUserId = "6afa2ce8d2264095712e2298";
  const { posts, metaData } = await postService.getPosts(currentUserId, {
    page,
    limit,
  });

  return { posts, metaData };
};
