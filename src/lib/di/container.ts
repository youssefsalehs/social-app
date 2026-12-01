import { container } from "tsyringe";
import { AuthController } from "../../app/auth/controller/auth.controller";
import { AuthService } from "../../app/auth/service/auth.service";
import { CommentController } from "../../app/comment/controller/comment.controller";
import { CommentRepository } from "../../app/comment/repository/comment.repository";
import { CommentService } from "../../app/comment/service/comment.service";
import { PostController } from "../../app/post/controller/post.controller";
import { PostRepository } from "../../app/post/repository/post.repository";
import { PostService } from "../../app/post/service/post.service";
import { BlockListController } from "../../app/user/controller/block.controller";
import { FriendListController } from "../../app/user/controller/friend.controller";
import { RequestController } from "../../app/user/controller/request.controller";
import { UserController } from "../../app/user/controller/user.controller";
import { BlockListRepository } from "../../app/user/repository/block-list.repo";
import { FriendListRepository } from "../../app/user/repository/friend-list.repo";
import { RequestRepository } from "../../app/user/repository/request.repo";
import { UserRepository } from "../../app/user/repository/user.repo";
import { BlockListService } from "../../app/user/service/block.service";
import { FriendListService } from "../../app/user/service/friend.service";
import { RequestService } from "../../app/user/service/request.service";
import { UserService } from "../../app/user/service/user.service";
import { cacheProvider } from "../cache/init";
import { s3CloudProvider } from "../cloud/init";
import {
  firebaseProvider,
  mailjetProvider,
  nodemailerProvider,
} from "../notification/init";
import { TOKENS } from "./tokens";

//services
container.registerSingleton<AuthService>(TOKENS.AuthService, AuthService);
container.registerSingleton<UserService>(TOKENS.UserService, UserService);
container.registerSingleton<PostService>(TOKENS.PostService, PostService);
container.registerSingleton<CommentService>(
  TOKENS.CommentService,
  CommentService,
);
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
container.registerInstance(TOKENS.FirebaseProvider, firebaseProvider);
export default container;
