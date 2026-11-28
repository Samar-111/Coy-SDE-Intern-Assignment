import { NextResponse } from 'next/server';
import { getMutualMatches } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const matches = getMutualMatches();
    return NextResponse.json(
      {
        success: true,
        count: matches.length,
        matches,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch matches' },
      { status: 500 }
    );
  }
}
