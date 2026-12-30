import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { answer } from '@/lib/ai';
export const dynamic = 'force-dynamic';
export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ reply: 'Please sign in to use the assistant.' });
  const { messages } = await req.json();
  const reply = await answer(user, Array.isArray(messages) ? messages : []);
  return NextResponse.json({ reply });
}
