import { container } from "tsyringe";
import { UserService } from "../../app/user/service/user.service";
import { UserController } from "../../app/user/controller/user.controller";
import { UserRepository } from "../../app/user/repository/user.repo";
import { TOKENS } from "./tokens";
import { PostService } from "../../app/post/service/post.service";
import { PostController } from "../../app/post/controller/post.controller";
import { PostRepository } from "../../app/post/repository/post.repository";
import { CommentService } from "../../app/comment/service/comment.service";
import { CommentController } from "../../app/comment/controller/comment.controller";
import { CommentRepository } from "../../app/comment/repository/comment.repository";
import { AuthService } from "../../app/auth/service/auth.service";
import { AuthController } from "../../app/auth/controller/auth.controller";
import { cacheProvider } from "../cache/init";
import { s3CloudProvider } from "../cloud/init";
import { mailjetProvider, nodemailerProvider } from "../email/init";
import { FollowService } from "../../app/follow/service/follow.service";
import { FollowController } from "../../app/follow/controller/follow.controller";
import { FollowRepository } from "../../app/follow/repository/follow.repo";
import { RequestRepository } from "../../app/user/repository/request.repo";
import { FriendListRepository } from "../../app/user/repository/friend-list.repo";
import { BlockListRepository } from "../../app/user/repository/block-list.repo";
import { RequestService } from "../../app/user/service/request.service";
import { RequestController } from "../../app/user/controller/request.controller";
import { BlockListService } from "../../app/user/service/block.service";
import { BlockListController } from "../../app/user/controller/block.controller";
import { FriendListService } from "../../app/user/service/friend.service";
import { FriendListController } from "../../app/user/controller/friend.controller";

//services
container.registerSingleton<AuthService>(TOKENS.AuthService, AuthService);
container.registerSingleton<UserService>(TOKENS.UserService, UserService);
container.registerSingleton<PostService>(TOKENS.PostService, PostService);
container.registerSingleton<CommentService>(
  TOKENS.CommentService,
  CommentService,
);
container.registerSingleton<FollowService>(TOKENS.FollowService, FollowService);
container.registerSingleton<RequestService>(
  TOKENS.RequestService,
  RequestService,
);
container.registerSingleton<BlockListService>(
  TOKENS.BlockListService,
  BlockListService,
);
container.registerSingleton<FriendListService>(
  TOKENS.FriendListService,
  FriendListService,
);

//controllers
container.registerSingleton<AuthController>(
  TOKENS.AuthController,
  AuthController,
);
container.registerSingleton<UserController>(
  TOKENS.UserController,
  UserController,
);
container.registerSingleton<PostController>(
  TOKENS.PostController,
  PostController,
);
container.registerSingleton<CommentController>(
  TOKENS.CommentController,
  CommentController,
);
container.registerSingleton<FollowController>(
  TOKENS.FollowController,
  FollowController,
);
container.registerSingleton<RequestController>(
  TOKENS.RequestController,
  RequestController,
);
container.registerSingleton<BlockListController>(
  TOKENS.BlockListController,
  BlockListController,
);
container.registerSingleton<FriendListController>(
  TOKENS.FriendListController,
  FriendListController,
);

//repository
container.registerSingleton<UserRepository>(
  TOKENS.UserRepository,
  UserRepository,
);
container.registerSingleton<PostRepository>(
  TOKENS.PostRepository,
  PostRepository,
);
container.registerSingleton<CommentRepository>(
  TOKENS.CommentRepository,
  CommentRepository,
);
container.registerSingleton<FollowRepository>(
  TOKENS.FollowRepository,
  FollowRepository,
);
container.registerSingleton<RequestRepository>(
  TOKENS.RequestRepository,
  RequestRepository,
);
container.registerSingleton<FriendListRepository>(
  TOKENS.FriendListRepository,
  FriendListRepository,
);
container.registerSingleton<BlockListRepository>(
  TOKENS.BlockListRepository,
  BlockListRepository,
);

//utils
container.registerInstance(TOKENS.CacheProvider, cacheProvider);
container.registerInstance(TOKENS.S3CloudProvider, s3CloudProvider);
container.registerInstance(TOKENS.NodemailerProvider, nodemailerProvider);
container.registerInstance(TOKENS.MailjetProvider, mailjetProvider);
export default container;
