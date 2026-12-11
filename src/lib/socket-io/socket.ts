import { Server } from "socket.io";
import { Server as HttpServer } from "node:http";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import socketAuth from "./socket.auth";
export function initSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: { origin: "*" },
  });
  io.use(socketAuth);
  io.on("connection", (socket) => {
    console.log("new user connected", socket.id);
    socket.join(`user:${socket.data.user.id}`);

    // io.emit("new_user_connected", { username: socket.data.user.username });
    socket.broadcast.emit("new_user_connected", {
      username: socket.data.user.username,
    });
  });
}
