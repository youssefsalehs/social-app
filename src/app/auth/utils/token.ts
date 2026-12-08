import jwt from "jsonwebtoken";
import { env } from "../../../lib/config/env";
import { IUserPayload } from "../../../lib/interface/userPayload.interface";
import { toMs, toSeconds } from "../../../pkg/utils/time";
export const generateAccessToken = (payload: IUserPayload) =>
  jwt.sign(payload, env.jwt.accessSecret, {
    expiresIn: toSeconds(1, "hours"),
  });

export const generateRefreshToken = (payload: IUserPayload) =>
  jwt.sign(payload, env.jwt.refreshSecret, {
    expiresIn: toSeconds(7, "days"),
  });
