import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '../../../utils/supabase/server';
import { connectToDatabase } from '../../../../lib/connectToDB';
import ChatSession from '../../../../model/ChatSession';

export async function GET(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Connect to MongoDB
    await connectToDatabase();

    // Get user's chat sessions
    const sessions = await ChatSession.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .select('_id title activeRole createdAt updatedAt')
      .lean();

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Error fetching chat sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chat sessions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get authenticated user
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, activeRole } = await request.json();

    // Connect to MongoDB
    await connectToDatabase();

    // Create new chat session
    const newSession = new ChatSession({
      userId: user.id,
      title: title || 'New Chat',
      activeRole: activeRole || 'idea_validator',
    });

    await newSession.save();

    return NextResponse.json({ 
      session: {
        id: newSession._id,
        title: newSession.title,
        activeRole: newSession.activeRole,
        createdAt: newSession.createdAt,
        updatedAt: newSession.updatedAt,
      }
    });
  } catch (error) {
    console.error('Error creating chat session:', error);
    return NextResponse.json(
      { error: 'Failed to create chat session' },
      { status: 500 }
    );
  }
}
