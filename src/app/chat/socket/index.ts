import { Server, Socket } from "socket.io";
import container from "../../../lib/di/container";
import { TOKENS } from "../../../lib/di/tokens";
import { FriendListService } from "../../user/service/friend.service";
import { OnModel } from "../interface/message.interface";
import { MessageService } from "../service/message.service";
import { GroupService } from "../service/group.service";
import { AppError } from "../../../pkg/error/error";
interface PrivateMessage {
  text: string;
  to: string;
}
interface GroupMessage {
  text: string;
  groupId: string;
}
interface TypingMessage {
  groupId?: string;
  to: string;
}
const friendListService = container.resolve<FriendListService>(
  TOKENS.FriendListService,
);
const getFriendId = (friend: any): string | null => {
  const ref = friend?.friend;
  if (!ref) return null;
  return typeof ref === "object" && ref._id != null
    ? ref._id.toString()
    : ref.toString();
};

const messageService = container.resolve<MessageService>(TOKENS.MessageService);
const groupService = container.resolve<GroupService>(TOKENS.GroupService);
export async function registerChat(socket: Socket, io: Server) {
  let me = { id: socket.data.user.id, username: socket.data.user.username };
  const groups = await groupService.getGroups(me.id);
  const friends = await friendListService.getFriends(me.id);
  const friendIds = friends.map(getFriendId).filter(Boolean) as string[];

  groups.forEach((group) => socket.join(`group:${group._id}`));

  socket.on("private:send", async (data: PrivateMessage) => {
    const targetId = String(data.to);
    const isFriend = friends.some((friend) => {
      const ref = friend?.friend;
      if (!ref) return false;

      const friendId =
        typeof ref === "object" && "_id" in ref && ref._id != null
          ? ref._id.toString()
          : ref.toString();

      return friendId === targetId;
    });

    if (!isFriend) {
      throw new AppError(
        "you're not friends you can't send him a message",
        403,
      );
    }
    // const friendsIds = friends.filter((friend) => friend._id);
    const msg = await messageService.saveMessge({
      to: data.to,
      from: me.id,
      text: data.text,
      onModel: OnModel.User,
    });
    io.to(`user:${data.to}`).to(`user:${me.id}`).emit(`private:message`, msg);
  });

  socket.on("group:send", async (data: GroupMessage) => {
    const msg = await messageService.saveMessge({
      to: data.groupId,
      from: me.id,
      text: data.text,
      onModel: OnModel.Group,
    });
    io.to(`group:${data.groupId}`)
      .to(`user:${me.id}`)
      .emit(`group:message`, msg);
  });

  socket.on("typing", (data: TypingMessage) => {
    if (data.groupId) {
      io.to(`group:${data.groupId}`).emit("typing", {
        from: me,
        groupId: data.groupId,
      });
    } else {
      io.to(`user:${data.to}`).emit("typing", { from: me });
    }
  });

const isOnline = (io: Server, userId: string) =>
  (io.sockets.adapter.rooms.get(`user:${userId}`)?.size ?? 0) > 0;
 socket.emit("presence:list", {
    online: friendIds.filter((id) => isOnline(io, id)),
  });
   friendIds.forEach((id) => {
    io.to(`user:${id}`).emit("presence:online", { userId: me.id });
  });
  socket.on("disconnect", () => {
  if (!isOnline(io, me.id)) {
    friendIds.forEach((id) =>
      io.to(`user:${id}`).emit("presence:offline", { userId: me.id }),
    );
  }
});
}
