import { ObjectId } from "mongoose";
import { Gender, Provider } from "../../auth/enum/enum";

export interface IUser {
  _id: string | ObjectId;
  username: string;
  email: string;
  provider: Provider;
  password?: string;
  isDeleted: boolean;
  isVerified: boolean;
  dob?: Date;
  gender?: Gender;
  profilePicture?: string;
  twoStepVerification: boolean;
  coverPicture?: string;
  phoneNumber?: string;
  bio: string;
  isPrivate: boolean;
  FCMTokens?: string[];
}
