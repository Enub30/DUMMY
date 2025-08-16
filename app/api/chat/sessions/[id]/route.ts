import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../../../utils/supabase/server';
import { connectToDatabase } from '../../../../../lib/connectToDB';
import ChatSession from '../../../../../model/ChatSession';
import Chat from '../../../../../model/Chat';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get authenticated user
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sessionId = params.id;

    // Connect to MongoDB
    await connectToDatabase();

    // Get chat session and verify ownership
    const session = await ChatSession.findOne({ 
      _id: sessionId, 
      userId: user.id 
    }).lean();

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    // Get all messages for this session
    const messages = await Chat.find({ sessionId })
      .sort({ createdAt: 1 })
      .select('content role activeRole createdAt')
      .lean();

    return NextResponse.json({ 
      session: {
        id: session._id,
        title: session.title,
        activeRole: session.activeRole,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
      },
      messages
    });
  } catch (error) {
    console.error('Error fetching chat session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chat session' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get authenticated user
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sessionId = params.id;
    const { title, activeRole } = await request.json();

    // Connect to MongoDB
    await connectToDatabase();

    // Update chat session and verify ownership
    const updatedSession = await ChatSession.findOneAndUpdate(
      { _id: sessionId, userId: user.id },
      { 
        ...(title && { title }),
        ...(activeRole && { activeRole }),
        updatedAt: new Date()
      },
      { new: true }
    ).lean();

    if (!updatedSession) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      session: {
        id: updatedSession._id,
        title: updatedSession.title,
        activeRole: updatedSession.activeRole,
        createdAt: updatedSession.createdAt,
        updatedAt: updatedSession.updatedAt,
      }
    });
  } catch (error) {
    console.error('Error updating chat session:', error);
    return NextResponse.json(
      { error: 'Failed to update chat session' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get authenticated user
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sessionId = params.id;

    // Connect to MongoDB
    await connectToDatabase();

    // Delete chat session and verify ownership
    const deletedSession = await ChatSession.findOneAndDelete({ 
      _id: sessionId, 
      userId: user.id 
    });

    if (!deletedSession) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    // Delete all messages for this session
    await Chat.deleteMany({ sessionId });

    return NextResponse.json({ message: 'Session deleted successfully' });
  } catch (error) {
    console.error('Error deleting chat session:', error);
    return NextResponse.json(
      { error: 'Failed to delete chat session' },
      { status: 500 }
    );
  }
}
