import type { Server } from 'socket.io';
import type { HydratedDocument, Types } from 'mongoose';
import type { IUser } from './models/User.js';

export type AuthUser = HydratedDocument<IUser>;

export type AppSocketServer = Server;

export type MongoId = Types.ObjectId;
