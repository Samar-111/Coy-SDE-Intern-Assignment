import { NextRequest, NextResponse } from 'next/server';
import { recordSwipe } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { profileId, action } = body;

    if (!profileId || !['like', 'pass'].includes(action)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid request payload. Expected { profileId: string, action: 'like' | 'pass' }",
        },
        { status: 400 }
      );
    }

    const result = recordSwipe(profileId, action);

    return NextResponse.json(
      {
        success: true,
        profileId,
        action,
        match: result.match,
        profile: result.profile || null,
        message: result.match
          ? "It's a mutual match!"
          : action === 'like'
          ? 'Liked profile'
          : 'Passed profile',
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to record swipe' },
      { status: 500 }
    );
  }
}
