import { createClient } from '@/utils/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  await supabase.auth.signOut()
  
  // Use request URL as fallback if NEXT_PUBLIC_BASE_URL is not set
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || request.nextUrl.origin
  return NextResponse.redirect(new URL('/login', baseUrl))
}
