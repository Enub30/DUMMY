import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IChatSession extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  activeRole: string;
  createdAt: Date;
  updatedAt: Date;
}

const chatSessionSchema: Schema<IChatSession> = new Schema<IChatSession>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, default: 'New Chat' },
    activeRole: { type: String, required: true, default: 'idea_validator' },
  },
  { timestamps: true }
);

// Create compound index for efficient user session queries
chatSessionSchema.index({ userId: 1, createdAt: -1 });

const ChatSession: Model<IChatSession> =
  mongoose.models.ChatSession || mongoose.model<IChatSession>('ChatSession', chatSessionSchema);
export default ChatSession;
