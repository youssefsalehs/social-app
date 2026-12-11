import { Server } from "socket.io";
import { Server as HttpServer } from "node:http";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import socketAuth from "./socket.auth";
import { registerChat } from "../../app/chat/socket";
export function initSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: { origin: "*" },
  });
  io.use(socketAuth);
  io.on("connection", async (socket) => {
    console.log("new user connected", socket.id);
    socket.join(`user:${socket.data.user.id}`);
    await registerChat(socket, io);
  });
}
