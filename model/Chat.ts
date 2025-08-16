import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IChat extends Document {
  content: string;
  role: 'user' | 'assistant';
  sessionId: mongoose.Types.ObjectId;
  activeRole?: string;
  createdAt: Date;
  updatedAt: Date;
}

const chatSchema = new Schema<IChat>(
  {
    content: { type: String, required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatSession', required: true, index: true },
    activeRole: { type: String, required: false },
  },
  { timestamps: true }
);

// Create compound index for efficient session message queries
chatSchema.index({ sessionId: 1, createdAt: 1 });

const Chat: Model<IChat> = mongoose.models.Chat || mongoose.model<IChat>('Chat', chatSchema);
export default Chat;
