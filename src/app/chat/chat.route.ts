import { Router } from "express";
import container from "../../lib/di/container";
import { GroupController } from "./controller/group.controller";
import { TOKENS } from "../../lib/di/tokens";
import { guard } from "../../lib/auth/guard";
import { validate } from "../../lib/validation/validate";
import {
  CreateGroupDto,
  UpdateGroupNameDto,
} from "./validation/group.validation";
import { MessageController } from "./controller/message.controller";
const groupController = container.resolve<GroupController>(
  TOKENS.GroupController,
);
const messageController = container.resolve<MessageController>(
  TOKENS.MessageController,
);
export const chatRouter = Router();
chatRouter
  .route("/group")
  .post(guard, validate(CreateGroupDto), groupController.createGroup)
  .get(guard, groupController.getGroupsList);

chatRouter.delete("/group/:groupId", guard, groupController.removeGroup);
chatRouter.patch(
  "/group/:groupId/update-name",
  guard,
  validate(UpdateGroupNameDto),
  groupController.updateGroupName,
);
chatRouter
  .route("/group/:groupId/members/:userId")
  .patch(guard, groupController.addMemberToGroup)
  .delete(guard, groupController.removeMember);
chatRouter
  .route("/group/:groupId/admins/:userId")
  .patch(guard, groupController.addNewAdminToGroup)
  .delete(guard, groupController.removeAdmin);
chatRouter
  .route("/group/:groupId/leave-group")
  .delete(guard, groupController.leaveGroup);
//history
chatRouter
  .route("/message/private/:friendId")
  .get(guard, messageController.getPrivateMessages);
// .post(guard, messageController.createMsg);

chatRouter
  .route("/message/group/:groupId")
  .get(guard, messageController.getGroupMessages);
