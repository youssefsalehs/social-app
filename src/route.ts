import { Router } from "express";
import { authRouter } from "./app/auth/auth.route";
import { commentRouter } from "./app/comment/comment.route";
import { postRouter } from "./app/post/post.route";
import { userRouter } from "./app/user/user.route";

const router = Router();
router.use("/auth", authRouter);
router.use("/user", userRouter);
router.use("/post", postRouter);
router.use("/comment", commentRouter);

export default router;
