import mongoose, { Types } from 'mongoose';

export interface IConversation {
  members: Types.ObjectId[];
  lastMessage: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const conversationSchema = new mongoose.Schema<IConversation>(
  {
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      }
    ],
    lastMessage: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

export default mongoose.model<IConversation>('Conversation', conversationSchema);
