# Chat Database Integration

This document describes the implementation of database storage for user chat sessions and messages in the Zero2One application.

## Overview

The chat system now stores all user conversations in MongoDB with proper authentication and data isolation. Each user can only access their own chat sessions and messages.

## Database Models

### ChatSession
- **userId**: References the authenticated user (from Supabase)
- **title**: The title of the chat session (auto-generated or user-defined)
- **activeRole**: The AI role/persona being used (idea_validator, ceo, cfo, cto, cmo)
- **createdAt/updatedAt**: Timestamps for session management

### Chat
- **content**: The message content
- **role**: Either 'user' or 'assistant'
- **sessionId**: References the ChatSession
- **activeRole**: The role context when the message was sent
- **createdAt/updatedAt**: Timestamps for message ordering

## API Endpoints

### GET /api/chat/sessions
- Retrieves all chat sessions for the authenticated user
- Returns sessions sorted by creation date (newest first)

### POST /api/chat/sessions
- Creates a new chat session
- Requires: title, activeRole
- Returns the created session

### GET /api/chat/sessions/[id]
- Retrieves a specific chat session with all messages
- Verifies user ownership before returning data

### PUT /api/chat/sessions/[id]
- Updates session title or activeRole
- Verifies user ownership before updating

### DELETE /api/chat/sessions/[id]
- Deletes a chat session and all associated messages
- Verifies user ownership before deletion

### POST /api/chat/messages
- Adds a new message to a chat session
- Requires: content, role, sessionId, activeRole
- Verifies session ownership before adding message

## Security Features

1. **Authentication Required**: All endpoints require valid Supabase authentication
2. **User Isolation**: Users can only access their own chat sessions
3. **Ownership Verification**: All operations verify the user owns the resource
4. **Input Validation**: Role values are validated against allowed values

## Frontend Integration

### ChatService
The `ChatService` class provides a clean interface for:
- Loading user chat sessions from database
- Creating new chat sessions
- Adding messages to sessions
- Updating session titles
- Deleting sessions

### State Management
- Chat sessions are loaded from database on component mount
- Messages are saved to database in real-time
- Session titles are auto-generated and stored
- All operations are optimistic with database fallback

## Data Flow

1. **User Login**: Supabase authentication establishes user identity
2. **Session Loading**: Chat sessions are fetched from MongoDB for the authenticated user
3. **Message Sending**: User messages are immediately saved to database
4. **AI Response**: AI responses are saved to database after generation
5. **Title Generation**: Chat titles are auto-generated and stored
6. **Session Management**: Create, update, and delete operations are persisted

## Error Handling

- Database connection errors are gracefully handled
- Failed operations don't break the chat experience
- Loading states provide user feedback
- Fallback to local state when database is unavailable

## Performance Considerations

- Database indexes on userId and sessionId for fast queries
- Compound indexes for efficient session and message retrieval
- Lean queries to minimize memory usage
- Optimistic UI updates for better perceived performance

## Future Enhancements

- Message pagination for very long conversations
- Real-time updates using WebSockets
- Message search and filtering
- Chat session archiving
- Export functionality for chat history
