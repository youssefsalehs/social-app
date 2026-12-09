import { ExtendedError, Socket } from "socket.io";
import { env } from "../config/env";
import jwt from "jsonwebtoken";
export default function socketAuth(
  socket: Socket,
  next: (err?: ExtendedError) => void,
) {
  try {
    const token = socket.handshake.auth.token;
    if (!token) next(new Error("not authorized"));
    const payload = jwt.verify(token, env.jwt.accessSecret);

    socket.data.user = payload;
    next();
  } catch (error) {
    next(new Error("not authorized"));
  }
}
