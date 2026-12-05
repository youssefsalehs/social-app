import { Router } from "express";

import { authRouter } from "./app/auth/auth.route";
import { commentRouter } from "./app/comment/comment.route";
import { postRouter } from "./app/post/post.route";

import { userRouter } from "./app/user/user.route";
import { GQLHandler } from "./graphql";

const router = Router();
router.use("/auth", authRouter);
router.use("/user", userRouter);
router.use("/post", postRouter);
router.use("/comment", commentRouter);
router.all("/graphql", GQLHandler);
export default router;
