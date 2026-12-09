import { Router } from "express";
import { guard } from "../../lib/auth/guard";
import container from "../../lib/di/container";
import { TOKENS } from "../../lib/di/tokens";
import { multerUploadSingle } from "../../lib/media/multer";
import { UserController } from "./controller/user.controller";
import { validate } from "../../lib/validation/validate";
import { UpdateUserDto } from "./validation/user.validation";
import { RequestController } from "./controller/request.controller";
import { BlockListController } from "./controller/block.controller";
import { FriendListController } from "./controller/friend.controller";
import {
  CreateGroupDto,
  UpdateGroupNameDto,
} from "./validation/group.validation";
import { GroupController } from "./controller/group.controller";
const userController = container.resolve<UserController>(TOKENS.UserController);
const requestController = container.resolve<RequestController>(
  TOKENS.RequestController,
);
const blockListController = container.resolve<BlockListController>(
  TOKENS.BlockListController,
);
const friendListController = container.resolve<FriendListController>(
  TOKENS.FriendListController,
);
const groupController = container.resolve<GroupController>(
  TOKENS.GroupController,
);
const userRouter = Router();

//testing
// userRouter.get("/test", guard, friendListController.getFriends);
userRouter.get("/test", guard, groupController.getGroups);

//presigned url
userRouter.post(
  "/get-profile-pic-presigned-url",
  guard,
  userController.generateProfilePicPresignedUrl,
);
userRouter.post(
  "/get-cover-pic-presigned-url",
  guard,
  userController.generateCoverPicPresignedUrl,
);
// friend requests
userRouter.get(
  "/pending-requests",
  guard,
  requestController.getPendingRequests,
);

userRouter.post(
  "/create-friend-request/:friendId",
  guard,
  requestController.createRequest,
);
userRouter.post(
  "/accept-friend-request/:requestId",
  guard,
  requestController.acceptRequest,
);
userRouter.delete(
  "/decline-friend-request/:requestId",
  guard,
  requestController.declineRequest,
);

//friendship
userRouter.get(
  "/friend-list{/:userId}",
  guard,
  friendListController.getFriendList,
);
userRouter.delete(
  "/unfriend/:friendId",
  guard,
  friendListController.unfriendUser,
);

// block
userRouter.get("/block-list", guard, blockListController.getBlockList);
userRouter.post(
  "/block-user/:blockedUserId",
  guard,
  blockListController.blockUser,
);
userRouter.delete(
  "/unblock-user/:blockedUserId",
  guard,
  blockListController.unblockUser,
);
//////////////////////////////////////////////////
//===============chat app======================//
//group
userRouter
  .route("/group")
  .post(guard, validate(CreateGroupDto), groupController.createGroup)
  .get(guard, groupController.getGroupsList);

userRouter.delete("/group/:roomId", guard, groupController.removeGroup);
userRouter.patch(
  "/group/:roomId/update-name",
  guard,
  validate(UpdateGroupNameDto),
  groupController.updateGroupName,
);
userRouter
  .route("/group/:roomId/members/:userId")
  .patch(guard, groupController.addMemberToGroup)
  .delete(guard, groupController.removeMember);
userRouter
  .route("/group/:roomId/admins/:userId")
  .patch(guard, groupController.addNewAdminToGroup)
  .delete(guard, groupController.removeAdmin);
userRouter
  .route("/group/:roomId/leave-group")
  .delete(guard, groupController.leaveGroup);
/////////////////////////////////////////////////
//profile info
userRouter.get("/me", guard, userController.getMe);
userRouter.put(
  "/update-profile",
  guard,
  validate(UpdateUserDto),
  userController.updateProfile,
);
userRouter
  .route("/profile-picture")
  .post(guard, multerUploadSingle("pp"), userController.uploadProfilePicture)
  .delete(guard, userController.deleteProfilePicture);

userRouter
  .route("/cover-picture")
  .post(guard, multerUploadSingle("cp"), userController.uploadCoverPicture)
  .delete(guard, userController.deleteCoverPicture);

userRouter.patch(
  "/toggle-visibility",
  guard,
  userController.toggleProfileVisibility,
);
userRouter.delete("/deactivate", guard, userController.deactivate);

//get all profiles and contains searching , pagination
userRouter.get("/", guard, userController.getProfiles);
userRouter.get("/suggestions", guard, userController.getSuggestions);
userRouter.get("/:username", guard, userController.getUserProfile);

export { userRouter };
