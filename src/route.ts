import { Router } from "express";

import { authRouter } from "./app/auth/auth.route";
import { commentRouter } from "./app/comment/comment.route";
import { notificationRouter } from "./app/notification/notification.route";
import { postRouter } from "./app/post/post.route";
import { reactionRouter } from "./app/reaction/reaction.route";

import { userRouter } from "./app/user/user.route";
import { GQLHandler } from "./graphql";
import { chatRouter } from "./app/chat/chat.route";

const router = Router();
router.use("/auth", authRouter);
router.use("/user", userRouter);
router.use("/post", postRouter);
router.use("/comment", commentRouter);
router.use("/reaction", reactionRouter);
router.use("/chat", chatRouter);
router.use("/notification", notificationRouter);
router.all("/graphql", GQLHandler);
export default router;
