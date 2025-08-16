import { createClient } from '../../utils/supabase/client';
import { createClient as createServerClient } from '../../utils/supabase/server';

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  activeRole?: string;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  timestamp: Date;
  activeRole: string;
}

export interface DBChatSession {
  _id: string;
  title: string;
  activeRole: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBChatMessage {
  _id: string;
  content: string;
  role: 'user' | 'assistant';
  activeRole?: string;
  createdAt: Date;
}

export class ChatService {
  // Get all chat sessions for the current user
  static async getChatSessions(): Promise<DBChatSession[]> {
    try {
      const response = await fetch('/api/chat/sessions');
      if (!response.ok) {
        throw new Error('Failed to fetch chat sessions');
      }
      const data = await response.json();
      return data.sessions || [];
    } catch (error) {
      console.error('Error fetching chat sessions:', error);
      return [];
    }
  }

  // Get a specific chat session with messages
  static async getChatSession(sessionId: string): Promise<{ session: DBChatSession; messages: DBChatMessage[] } | null> {
    try {
      const response = await fetch(`/api/chat/sessions/${sessionId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch chat session');
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching chat session:', error);
      return null;
    }
  }

  // Create a new chat session
  static async createChatSession(title: string, activeRole: string): Promise<DBChatSession | null> {
    try {
      const response = await fetch('/api/chat/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, activeRole }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create chat session');
      }
      
      const data = await response.json();
      return data.session;
    } catch (error) {
      console.error('Error creating chat session:', error);
      return null;
    }
  }

  // Add a message to a chat session
  static async addMessage(sessionId: string, content: string, role: 'user' | 'assistant', activeRole?: string): Promise<DBChatMessage | null> {
    try {
      const response = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sessionId, content, role, activeRole }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to add message');
      }
      
      const data = await response.json();
      return data.message;
    } catch (error) {
      console.error('Error adding message:', error);
      return null;
    }
  }

  // Update chat session title
  static async updateSessionTitle(sessionId: string, title: string): Promise<DBChatSession | null> {
    try {
      const response = await fetch(`/api/chat/sessions/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update session title');
      }
      
      const data = await response.json();
      return data.session;
    } catch (error) {
      console.error('Error updating session title:', error);
      return null;
    }
  }

  // Delete a chat session
  static async deleteChatSession(sessionId: string): Promise<boolean> {
    try {
      const response = await fetch(`/api/chat/sessions/${sessionId}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete chat session');
      }
      
      return true;
    } catch (error) {
      console.error('Error deleting chat session:', error);
      return false;
    }
  }

  // Convert database message to frontend message format
  static convertDBMessageToFrontend(dbMessage: DBChatMessage): ChatMessage {
    return {
      id: dbMessage._id,
      content: dbMessage.content,
      role: dbMessage.role,
      activeRole: dbMessage.activeRole,
      timestamp: dbMessage.createdAt,
    };
  }

  // Convert database session to frontend session format
  static convertDBSessionToFrontend(dbSession: DBChatSession, messages: DBChatMessage[]): ChatSession {
    return {
      id: dbSession._id,
      title: dbSession.title,
      messages: messages.map(this.convertDBMessageToFrontend),
      timestamp: dbSession.createdAt,
      activeRole: dbSession.activeRole,
    };
  }
}
