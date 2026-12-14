import jwt from "jsonwebtoken";
import * as userErrors from "../../app/user/errors";
import { env } from "../config/env";
import { NextFunction, Request, Response } from "express";
import { AppError } from "../../pkg/error/error";
import User from "../../app/user/model/user.model";
import { IUserPayload } from "../interface/userPayload.interface";
interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}
export const guard = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const authorization =
      req.headers.authorization || req.headers.Authorization;

    const token =
      (authorization as string)?.split(" ")[1] ?? req.cookies.access_token;

    if (!token) {
      return next(new AppError("Authentication token missing.", 401));
    }

    const decoded = jwt.verify(token, env.jwt.accessSecret) as IUserPayload;
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(userErrors.userNotFound);
    }
    req.user = decoded;

    next();
  } catch (error) {
    return next(new AppError("Invalid or expired token.", 401));
  }
};

export const GQLguard = async (context: any) => {
  const authorization = context.headers.authorization;
  const token = authorization.split(" ")[1];
  if (!token) throw new AppError("Authentication token missing.", 401);
  const payload = jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
  return payload;
};
