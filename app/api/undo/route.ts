import { NextResponse } from 'next/server';
import { undoLastSwipe } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const result = undoLastSwipe();
    if (!result.success) {
      return NextResponse.json(
        { success: false, message: 'No swipe history to undo' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        profileId: result.profileId,
        profile: result.profile || null,
        message: 'Successfully rewound last swipe',
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to undo swipe' },
      { status: 500 }
    );
  }
}
