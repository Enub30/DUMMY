import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../../utils/supabase/server';
import { connectToDatabase } from '../../../../lib/connectToDB';
import Chat from '../../../../model/Chat';
import ChatSession from '../../../../model/ChatSession';

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content, role, sessionId, activeRole } = await request.json();

    if (!content || !role || !sessionId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate role
    if (!['user', 'assistant'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role. Must be "user" or "assistant"' }, { status: 400 });
    }

    // Connect to MongoDB
    await connectToDatabase();

    // Verify session ownership
    const session = await ChatSession.findOne({ 
      _id: sessionId, 
      userId: user.id 
    });

    if (!session) {
      return NextResponse.json({ error: 'Session not found or access denied' }, { status: 404 });
    }

    // Create new chat message
    const newMessage = new Chat({
      content,
      role,
      sessionId,
      activeRole,
    });

    await newMessage.save();

    // Update session's updatedAt timestamp
    await ChatSession.findByIdAndUpdate(sessionId, { updatedAt: new Date() });

    return NextResponse.json({ 
      message: {
        id: newMessage._id,
        content: newMessage.content,
        role: newMessage.role,
        activeRole: newMessage.activeRole,
        createdAt: newMessage.createdAt,
      }
    });
  } catch (error) {
    console.error('Error creating chat message:', error);
    return NextResponse.json(
      { error: 'Failed to create chat message' },
      { status: 500 }
    );
  }
}
