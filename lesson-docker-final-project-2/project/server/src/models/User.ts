import mongoose, { HydratedDocument, Model, Types } from 'mongoose';

export interface IUser {
  username: string;
  email: string;
  password: string;
  fullName: string;
  bio: string;
  avatar: string;
  website: string;
  location: string;
  isPrivate: boolean;
  friends: Types.ObjectId[];
  friendRequests: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserMethods {
  toPublicJSON(): Record<string, unknown>;
}

type UserModel = Model<IUser, object, IUserMethods>;
export type UserDocument = HydratedDocument<IUser, IUserMethods>;

const userSchema = new mongoose.Schema<IUser, UserModel, IUserMethods>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    password: {
      type: String,
      required: true,
      minlength: 6
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    bio: {
      type: String,
      default: ''
    },
    avatar: {
      type: String,
      default: ''
    },
    website: {
      type: String,
      default: ''
    },
    location: {
      type: String,
      default: ''
    },
    isPrivate: {
      type: Boolean,
      default: false
    },
    friends: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    friendRequests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  { timestamps: true }
);

userSchema.methods.toPublicJSON = function toPublicJSON() {
  const { password, ...user } = this.toObject();
  return user;
};

export default mongoose.model<IUser, UserModel>('User', userSchema);
